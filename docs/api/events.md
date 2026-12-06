# Events

`Api.Events` exposes run lifecycle, room, combat, and frame hooks.

```csharp
public event Action<ZoneManager.ZoneIDs, ZoneManager.GameMode>? RunStarted;
public event Action? RunEnded;
public event Action<int>? FloorChanged;
public event Action<RoomData>? RoomEntered;
public event Action<RoomData>? RoomCleared;

public event Action? EnemyKilled;
public event Action<Enemy, Weapon?, Projectile?>? EnemyDied;
public event Action<EnemyDamageContext>? BeforeEnemyDamaged;
public event Action<PlayerDamageContext>? BeforePlayerDamaged;

public event Action? LeveledUp;
public event Action? WaveChanged;
public event Action? HealthChanged;
public event Action<Weapon>? WeaponAcquired;
public event Action<PassiveItem, int>? PassiveAcquired;

public event Action? FrameUpdate;
public event Action? GameReady;
public bool IsGameReady { get; }
```

## Context types

```csharp
public sealed class EnemyDamageContext
{
    public Enemy Enemy { get; }
    public Weapon? Weapon { get; }
    public Projectile? Projectile { get; }
    public float Damage { get; set; }
    public float Knockback { get; set; }
    public bool IsCritical { get; set; }
    public string ExtraInfo { get; }
    public bool Cancel { get; set; }
}

public sealed class PlayerDamageContext
{
    public Player Player { get; }
    public Vector2 Source { get; }
    public float Damage { get; set; }
    public bool IgnoreDamageResistance { get; set; }
    public bool Cancel { get; set; }
}
```

Setting `Cancel = true` (or `Damage <= 0f` on `EnemyDamageContext`) skips the damage call.

## Event details

- **`RunStarted` / `RunEnded`:** fired after `GameManager.LoadAndBeginZone` and when an active run ends in `GameManager.EndGame`.
- **`FloorChanged`:** fired after `RoomManager.GenerateRooms` with `GameManager.Floor`.
- **`RoomEntered` / `RoomCleared`:** fired after `RoomManager.LoadRoom` and `RoomManager.MarkRoomCleared`.
- **`EnemyKilled`:** fires only when the game's kill counter increases (reset calls are filtered out).
- **`EnemyDied`:** fires once per enemy death inside `Enemy.DestroyEnemy` with the enemy, weapon, and projectile.
- **`GameReady`:** fires once on the first game update frame, immediately after `FrameUpdate`. Use `Api.WhenGameReady` if you may subscribe later.
- **`WeaponAcquired` / `PassiveAcquired`:** null payloads from `GameManager.Reset` are ignored (logged once).

## Dispatch rules

- Handlers run synchronously on the game thread in subscription order.
- Each handler runs in its own `try/catch`; five consecutive exceptions unsubscribe that handler (resubscribing resets its count).
- Adding the same delegate twice invokes it twice.
- `FrameUpdate` caches its snapshot and allocates nothing per frame.
