# Api

`Mod98.Api` is a static class. On failure a call writes to `BepInEx/LogOutput.log`; calls that return a value
report the same failure as `false`, `-1`, `null`, or `""` for `DataDirectory`.

```csharp
public const string Version;                       // "0.10.0"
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

## Game ready

```csharp
public static void WhenGameReady(Action callback);
```

Runs `callback` when the game is ready. If `Events.GameReady` has already fired, it runs immediately;
otherwise it is subscribed once and the subscription is removed before the call. A null callback is logged
and ignored, and an exception from the callback is caught and logged, so `WhenGameReady` never throws into the
game loop. Use it instead of subscribing to `GameReady` when the call site may run after the first frame.

## Run state

```csharp
public static float Health { get; }                // 0 before the player exists
public static float MaxHealth { get; }             // 0 before the player exists
public static void Heal(float amount);
public static void Damage(float amount);
public static int Currency { get; }                // rounded to the nearest unit
public static void AddCurrency(int amount);
public static bool TryGetState(out GameState state);
```

`TryGetState` reads player, round flag, health, max health and currency in one pass, so the values belong to
the same moment. It returns `false` only when a game call throws; `GameState.HasPlayer` separates "no player"
from zero health. The struct exposes `Player`, `HasPlayer`, `RoundRunning`, `Health`, `MaxHealth` and `Currency`.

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

Created on first access, `""` when it cannot be created. Each mod chooses its own subfolder.
See [Run state](../guide/run-state).

## Content

```csharp
public static bool RegisterWeapon(Type weaponType);
public static bool RegisterWeapon<T>() where T : Weapon, new();
public static bool RegisterPassive(Type passiveType);
public static bool RegisterPassive<T>() where T : PassiveItem, new();
public static bool RegisterItemDrop(Type itemDropType);
public static bool RegisterItemDrop<T>() where T : ItemDrop, new();
public static int ReserveItemId();                 // owner resolved from the call stack
public static int ReserveItemId(Assembly owner);
public static bool TryGetWeaponItemId(string name, out ItemIDs id);
```

`Register*` returns `false` when the type is null, is not derived from the matching base class, or is already
registered. The log names the type and the reason. The generic overloads enforce the base class and the public
parameterless constructor at compile time and delegate to the `Type` overload.

`ReserveItemId` hands out ids from 9000 upward and remembers the owner. Cast the result into `ItemID`:

```csharp
public override ItemIDs ItemID => (ItemIDs)MyPlugin.ItemId;
```

`TryGetWeaponItemId` resolves a weapon registered through `RegisterWeapon`. It tries the type name
(`TestWeapon`, not `MyMod.TestWeapon`), then a numeric registered item id, then the weapon's `Title`, ignoring
case. It never throws: `false` means no registered weapon matches and `id` is `default`. Only weapons whose
item id could be read at registration take part. Use it to start a cursor with a custom weapon.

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
`GameManager.LoadAndBeginZone`. Mod98 adds a button for a registered zone to the Zone Selection menu, and the
button and the zone preview header use the `ArtZone` icon. `ZoneData.Available()` still returns `false` for a
mod zone on purpose: `GameManager.Initialize` takes the last available zone as `currentZone`, so a zone that
claimed `true` would be the zone the game starts in. A registered zone borrows the walls, doors, furniture and
wallpaper of `ArtZone`; the patches behind that are `Clickable_Door.SetDoorType`, `RoomBorder.ShowWalls` and
`Breakable.GetBreakableTypes`, plus a `WallpaperManager._dungeonWallpapers` entry added before the first run.
Room types come from `RegisterRoom`. See [Zones](../guide/zones).

### Music

```csharp
public static bool RegisterZoneMusic(string zoneId, string explorePath, string? combatPath = null);
public static bool RegisterZoneMusic(ZoneDefinition zone, string explorePath, string? combatPath = null);
```

Points the zone at `.ogg` files next to the calling mod's DLL. `combatPath` defaults to `explorePath`. Paths
resolve like `LoadTexture`; a missing file or a non-OGG file is rejected, and the zone must be registered
first. While that zone is current, every `Content/Music/...` load uses the custom file, so explore, combat and
the MIDI variants all play it. The game keeps its fades, pause, combat switch and volume. See
[Zones](../guide/zones#music).

### Cursors

```csharp
public static bool RegisterCursor(CursorDefinition cursor);

