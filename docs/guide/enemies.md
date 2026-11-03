# Enemies

An enemy is a monster a zone's pool can spawn. A mod registers statistics, behaviour and sprite under its own
id.

```csharp
using System.Collections.Generic;
using BepInEx;
using BepInEx.NET.Common;
using DesktopSurvivors.Behaviors.Enemies;
using DesktopSurvivors.Core;
using DesktopSurvivors.GameObjects.Factories;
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

`RegisterEnemy` returns `false` and logs the reason when the definition is null, `Id` is empty or already
registered, `Stats` or `Behaviors` is null, `Pixels` is not one of the two accepted sizes or holds fewer than
`Width * Height` colors.

The monster atlas is built on first use, so register an enemy with `Pixels` during `Load()`; a later call
returns `false` with `the monster atlas was already built, register enemies during Load()`. An enemy without
`Pixels` never touches the atlas, and `Pixels` null while `Width` or `Height` is set is rejected.

## Statistics

`Stats` is the game's own `EnemyStats`: the speed, HP and power tags set the base values in the constructor,
and `knockback`, `maxAllowed` and `XP` are public fields on the instance. Mod98 keeps the instance you pass and
the game reads it on every spawn, so wave and floor scaling matches a vanilla enemy.

## Behaviour

`Behaviors` is a factory called once per spawn: build new instances every time. The base class is the game's
`EnemyBehavior`; `Owner` is the `Enemy` it drives. `Update` and `GetDescription` are abstract; `OnHit`,
`OnReceivedDamage`, `OnEnabled`, `OnDestroy` and `Reset` are optional overrides. The description text ends up
in the enemy's info text.

## Sprite

`Pixels` is optional. `Width` and `Height` are 48x48 for a single frame, which Mod98 repeats into all four
frames, or 192x48 for four frames played left to right. Either way the strip goes into the monster atlas.
Without `Pixels` the enemy draws the first vanilla monster cell, and registration writes a warning to the
log.

## Where the enemy appears

A registered enemy has no spawn table of its own. Register it first, then pass `EnemyType` into a zone's pool:

```csharp
var zone = new ZoneDefinition
{
    // title, music, art, boss...
    EnemyTypes = new List<EnemyTypes> { slime.EnemyType, EnemyTypes.Bat_II },
};

if (Api.RegisterZone(zone))
    Log.LogInfo($"zone id: {(int)zone.ZoneID}");
```

`EnemyType` is -1 before registration. Vanilla zones keep their own pools, so a mod enemy spawns only where
its id is listed. See [Zones](./zones).

## Not supported

- Frame sizes other than 48x48 and 192x48.
- Achievements and statistics for the new type.
- Boss phases beyond the vanilla behaviour.
