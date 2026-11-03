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

Handlers run on the game thread, synchronously, in subscription order. On the first frame `GameReady` runs
first, then `FrameUpdate`.

A throwing handler cannot break the game or the other handlers: it is caught, and after five failures in a
row it is unsubscribed. The [Events reference](../api/events) has the exact rules and the failure budget.

`FrameUpdate` runs every frame, and raising it allocates nothing. Keep the handler short.
