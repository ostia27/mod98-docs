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

Handlers run on the game thread, synchronously, in subscription order. On the first frame `FrameUpdate` runs
first, then `GameReady`.

A throwing handler is caught and does not affect the game or the other handlers; after five failures in a row
it is unsubscribed. The [Events reference](../api/events) has the exact rules and the failure budget.

`FrameUpdate` runs every frame, and raising it allocates nothing. Keep the handler short.
