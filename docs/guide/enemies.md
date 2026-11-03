# Enemies

An enemy is a monster a zone's pool can spawn: statistics, behaviour and sprite, registered under an id of
its own.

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
registered, `Stats` or `Behaviors` is null, or `Pixels` is not one of the two accepted sizes.

## Statistics

`Stats` is the game's own `EnemyStats`: the HP, speed and power tags in the constructor fix the base values,
`knockback` and `maxAllowed` are copied, `XP` is set on the instance. Wave and floor scaling applies the same
way it applies to a vanilla enemy.

## Behaviour

`Behaviors` is a factory called once per spawn: build new instances every time. The class is the game's
`EnemyBehavior`; `Owner` is the `Enemy` it drives. `Update` runs every frame, `OnHit`, `OnReceivedDamage`,
`OnEnabled` and `OnDestroy` are the other callbacks, and `GetDescription` feeds the enemy's description text.

## Sprite

`Pixels` is optional. `Width` and `Height` are 48x48 for a still enemy, or 192x48 for four frames played left
to right from the extended monster atlas. Without `Pixels` the enemy draws the first vanilla monster cell and
the log says so once.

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

`EnemyType` is -1 before registration. Vanilla zones keep their own pools, so a mod enemy spawns only in a
zone whose list contains it. See [Zones](./zones).

## Not supported

- Frame sizes other than 48x48 and 192x48.
- Boss phases beyond the vanilla behaviour.
- Achievements and statistics for the new type.
