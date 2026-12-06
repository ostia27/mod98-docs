# Api

`Mod98.Api` is a static class. Failing calls log the reason to `BepInEx/LogOutput.log` and return `false`, `-1`, `(SoundID)(-1)`, `null`, or `""` instead of throwing.

```csharp
public const string Version = "0.10.0";
public static Events Events { get; }
```

## Game and run state

```csharp
public static Player? Player { get; }
public static bool TryGetPlayer(out Player? player);
public static bool IsRoundRunning { get; }
public static bool IsModLoaded(string guid);

public static float Health { get; }
public static float MaxHealth { get; }
public static void Heal(float amount);
public static void Damage(float amount);
public static int Currency { get; }
public static void AddCurrency(int amount);
public static bool TryGetState(out GameState state);

public static string DataDirectory { get; }
public static void WhenGameReady(Action callback);
```

- `Player` is null only during `Load()` (before `LoadContent`); check `IsRoundRunning` to detect an active run.
- `TryGetState` snapshots `Player`, `HasPlayer`, `RoundRunning`, `Health`, `MaxHealth`, and `Currency` in one call.
- `Heal` and `Damage` forward to `GameManager.AddHealth` / `GameManager.LoseHealth` (no-op before `Player` exists; negative amounts invert direction as in the game).
- `AddCurrency` forwards to `GameManager.AddCurrency` and requires the HUD (call after startup, not in `Load()`).
- `DataDirectory` creates and returns `%APPDATA%\Desktop Survivors 98\Modding` on first access.
- `WhenGameReady` runs `callback` immediately if `Events.IsGameReady` is true, or subscribes once on `Events.GameReady`. Exceptions are caught and logged.

## Content registration

```csharp
public static bool RegisterWeapon(Type weaponType);
public static bool RegisterWeapon<T>() where T : Weapon, new();
public static bool RegisterPassive(Type passiveType);
public static bool RegisterPassive<T>() where T : PassiveItem, new();
public static bool RegisterItemDrop(Type itemDropType);
public static bool RegisterItemDrop<T>() where T : ItemDrop, new();

public static bool TryGetWeaponItemId(string name, out ItemIDs id);
public static int ReserveItemId();
public static int ReserveItemId(Assembly owner);

public static T? SpawnItemDrop<T>(Vector2 position, bool dropOnSpawn = true, float scale = 1.25f) where T : ItemDrop, new();
public static ItemDrop? SpawnItemDrop(Type dropType, Vector2 position, bool dropOnSpawn = true, float scale = 1.25f);
public static bool RegisterEnemyDrop<T>(float chance, EnemyTypes? enemyType = null) where T : ItemDrop, new();
public static bool RegisterEnemyDrop(Type dropType, float chance, EnemyTypes? enemyType = null);

public static EvolutionRequirement RequirePassive<TPassive>(int beyondMax = 0) where TPassive : PassiveItem;
public static EvolutionRequirement RequireWeapon<TWeapon>(int beyondMax = 0) where TWeapon : Weapon;
public static bool RegisterEvolution<TWeapon, TRequired>(int beyondMax = 0) where TWeapon : Weapon;
public static bool RegisterEvolution(Type weaponType, params EvolutionRequirement[] requirements);
```

Types must be `public`, non-abstract, and have a public parameterless constructor.

- **`ModWeapon` / `ModPassive` / `ModItemDrop`:** assign a deterministic FNV-1a item id (`10000..1_000_000`) from assembly + full type name, decode `Texture` in `Load()`, and seal `ItemID`/`ItemDropType` and `SpriteIndex`/`spriteID`/`SpriteRect`.
- **`TryGetWeaponItemId`:** resolves a registered weapon by class name (`TestWeapon`), numeric id, or `Title` (case-insensitive).
- **`ReserveItemId`:** allocates sequential ids from `9000` upward for raw `Weapon`/`PassiveItem`/`ItemDrop` subclasses.

### Base classes

#### `ModWeapon : Weapon`

```csharp
public virtual string LoreTitle { get; }           // default: Title
public virtual string Lore { get; }                // default: "" (no Library entry)
public virtual string LevelUpDescription { get; }  // default: "" (base text)
public virtual string AdditionalNotes { get; }     // default: "" (base text)
public virtual string Texture { get; }             // 36x36 PNG; default: <namespace>/<class>.png
protected void PlayCustomSound(string path, float volume = 1f, float pitch = 0f, float pan = 0f);
protected void PlaySound(string path, float volume = 1f, float pitch = 0f, float pan = 0f);
```

