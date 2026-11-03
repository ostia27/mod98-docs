# Api

`Mod98.Api` is a static class. On failure a call writes to `BepInEx/LogOutput.log`; calls that return a value
report the same failure as `false`, `-1`, `null`, or `""` for `DataDirectory`.

```csharp
public const string Version;                       // "0.8.0"
public static Events Events { get; }
```

## Game state

```csharp
public static Player? Player { get; }              // null until the game creates the player
public static bool TryGetPlayer(out Player? player);
public static bool IsRoundRunning { get; }
public static bool IsModLoaded(string guid);
```

`Player` is null only while the game is still starting, that is during `Load()`: the player object is
created in `LoadContent`, so it exists in the menu as well. Use `IsRoundRunning` to tell whether a run is
active. `TryGetPlayer` returns `false` when the player does not exist yet or the game call throws, and
`Player` wraps it. `IsModLoaded` checks BepInEx's plugin list by GUID.

## Run state

```csharp
public static float Health { get; }                // 0 before the player exists
public static float MaxHealth { get; }             // 0 before the player exists
public static void Heal(float amount);
public static void Damage(float amount);
public static int Currency { get; }                // rounded to the nearest unit
public static void AddCurrency(int amount);
```

The properties read the game's own state; the getters return `0` and log when the game throws. `Health` and
`MaxHealth` report live values whenever the player exists, in a run or in the menu; they are `0` only before
the game creates the player. `Currency` is the saved or current amount at any time.

`Heal` and `Damage` call `GameManager.AddHealth` and `GameManager.LoseHealth`, so clamping to the maximum,
death handling and the `HealthChanged` event stay the game's own. Both log and do nothing only while the
player does not exist yet, which is the `Load()` phase; they do not check `IsRoundRunning`. `AddCurrency`
calls `GameManager.AddCurrency`, which also counts the run income and refreshes the HUD. It ignores
`IsRoundRunning` but needs that HUD, so call it after the startup menu has loaded, not from `Load()`. See
[Run state](../guide/run-state).

## Data directory

```csharp
public static string DataDirectory { get; }        // %APPDATA%\Desktop Survivors 98\Modding
```

Created on first access, `""` when it cannot be created. Subfolders per mod are the mod's own business.
See [Run state](../guide/run-state).

## Content

```csharp
public static bool RegisterWeapon(Type weaponType);
public static bool RegisterPassive(Type passiveType);
public static bool RegisterItemDrop(Type itemDropType);
public static int ReserveItemId();                 // owner resolved from the call stack
public static int ReserveItemId(Assembly owner);
```

`Register*` returns `false` when the type is null, is not derived from the matching base class, or is already
registered. The log names the type and the reason.

`ReserveItemId` hands out ids from 9000 upward and remembers the owner. Cast the result into `ItemID`:

```csharp
public override ItemIDs ItemID => (ItemIDs)MyPlugin.ItemId;
```

## Zones

```csharp
public static bool RegisterZone(ZoneDefinition zone);

public sealed class ZoneDefinition
{
    public string Id { get; set; }
    public string Title { get; set; }
    public string Description { get; set; }
    public int SecondsPerRoom { get; set; }
    public List<EnemyTypes> EnemyTypes { get; set; }
    public MusicPlayer.MusicID Music { get; set; }
    public ZoneManager.ZoneIDs ArtZone { get; set; }
    public ZoneCharacter.CharacterID Boss { get; set; }
    public ZoneManager.ZoneIDs ZoneID { get; internal set; }   // assigned by RegisterZone, -1 before it
}
```

`RegisterZone` puts the zone into `ZoneManager.AllZoneData` under an unused `ZoneManager.ZoneIDs` value from
100 up and returns `false` when the definition is null, `Id` or `Title` is empty, `Id` is already registered,
`SecondsPerRoom` is not positive, `Music` / `ArtZone` / `Boss` is a value the game cannot run, or
`EnemyTypes` holds no valid value (vanilla members and ids from `RegisterEnemy` count; unknown values are
dropped). The log names the reason and the zone.

`ZoneID` is not an `Enum` member: use the property to start the zone with
`GameManager.LoadAndBeginZone`. Mod zones are absent from the vanilla zone list and `Available()` returns
`false` for them. A registered zone borrows the walls, doors, furniture and wallpaper of `ArtZone`; the
patches behind that are `Clickable_Door.SetDoorType`, `RoomBorder.ShowWalls` and `Breakable.GetBreakableTypes`,
plus a `WallpaperManager._dungeonWallpapers` entry added before the first run. Room types come from
`RegisterRoom`. See [Zones](../guide/zones).

## Rooms

```csharp
public static bool RegisterRoom(RoomDefinition room);

public sealed class RoomDefinition
{
    public string Id { get; set; }
    public string ZoneId { get; set; }
    public RoomData.RoomType Type { get; set; }
    public int Weight { get; set; }
}
```

`RegisterRoom` adds a room type to the pool the generator draws a mod zone's shop and chance rooms from and
returns `false` when the definition is null, `Id` is empty or already registered, `ZoneId` names no zone
registered with `RegisterZone`, `Type` is not `RoomData.RoomType.Shop` or `RoomData.RoomType.Chance`, or
`Weight` is below 1. The log names the reason and the room.