public sealed class CursorDefinition
{
    public string Title { get; set; } = "";
    public string BonusDescription { get; set; } = "";
    public PlayerStats Stats { get; set; } = null!;      // required
    public ItemIDs StartingWeapon { get; set; } = ItemIDs.CDLauncher;  // vanilla or registered custom
    public Color[]? Pixels { get; set; }                 // 32x32, required
    public int OriginX { get; set; } = 10;
    public int OriginY { get; set; } = 6;
    public CursorManager.CursorType CursorType { get; }   // assigned by RegisterCursor, 100 up
}
```

`RegisterCursor` adds the cursor to `CursorManager.allCursorData` and to the run setup menu. It assigns a
`CursorManager.CursorType` value from 100 up, pushes the 32x32 icon into `Spr_UI_CursorIcons`, and makes
`CursorData.Available()` and `Purchased()` return `true` for it. `StartingWeapon` defaults to
`ItemIDs.CDLauncher`; it accepts a vanilla `ItemIDs` value or the item id of a weapon registered with
`RegisterWeapon` (use `TryGetWeaponItemId` to resolve one by name). The hotspot defaults to (10, 6).

It returns `false` and logs one of these reasons:

- Three mod cursors are already registered (`at most 3 mod cursors are supported`); packs and C# plugins share
  the limit.
- This `CursorDefinition` was already registered, or its `CursorType` is no longer -1
  (`this CursorDefinition is already registered`): create a new definition instead of reusing one.
- `Title` is empty or whitespace (`Title is empty`).
- `Title` contains a character Windows rejects in a file name (`Title '...' contains characters that cannot be
  used in a file name`): the title is the name of the `.cur` file Mod98 writes.
- `Title` is reserved by the game (`Title '...' is reserved by the game`): every `CursorManager.CursorType`
  member name, plus `Default`, `Hand`, `SizeNWSE` and `SizeNESW`.
- Another registered cursor uses the same `Title`, compared without case (`a cursor titled '...' is already
  registered`).
- `Stats` is null (`Stats is null`).
- `Pixels` is null or does not hold exactly 32x32 pixels (`Pixels is null`, `... pixels given, 32x32 expected`).
- `StartingWeapon` is neither a vanilla `ItemIDs` value nor a registered custom weapon
  (`StartingWeapon '...' is neither a vanilla ItemIDs value nor a registered custom weapon`).
- The cursor atlas was already built (`cursor atlas was already built, register cursors during Load()`).

`Mod98.Packs` builds pack cursors through the same call: a manifest `startingWeapon` may also name a weapon
type, a numeric registered id or `Title`, resolved through `TryGetWeaponItemId`, and an unresolved value warns
and falls back to `CDLauncher` instead of rejecting the cursor for that reason. See
[Packs](../guide/packs#cursors).

See [Cursors](../guide/cursors).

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
public static bool RegisterSprite(string assetName, Texture2D texture);
public static bool RegisterSprite(SpriteID id, Texture2D texture);
public static bool TryGetSprite(string assetName, out Texture2D? texture);
public static bool TryGetSprite(SpriteID id, out Texture2D? texture);
public static bool RegisterSound(string assetName, SoundEffect sound);
public static bool RegisterSound(SoundID id, SoundEffect sound);
public static bool TryGetSound(string assetName, out SoundEffect? sound);
public static bool TryGetSound(SoundID id, out SoundEffect? sound);
public static Texture2D? LoadTexture(string relativePath);
public static Texture2D? LoadTexture(Assembly owner, string relativePath);
public static SoundEffect? LoadSound(string relativePath);
public static SoundEffect? LoadSound(Assembly owner, string relativePath);
```

`RegisterSprite` / `RegisterSound` replace a vanilla asset. The string overload resolves `assetName` through
`SpriteID` / `SoundID`, stores the canonical `id.ToString()`, and returns `false` with a log line for an empty
or unknown name (`not a SpriteID name, check the spelling`), a null texture or sound, or an internal error.
The typed overloads take the enum member, pass `id.ToString()`, and return `false` for a null asset, an
undefined enum value, or an internal error. The last registration for a name wins and the log reports the
conflict.
`TryGetSprite` and `TryGetSound` return the asset a mod registered under that name and `false` when there is
none.

