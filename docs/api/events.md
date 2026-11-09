# Events

`Api.Events` re-publishes six events of `DesktopSurvivors.Managers.EventManager` and adds a frame tick and a
one-time ready signal.

```csharp
public event Action? EnemyKilled;
public event Action? LeveledUp;
public event Action? WaveChanged;
public event Action? HealthChanged;
public event Action<Weapon>? WeaponAcquired;
public event Action<PassiveItem, int>? PassiveAcquired;
public event Action? FrameUpdate;
public event Action? GameReady;
public bool IsGameReady { get; }
```

`GameReady` fires once, in the first frame the game updates. `FrameUpdate` runs before it in that frame and
then every frame. A handler subscribed after that frame never sees `GameReady`; check `IsGameReady` or use
`Api.WhenGameReady` instead.

`EnemyKilled` fires only when the game's kill counter grows. The game raises its internal event on a run
reset as well, and Mod98 filters that out.

## Dispatch

Handlers run synchronously on the game thread, in subscription order.

Each handler runs in its own `try/catch`; a failing handler does not affect the game or the other handlers.
After five consecutive failures the handler is unsubscribed and the log names `DeclaringType.Method`.
Subscribing it again gives a fresh budget; adding the same delegate twice calls it twice.

`FrameUpdate` does not allocate. Keep handlers short; do not block.
