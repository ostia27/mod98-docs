# Events

```csharp
Api.Events.RunStarted          += (zone, mode) => { };
Api.Events.RunEnded            += () => { };
Api.Events.FloorChanged        += floor => { };
Api.Events.RoomEntered         += room => { };
Api.Events.RoomCleared         += room => { };
Api.Events.EnemyKilled         += () => { };
Api.Events.EnemyDied           += (enemy, weapon, projectile) => { };
Api.Events.BeforeEnemyDamaged  += ctx => { };
Api.Events.BeforePlayerDamaged += ctx => { };
Api.Events.LeveledUp           += () => { };
Api.Events.WaveChanged         += () => { };
Api.Events.HealthChanged       += () => { };
Api.Events.WeaponAcquired      += weapon => { };
Api.Events.PassiveAcquired     += (passive, index) => { };
Api.Events.FrameUpdate         += () => { };
Api.Events.GameReady           += () => { };
```

## Modifying or canceling damage

```csharp
Api.Events.BeforeEnemyDamaged += ctx =>
{
    ctx.Damage *= 1.25f;
    if (ctx.IsCritical)
        Api.Heal(1f);
};

Api.Events.BeforePlayerDamaged += ctx =>
{
    if (myShieldActive)
        ctx.Cancel = true;
};
```

Handlers run synchronously on the game thread in subscription order. On the first update frame, `FrameUpdate` runs before `GameReady`. For callbacks that may subscribe after startup, use `Api.WhenGameReady`.

Each handler runs inside its own `try/catch`; five consecutive exceptions unsubscribe that handler. `FrameUpdate` allocates nothing per frame, so keep handlers fast and non-blocking. See the [Events reference](../api/events).