`LoadTexture` / `LoadSound` resolve `relativePath` against the calling mod's DLL. `LoadTexture` needs a
`GraphicsDevice`, so call it from `GameReady`, or through `Api.WhenGameReady` when the call site may run after
the event. `LoadSound` reads RIFF/WAVE files and works in `Load()`. The overload taking an `Assembly` is for
helpers whose code lives in another DLL than the assets.

### Pixels and textures

```csharp
public static Color[]? LoadPixels(string relativePath, out int width, out int height);
public static Color[]? LoadPixels(Assembly owner, string relativePath, out int width, out int height);
public static Texture2D? CreateTexture(Color[] pixels, int width, int height, bool premultiplyAlpha = true);
```

`LoadPixels` decodes a PNG, JPEG, BMP, TGA, GIF, HDR or PSD file into row-major RGBA colors without a
`GraphicsDevice`, so icons, cursor images and enemy strips can be prepared in `Load()`. Paths resolve against
the calling mod's DLL like `LoadTexture`, and the `Assembly` overload is for helpers in another DLL. The `width`
and `height` outputs receive the decoded size; both are `0` when the call fails.

`CreateTexture` uploads the colors and needs the game's `GraphicsDevice`, so call it from `GameReady` or later.
From `Load()` it returns `null` and logs that the device is missing. It copies the array, so later changes to
`pixels` do not reach the texture.

Straight alpha is premultiplied by default, which is the format the game atlases use. Fully transparent and
fully opaque pixels are left alone; only partial alpha scales the color channels. Pass `premultiplyAlpha: false`
for images that are already premultiplied.

Both calls return `null` and log instead of throwing. `CreateTexture` also rejects a null array, a width or
height below 1, or fewer than `width * height` colors. `Mod98.Packs` uses the two calls for pack sprites and
cursor icons, and resolves a pack cursor's `startingWeapon` through `TryGetWeaponItemId`; see
[Packs](../guide/packs#cursors).

## Icons

```csharp
public static int RegisterWeaponIcon(Color[] pixels);                             // 36x36
public static int RegisterWeaponIcon(Color[] pixels, int width, int height);
public static int RegisterPassiveIcon(Color[] pixels);                            // 32x32
public static int RegisterPassiveIcon(Color[] pixels, int width, int height);
```

The one-argument overloads use the atlas cell size, 36x36 for weapons and 32x32 for passives. The overloads
with `width` and `height` accept an explicit size but reject anything other than that cell. All forms return
the value to use for `SpriteIndex`, or `-1` when the icon is rejected: `pixels` is null, the size differs from
the cell, `pixels` holds fewer than `width * height` entries, or the atlas was already built.

## Effects

```csharp
public static bool RegisterStatInjection(Type effectType);       // StatInjectionEffect
public static bool RegisterStatInjection<T>() where T : StatInjectionEffect;
public static bool RegisterPositiveInjection(Type effectType);   // PositiveInjectionEffect
public static bool RegisterPositiveInjection<T>() where T : PositiveInjectionEffect;
public static bool RegisterNegativeInjection(Type effectType);   // NegativeInjectionEffect
public static bool RegisterNegativeInjection<T>() where T : NegativeInjectionEffect;
public static bool RegisterChanceEffect(Type effectType, bool positive);
public static bool RegisterChanceEffect<T>(bool positive) where T : ChanceEffect;
```

The injection methods append to the type lists of `DesktopSurvivors98.Shared.Behaviors.Injections.InjectionData`
and return `false` when the type is null, is not derived from the matching base class, is abstract, or is
already registered. The game creates an effect with `Activator.CreateInstance(type, random)`, so a
constructor taking one `Random` is required.

`RegisterChanceEffect` appends to the private list inside `ChanceEffectManager` that the chance room draws
from: `positive: true` needs a `ChanceEffect_Positive` subclass, `false` a `ChanceEffect_Negative` one.
It returns `false` for the same reasons, when the type has no public parameterless constructor, and when the
game's list field cannot be read; that failure is logged once. A successful registration logs the new pool size.

Both families take effect only for effects created after the call, so register during `Load()`.
See [Effects](../guide/effects).