The patch behind the feature is `RoomManager.GenerateRooms`: after the room graph exists, each shop and chance
room of the generated zone gets its type drawn from the pool, weighted by `Weight`. Fight rooms, the boss
room, the room count and the room contents stay as the game builds them, and vanilla zones are untouched.
`Fight`, `Boss` and `Choice` are rejected because the generator fixes the first two and never places the
third. See [Rooms](../guide/rooms).

## Enemies

```csharp
public static bool RegisterEnemy(EnemyDefinition enemy);

public sealed class EnemyDefinition
{
    public string Id { get; set; }
    public EnemyStats? Stats { get; set; }
    public Func<IReadOnlyList<EnemyBehavior>>? Behaviors { get; set; }
    public Color[]? Pixels { get; set; }
    public int Width { get; set; }
    public int Height { get; set; }
    public EnemyTypes EnemyType { get; internal set; }  // assigned by RegisterEnemy, -1 before it
}
```

`RegisterEnemy` assigns an `EnemyTypes` value from 9001 up through `EnemyType` and returns `false` when the
definition is null, `Id` is empty or already registered, `Stats` or `Behaviors` is null, `Pixels` is null while
`Width` or `Height` is set, `Pixels` is set but `Width`x`Height` is neither 48x48 nor 192x48, or the monster
atlas was already built. `Id` is compared case-insensitively; the log names the reason and the enemy.

`Behaviors` is called once per spawn and must return new instances. The patches behind the feature are
`EnemyFactory.GetEnemyStats`, `EnemyFactory.GetEnemyBehaviors` and `Enemy.SetupSprite`; every other
`EnemyTypes` value keeps the vanilla tables. See [Enemies](../guide/enemies).

## Waves

```csharp
public static bool RegisterWave(WaveDefinition wave);

public sealed class WaveDefinition
{
    public string Id { get; set; }
    public IReadOnlyList<EnemyTypes> EnemyPool { get; set; }
    public float SpawnRate { get; set; }
    public int MinAmount { get; set; }
    public string ZoneId { get; set; }             // empty: every zone
}
```

`RegisterWave` replaces the wave the game generates for a zone and returns `false` when the definition is
null, `Id` is empty or already registered, `EnemyPool` holds no valid `EnemyTypes` value, `SpawnRate` is not
positive, `MinAmount` is below 1, or `ZoneId` is neither a registered zone id nor a vanilla
`ZoneManager.ZoneIDs` name. The log names the reason and the wave.

The patch behind the feature is `WaveManager.GetRandomWave`: it keeps the generated wave whenever no
registered wave matches the current zone, so vanilla behaviour is untouched without one. Boss fights build
their own `WaveData` and are not affected. See [Waves](../guide/waves).

## Assets

```csharp
public static void RegisterSprite(string assetName, Texture2D texture);
public static bool TryGetSprite(string assetName, out Texture2D? texture);
public static void RegisterSound(string assetName, SoundEffect sound);
public static bool TryGetSound(string assetName, out SoundEffect? sound);
public static Texture2D? LoadTexture(string relativePath);
public static SoundEffect? LoadSound(string relativePath);
```

`RegisterSprite` / `RegisterSound` replace a vanilla asset by its `SpriteID` / `SoundID` name. The name is
matched against `id.ToString()` and is not validated; the comparison ignores case, so a misspelt name is
accepted and never used. The last registration for a name wins and the log reports the conflict.
`TryGetSprite` and `TryGetSound` return the asset a mod registered under that name and `false` when there is
none.

`LoadTexture` / `LoadSound` resolve `relativePath` against the calling mod's DLL. `LoadTexture` needs a
`GraphicsDevice`, so call it from `GameReady`; `LoadSound` reads RIFF/WAVE files and works in `Load()`.

## Icons

```csharp
public static int RegisterWeaponIcon(Color[] pixels, int width, int height);   // 36x36
public static int RegisterPassiveIcon(Color[] pixels, int width, int height);  // 32x32
```

Returns the value to use for `SpriteIndex`, or `-1` when the icon is rejected: `pixels` is null, `width` or
`height` is not positive, `pixels` holds fewer than `width * height` entries, or the atlas was already built.
The size is not compared with the cell, so a 16x16 image is accepted and drawn into the top left corner of a
36x36 or 32x32 cell, and a larger image is clipped to the cell.

## Effects

```csharp
public static bool RegisterStatInjection(Type effectType);       // StatInjectionEffect
public static bool RegisterPositiveInjection(Type effectType);   // PositiveInjectionEffect
public static bool RegisterNegativeInjection(Type effectType);   // NegativeInjectionEffect
public static bool RegisterChanceEffect(Type effectType, bool positive);
```

The injection methods append to the type lists of `DesktopSurvivors98.Shared.Behaviors.Injections.InjectionData`
and return `false` when the type is null, is not derived from the matching base class, is abstract, or is
already registered. The game creates an effect with `Activator.CreateInstance(type, random)`, so a
constructor taking one `Random` is required.

`RegisterChanceEffect` appends to the private list inside `ChanceEffectManager` that the chance room draws
from: `positive: true` needs a `ChanceEffect_Positive` subclass, `false` a `ChanceEffect_Negative` one.
It returns `false` for the same reasons, and also when the game's list field cannot be read; that failure is
logged once. A successful registration logs the new pool size.

Both families take effect only for material created after the call, so register during `Load()`.
See [Effects](../guide/effects).
