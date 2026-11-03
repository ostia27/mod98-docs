# Events

```csharp
Api.Events.EnemyKilled    += () => { };
Api.Events.LeveledUp      += () => { };
Api.Events.WaveChanged    += () => { };
Api.Events.HealthChanged  += () => { };
Api.Events.WeaponAcquired += weapon => { };
Api.Events.PassiveAcquired += (passive, index) => { };
Api.Events.FrameUpdate    += () => { };
Api.Events.GameReady      += () => { };
```

Handlers run on the game thread, synchronously, in subscription order.

Each handler is called inside its own `try/catch`: a throwing mod cannot break the game or the other
handlers. A handler that throws five times in a row is unsubscribed and the log names it. Subscribing again
gives it a fresh budget.

`FrameUpdate` runs every frame and allocates nothing. Keep it short.