Defaults: `BaseDescription = ""`, `Rarity = 1f`, `Obtained() => true`, `EvolutionRequirements = empty`, `EvolvedTitle = Title + "+"`, `EvolvedDescription = BaseDescription`. See [Weapons](../guide/weapons).

#### `ModProjectile : Projectile`

```csharp
public virtual string Texture { get; }          // default: <namespace>/<class>.png
protected virtual int FrameWidth => 32;
protected virtual int FrameHeight => 32;
protected virtual int FrameCount => 1;
protected virtual int FramesPerSecond => 8;
```

Loads and caches its horizontal PNG strip on first spawn; falls back to one 36x36 `Spr_Weapon_Cursor` cell on failure. Spawn with `GetOrCreateProjectile<T>()`. See [Projectiles](../guide/projectiles).

#### `ModPassive : PassiveItem`

```csharp
public virtual string Texture { get; }          // 32x32 PNG; default: <namespace>/<class>.png
protected override ref float GetTargetStat();   // optional; defaults to an internal dummy field
protected virtual void OnLevelUp(int newLevel);
protected internal virtual void OnReverted();
```

Defaults: `Description = ""`, `BaseMaxLevel = 1`, `Rarity = 1f`, `Obtained() => true`, `IncreaseAmount = 1f`, `IsPercentIncrease = false`. Only `Title` is abstract. See [Passives](../guide/passives).

#### `ModItemDrop : ItemDrop`

```csharp
public virtual string Texture { get; }          // optional 32x32 PNG; default: <namespace>/<class>.png
```

Appends valid 32x32 textures to `Spr_UI_PassiveIcons`, or falls back to `Spr_Common_Items` `(0, 0, 48, 48)`. Defaults: `ItemTitle = ""`, `ItemDescription = ""`, empty `OnAcquire()`. See [Item drops](../guide/item-drops).

## Zones, rooms, enemies, and waves

### Zones and music

```csharp
public static bool RegisterZone(ZoneDefinition zone);
public static bool RegisterZone(Assembly owner, ZoneDefinition zone);
public static bool AddEnemyToZone(string zoneId, EnemyTypes enemyType);
public static bool AddEnemyToZone(ZoneManager.ZoneIDs zone, EnemyTypes enemyType);
public static bool RegisterZoneMusic(string zoneId, string explorePath, string? combatPath = null);
public static bool RegisterZoneMusic(ZoneDefinition zone, string explorePath, string? combatPath = null);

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
    public Color[]? Pixels { get; set; }                      // optional 32x32 zone icon
    public string? Texture { get; set; }                      // optional 32x32 PNG path
    public ZoneManager.ZoneIDs ZoneID { get; internal set; }   // 100+, -1 before registration
}
```

`ArtZone` must be `Grove`, `Hollow`, `Dunes`, `Prison`, `Undercroft`, or `Bastion`. `Boss` must be `Milo`, `Dusty`, `Tatter`, `Tap`, or `MisterChannel`. `RegisterZoneMusic` takes `.ogg` paths relative to the calling mod's DLL; `combatPath` defaults to `explorePath`. See [Zones](../guide/zones).

### Rooms

```csharp
public static bool RegisterRoom(RoomDefinition room);

public sealed class RoomDefinition
{
    public string Id { get; set; }
    public string ZoneId { get; set; }
    public RoomData.RoomType Type { get; set; }   // Shop or Chance
    public int Weight { get; set; }               // >= 1
}
```

`ZoneId` must match a zone registered with `RegisterZone`. Weights draw replacements for shop and chance rooms on floor generation. See [Rooms](../guide/rooms).

### Enemies

```csharp
public static bool RegisterEnemy(EnemyDefinition enemy);
public static bool RegisterEnemy(Assembly owner, EnemyDefinition enemy);

public sealed class EnemyDefinition
{
    public string Id { get; set; }
    public EnemyStats? Stats { get; set; }
    public Func<IReadOnlyList<EnemyBehavior>>? Behaviors { get; set; }
    public Color[]? Pixels { get; set; }
    public int Width { get; set; }
    public int Height { get; set; }
    public string? Texture { get; set; }
    public int FrameWidth { get; set; }
    public int FrameHeight { get; set; }
    public int FrameCount { get; set; }
    public EnemyTypes EnemyType { get; internal set; }   // 9001+, -1 before registration
}
```

Accepts either `Texture` or `Pixels` (not both) in `48x48` (1 frame, repeated x4) or `192x48` (4 frames). Register textured enemies during `Load()`. See [Enemies](../guide/enemies).

