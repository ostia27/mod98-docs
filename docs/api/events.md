# Events

`Api.Events` re-publishes the game's event bus and adds a frame tick.

```csharp
public event Action? EnemyKilled;
public event Action? LeveledUp;
public event Action? WaveChanged;
public event Action? HealthChanged;
public event Action<Weapon>? WeaponAcquired;
public event Action<PassiveItem, int>? PassiveAcquired;
public event Action? FrameUpdate;
public event Action? GameReady;
```

`GameReady` fires once, on the first frame, when a `GraphicsDevice` exists.

## Dispatch

Handlers run synchronously on the game thread, in subscription order.

Each handler is wrapped in its own `try/catch`: a throwing mod cannot break the game or the other handlers.
After five consecutive failures the handler is unsubscribed and the log names `DeclaringType.Method`.
Subscribing it again gives a fresh budget.

`FrameUpdate` runs every frame and does not allocate. Keep handlers short; do not block.
