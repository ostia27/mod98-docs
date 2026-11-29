# Waves

Register a `WaveDefinition` with `Api.RegisterWave` to replace the waves `WaveManager.GetRandomWave` generates for a zone.

```csharp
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

## Accepted values

| Field | Accepted |
| --- | --- |
| `EnemyPool` | Vanilla `EnemyTypes` and ids from `RegisterEnemy`; duplicates and unknown ids are dropped with a warning, at least one valid id required |
| `SpawnRate` | Positive seconds between spawn ticks (smaller spawns faster) |
| `MinAmount` | `1` or more; the game adds player danger and spawns the shortfall each tick |
| `ZoneId` | A registered mod zone `Id`, a vanilla `ZoneManager.ZoneIDs` name (e.g. `"Grove"`), or empty for every zone |

The game still applies player danger, `EnemyStats.GlobalSpawnRateIncrease`, the `0.05s` minimum spawn interval, and the `300` live-enemy cap. Register custom zones before calling `RegisterWave` with their `ZoneId`.

## Behavior

- Empty `ZoneId` applies to every zone, including Endless and Survival.
- Multiple waves for the same zone are picked at random each time the game rolls a wave (room start, mid-round, and every 30s in Endless/Survival or ~15s on the final floor).
- Boss fights use their own `WaveData` and ignore registered waves.
- `WaveManager.CurrentWaveIndex` still increments normally, so enemy scaling matches vanilla.

## Limits

- Values are copied into a `WaveData` at registration; mutating the `WaveDefinition` afterwards has no effect.
- No scripted timed waves, custom spawn positions, elite modifiers, or raising the 300-enemy cap.
- `save.dat` stores no wave data.
