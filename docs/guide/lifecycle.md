# When to call

| Call | When to call |
| --- | --- |
| `RegisterWeapon`, `RegisterPassive`, `RegisterItemDrop` | `Load()` |
| `RegisterEnemy` | `Load()` |
| `RegisterCursor` | `Load()` |
| `RegisterZone` | `Load()`, after any custom enemies listed in `EnemyTypes` |
| `RegisterRoom`, `RegisterWave` | `Load()`, after the zone named by `ZoneId` |
| `Register*Injection`, `RegisterChanceEffect` | `Load()` |
| `RegisterSprite`, `RegisterSound` | Any time; resolved on each `GetSprite` / `GetSound` call |
| `RegisterSound(path)`, `LoadSound` | `Load()` or later (no `GraphicsDevice` needed) |
| `LoadPixels` | `Load()` or later (no `GraphicsDevice` needed) |
| `LoadTexture`, `CreateTexture` | `Api.WhenGameReady` or `GameReady` |
| `RegisterWeaponIcon`, `RegisterPassiveIcon`, `ReserveItemId` | `Load()` (for raw `Weapon` / `PassiveItem` subclasses) |
| `Player`, `IsRoundRunning`, `Health`, `MaxHealth`, `Currency` | Any time (`Player` is null during `Load()`) |
| `Heal`, `Damage` | Any time after `Player` exists |
| `AddCurrency` | After the HUD exists (not in `Load()`) |
| `DataDirectory` | Any time |

## Ordering rules

- **Enemies before zones:** `RegisterZone` drops unknown `EnemyTypes` and rejects the zone if none remain.
- **Zones before rooms, waves, and zone music:** `RegisterRoom`, `RegisterWave`, and `RegisterZoneMusic` look up `ZoneId` immediately.
- **Weapons before cursors:** if a cursor starts with a custom weapon, register the weapon before calling `RegisterCursor`.
- **Atlases lock on first draw:** weapon, passive, drop, cursor, and enemy sprites are baked into the game's atlases the first time the game requests each atlas. Calls after that point fail (drops fall back to the vanilla cell; enemies without sprites can still register later).

## Textures and `GraphicsDevice`

`LoadTexture` and `CreateTexture` need a `GraphicsDevice`, which does not exist during `Load()`:

```csharp
Api.WhenGameReady(() =>
{
    var icon = Api.LoadTexture("assets/icon.png");
});
```

`WhenGameReady` runs immediately if `GameReady` has already fired, or subscribes once if it has not. Exceptions inside the callback are caught and logged. Subscribing directly to `Api.Events.GameReady` after the first frame never runs.

All Mod98 callbacks and game calls run on the main game thread. Do not block inside handlers.
