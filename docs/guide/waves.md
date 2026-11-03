# Waves

A wave is what a fight spawns: an enemy pool, a spawn interval and a minimum enemy count. The game generates
one per zone from the zone's enemy list, and a wave registered for that zone replaces it.

```csharp
using System.Collections.Generic;
using BepInEx;
using BepInEx.NET.Common;
using DesktopSurvivors.GameObjects.Factories;
using Mod98;

[BepInPlugin("me.mymod", "My Mod", "1.0.0")]
[BepInDependency("mod98")]
public sealed class MyPlugin : BasePlugin
{
    public override void Load()
    {
        var wave = new WaveDefinition
        {
            Id = "grove-slimes",
            EnemyPool = new[] { EnemyTypes.Slime_I, EnemyTypes.Slime_II, EnemyTypes.Slime_III },
            SpawnRate = 0.6f,
            MinAmount = 12,
            ZoneId = "Grove",
        };

        if (!Api.RegisterWave(wave))
            Log.LogError("wave rejected");
    }
}
```

`RegisterWave` returns `false` and logs the reason when the definition is null, `Id` is empty or already
registered, `EnemyPool` holds no valid `EnemyTypes` value, `SpawnRate` is not positive, `MinAmount` is below
1, or `ZoneId` names no zone.

## Values the game accepts

| Field | Accepted |
| --- | --- |
| `EnemyPool` | vanilla `EnemyTypes` values and ids registered with `RegisterEnemy`; unknown values and duplicates are dropped with a log warning, at least one valid value is required |
| `SpawnRate` | any value above 0; the game treats it as the interval between spawn ticks in seconds, so smaller is faster |
| `MinAmount` | 1 or more; the game adds player danger to it and spawns the shortfall in one tick |
| `ZoneId` | a `ZoneDefinition.Id` already registered with `RegisterZone`, a vanilla `ZoneManager.ZoneIDs` name such as `"Grove"`, or empty for every zone |

`SpawnRate` and `MinAmount` are your values: the game still lowers the interval by player danger and
`EnemyStats.GlobalSpawnRateIncrease`, floors it at 0.05 seconds, and never lets more than 300 enemies live.
`ZoneId` is resolved when you call `RegisterWave`, so register the zone first.

## How the replacement works

The game asks `WaveManager.GetRandomWave` for a wave at the start of every non-boss room and when survival
or endless begins. It asks again while a wave runs: once per round at half of
`GameManager.Instance.SecondsPerRound`, and every 30 seconds outside a dungeon and on the final floor. While a
matching wave is registered, its pool, interval and count are used instead of the generated values.

- A wave with an empty `ZoneId` applies to every zone, including endless and survival, which the vanilla
  generator fills from a random zone.
- Several waves for the same zone are picked at random, one per generated wave.
- Waves only cover regular fights. Boss fights build their own `WaveData` in the boss behaviour and are left
  untouched.
- `WaveManager.CurrentWaveIndex` keeps rising while your wave runs, so enemy HP, power and XP scaling
  continues as in vanilla.
- On the final floor the wave timer advances at double speed, so its 30 second re-roll arrives after about
  15 real seconds.

## Not supported

- Changing `SpawnRate` or `MinAmount` on the definition after the call: `RegisterWave` copies both values
  into a `WaveData` when it runs, so later edits change nothing. A second wave for the same zone joins the
  pool and is picked at random, so a registered wave cannot be replaced.
- Time-scripted waves within one round, elite or champion modifiers, and spawn positions.
- Raising the 300 enemy cap: `MAX_ENEMY_COUNT` is a private constant in `WaveManager`.
- Boss waves, and the enemy list `ZoneData.enemyTypes`, which keeps feeding the vanilla generator.

## Save data

`save.dat` stores no wave data, so registering or removing a wave leaves an existing save alone.
