# When to call

| Call | Phase |
| --- | --- |
| `RegisterWeapon`, `RegisterPassive`, `RegisterItemDrop` | `Load()` |
| `RegisterEnemy` | `Load()` |
| `RegisterCursor` | `Load()` |
| `RegisterZone` | `Load()`, after the `RegisterEnemy` calls its `EnemyTypes` lists |
| `RegisterRoom` | `Load()`, after the zone it names |
| `RegisterWave` | `Load()` |
| `Register*Injection`, `RegisterChanceEffect` | `Load()` |
| `RegisterSprite`, `RegisterSound` | any time; looked up per `GetSprite` / `GetSound` call |
| `RegisterSound(path)` | `Load()` or later; no `GraphicsDevice` needed |
| `RegisterWeaponIcon`, `RegisterPassiveIcon` | `Load()`, for types derived directly from `Weapon` / `PassiveItem` |
| `ReserveItemId` | `Load()`, for types derived directly from `Weapon` / `PassiveItem` |
| `LoadTexture` | `Api.WhenGameReady`, or the `GameReady` event |
| `LoadSound` | `Load()` or later; no `GraphicsDevice` needed |
| `Player`, `IsRoundRunning`, `Health`, `MaxHealth`, `Currency` | any time; `Player` is null only during `Load()`, `IsRoundRunning` detects a run |
| `Heal`, `Damage` | any time after the player exists; no round check |
| `AddCurrency` | after the HUD is built, not in `Load()` |
| `DataDirectory` | any time |

Register an enemy before the zone that lists it: `RegisterZone` drops `EnemyTypes` values it cannot resolve
and rejects the zone when none are left. Register an enemy with `Pixels` or `Texture` during `Load()`: once
the monster atlas is built, that registration returns `false` and logs why. An enemy without a sprite can
be registered later.

A `ModWeapon`, `ModPassive` or `ModItemDrop` registers its icon as part of `Register*`, during `Load()`.
Icons for types derived directly from `Weapon` or `PassiveItem` are collected until the game loads the icon
atlas, then applied once. `RegisterWeaponIcon` and `RegisterPassiveIcon` return `-1` after that and write
an error to the log.

`RegisterWave` and `RegisterRoom` resolve `ZoneId` when they run, so register the zone first. `RegisterRoom`
reads the pool on every floor generation, so a room registered mid-run only affects the next floor.

An injection draws its effect types when it is created and a chance room draws its effects when the room is
built, so `Register*Injection` and `RegisterChanceEffect` run in `Load()`.

`LoadTexture` needs a `GraphicsDevice`, which does not exist during `Load()`:

```csharp
Api.WhenGameReady(() =>
{
    var icon = Api.LoadTexture("assets/icon.png");
});
```

`WhenGameReady` runs the callback immediately when `GameReady` has already fired and otherwise subscribes
once; an exception from the callback is logged. A raw `GameReady` handler subscribed after the first frame
never runs.

Everything runs on the game thread. Do not block in a handler.