### Waves

```csharp
public static bool RegisterWave(WaveDefinition wave);

public sealed class WaveDefinition
{
    public string Id { get; set; }
    public IReadOnlyList<EnemyTypes> EnemyPool { get; set; }
    public float SpawnRate { get; set; }   // > 0
    public int MinAmount { get; set; }     // >= 1
    public string ZoneId { get; set; }     // mod zone id, vanilla ZoneIDs name, or "" for all zones
}
```

Replaces generated waves for matching zones (boss fights excluded). See [Waves](../guide/waves).

## Cursors

```csharp
public static bool RegisterCursor(CursorDefinition cursor);
public static bool RegisterCursor(Assembly owner, CursorDefinition cursor);

public sealed class CursorDefinition
{
    public string Title { get; set; } = "";
    public string BonusDescription { get; set; } = "";
    public PlayerStats Stats { get; set; } = null!;
    public ItemIDs StartingWeapon { get; set; } = ItemIDs.CDLauncher;
    public Color[]? Pixels { get; set; }
    public string? Texture { get; set; }
    public int OriginX { get; set; } = 10;
    public int OriginY { get; set; } = 6;
    public CursorManager.CursorType CursorType { get; }   // 100+, -1 before registration
}
```

Requires `Stats`, a unique valid filename `Title`, and either a 32x32 `Texture` or 32x32 `Pixels`. Capped at 3 mod cursors total across C# plugins and `Mod98.Packs`. See [Cursors](../guide/cursors).

## Assets, pixels, and icons

```csharp
public static bool RegisterSprite(string assetName, Texture2D texture);
public static bool RegisterSprite(SpriteID id, Texture2D texture);
public static bool TryGetSprite(string assetName, out Texture2D? texture);
public static bool TryGetSprite(SpriteID id, out Texture2D? texture);

public static bool RegisterSound(string assetName, SoundEffect sound);
public static bool RegisterSound(SoundID id, SoundEffect sound);
public static SoundID RegisterSound(string relativePath);
public static SoundID RegisterSound(Assembly owner, string relativePath);
public static SoundID ReserveSoundId();
public static bool TryGetSound(string assetName, out SoundEffect? sound);
public static bool TryGetSound(SoundID id, out SoundEffect? sound);

public static Texture2D? LoadTexture(string relativePath);
public static Texture2D? LoadTexture(Assembly owner, string relativePath);
public static SoundEffect? LoadSound(string relativePath);
public static SoundEffect? LoadSound(Assembly owner, string relativePath);
```

### Pixels and textures

```csharp
public static Color[]? LoadPixels(string relativePath, out int width, out int height);
public static Color[]? LoadPixels(Assembly owner, string relativePath, out int width, out int height);
public static Texture2D? CreateTexture(Color[] pixels, int width, int height, bool premultiplyAlpha = true);
```

- `LoadPixels` decodes PNG, JPEG, BMP, TGA, GIF, HDR, or PSD without a `GraphicsDevice` (safe in `Load()`).
- `CreateTexture` and `LoadTexture` require `GraphicsDevice` (call from `WhenGameReady` or later). `CreateTexture` copies `pixels` and premultiplies partial alpha by default.

### Manual icons

```csharp
public static int RegisterWeaponIcon(Color[] pixels);                             // 36x36
public static int RegisterWeaponIcon(Color[] pixels, int width, int height);
public static int RegisterPassiveIcon(Color[] pixels);                            // 32x32
public static int RegisterPassiveIcon(Color[] pixels, int width, int height);
```

For raw `Weapon`/`PassiveItem` subclasses. Must run in `Load()` before the atlas builds; returns `-1` on failure.

## Effects

```csharp
public static bool RegisterStatInjection(Type effectType);
public static bool RegisterStatInjection<T>() where T : StatInjectionEffect;
public static bool RegisterPositiveInjection(Type effectType);
public static bool RegisterPositiveInjection<T>() where T : PositiveInjectionEffect;
public static bool RegisterNegativeInjection(Type effectType);
public static bool RegisterNegativeInjection<T>() where T : NegativeInjectionEffect;
public static bool RegisterChanceEffect(Type effectType, bool positive);
public static bool RegisterChanceEffect<T>(bool positive) where T : ChanceEffect;
```

Injections require a `(Random)` constructor; chance effects require a public parameterless constructor and derive from `ChanceEffect_Positive` (`positive: true`) or `ChanceEffect_Negative` (`positive: false`). See [Effects](../guide/effects).
