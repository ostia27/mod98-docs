# Enemies

Register an `EnemyDefinition` with `Api.RegisterEnemy` during `Load()` to define a monster with custom stats, behaviors, and sprites.

```csharp
using System.Collections.Generic;
using BepInEx;
using BepInEx.NET.Common;
using DesktopSurvivors.Behaviors.Enemies;
using DesktopSurvivors.Core;
using DesktopSurvivors.GameObjects.Factories;
using Microsoft.Xna.Framework;
using Mod98;

[BepInPlugin("me.mymod", "My Mod", "1.0.0")]
[BepInDependency("mod98")]
public sealed class MyPlugin : BasePlugin
{
    public override void Load()
    {
        var slime = new EnemyDefinition
        {
            Id = "slime",
            Stats = new EnemyStats(EnemyStats.SpeedTag.Slow, EnemyStats.HPTag.Sturdy, EnemyStats.PowerTag.Mild,
                knockback: 1f, maxAllowed: 20)
            {
                XP = 2f,
            },
            Behaviors = () => new List<EnemyBehavior> { new ChaseCursor() },
            Texture = "assets/slime",
        };

        if (!Api.RegisterEnemy(slime))
            return;

        Log.LogInfo($"enemy id: {(int)slime.EnemyType}");
    }
}

public sealed class ChaseCursor : EnemyBehavior
{
    public override string GetDescription() => "walks toward the cursor";

    public override void Update()
    {
        if (Owner.isDead || Owner.isKnockBacked || Owner.isFrozen())
            return;

        Owner.GameObject.Position = Owner.GameObject.Position.MoveTowards(
            InputManager.CursorPosition, TimeManager.ScaledDeltaTime * Owner.GetSpeed());
    }
}
```

On success, Mod98 assigns `EnemyType` starting at `9001` (`-1` before registration). `Id` is unique (case-insensitive). If the registration helper lives in another DLL, call `Api.RegisterEnemy(Assembly owner, EnemyDefinition enemy)`.

## Sprite

`Texture` is relative to the mod DLL (`.png` appended if omitted):

| Image size | Result |
| --- | --- |
| `48x48` | Single frame repeated across all 4 animation slots |
| `192x48` | 4 frames (48x48 each), played left to right |

`FrameWidth` and `FrameHeight` default to `48` when `0`; `FrameCount` is inferred from the image (`1` or `4`). Setting mismatched frame values rejects registration.

For procedurally generated sprites, pass `Pixels` (`Color[]`) with `Width` and `Height` instead of `Texture` (never both). Omitting both logs a warning and renders vanilla cell 0. Register textured enemies in `Load()` before the monster atlas builds.

## Stats and behaviors

- **`Stats`:** the game's `EnemyStats` object; wave and floor scaling apply to it like vanilla enemies.
- **`Behaviors`:** factory invoked once per spawn, so always return fresh `EnemyBehavior` instances. Override `Update` and `GetDescription` (and optionally `OnHit`, `OnReceivedDamage`, `OnEnabled`, `OnDestroy`, `Reset`).

## Spawning

Register the enemy first, then include `slime.EnemyType` in a custom zone, a custom wave, or inject it into a vanilla zone with `Api.AddEnemyToZone`:

```csharp
Api.AddEnemyToZone("Grove", slime.EnemyType);
```

See [Zones](./zones) and [Waves](./waves).

## Limits

- Only 48x48 and 192x48 sprites are supported.
- No custom enemy achievements, kill trackers, or custom boss phases.
