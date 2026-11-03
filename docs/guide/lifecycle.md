# When to call

| Call | Phase |
| --- | --- |
| `RegisterWeapon`, `RegisterPassive`, `RegisterItemDrop` | `Load()` |
| `RegisterZone` | `Load()` |
| `RegisterRoom` | `Load()`, after the zone it names |
| `RegisterEnemy` | `Load()` |
| `RegisterWave` | `Load()` |
| `Register*Injection`, `RegisterChanceEffect` | `Load()` |
| `RegisterSprite`, `RegisterSound` | `Load()` |
| `RegisterWeaponIcon`, `RegisterPassiveIcon` | `Load()` |
| `ReserveItemId` | `Load()` |
| `LoadTexture`, `LoadSound` | `GameReady` event |
| `Player`, `IsRoundRunning`, `Health`, `MaxHealth`, `Currency` | any time; `0` / `null` outside a round |
| `Heal`, `Damage`, `AddCurrency` | during a round |
| `DataDirectory` | any time |

Icons are collected until the game first loads the icon atlas, then applied once. A registration after that
returns `-1` and writes an error to the log.

`RegisterWave` resolves `ZoneId` when it runs, so a zone has to be registered before the waves that name it.
`RegisterRoom` resolves `ZoneId` the same way and reads the pool on every floor generation, so registering
rooms after a run has started only affects the next floor.

An injection draws its effect types when the injection is created and a chance room draws its effects when
the room is built, so `Register*Injection` and `RegisterChanceEffect` run in `Load()`.

`LoadTexture` and `LoadSound` need a `GraphicsDevice`, which does not exist during `Load()`:

```csharp
Api.Events.GameReady += () =>
{
    var icon = Api.LoadTexture("assets/icon.png");
};
```

Everything runs on the game thread. Do not block in a handler.
