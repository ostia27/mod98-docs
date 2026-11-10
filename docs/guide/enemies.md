# Enemies

An enemy is a monster a zone's pool can spawn. A mod registers statistics, behaviour and a sprite under
its own id.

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

`RegisterEnemy` returns `false` and logs the reason when the definition is null, `Id` is empty or already
registered, `Stats` or `Behaviors` is null, `Texture` cannot be loaded, or the sprite does not match the
expected layout. `Id` is compared case-insensitively. The assigned `EnemyTypes` value starts at 9001 and is
stored in `slime.EnemyType`; it is -1 before registration.

`Texture` is read relative to the calling mod's assembly. A helper that lives in another DLL calls
`Api.RegisterEnemy(Assembly owner, EnemyDefinition enemy)` instead.

## Sprite

`Texture` is a path relative to the mod DLL, with `.png` appended when the path has no extension. Two
layouts are accepted:

| File | Result |
| --- | --- |
| 48x48 | one frame, repeated into all four frames of the strip |
| 192x48 | four 48x48 frames, played left to right |

`FrameWidth` and `FrameHeight` default to 48 when left at 0. `FrameCount` is derived from the image, one
frame for 48x48 and four for 192x48. Setting any of the three to a different value rejects the definition.
Mod98 copies a single frame four times, so both layouts end up as a four-frame strip in the monster atlas.

The file is decoded during registration with `Api.LoadPixels`, which needs no `GraphicsDevice`. The atlas
itself is built on first use, so register enemies during `Load()`; a later call returns `false` with
`the monster atlas was already built, register enemies during Load()`.

`Pixels` still works for generated art: a 48x48 or 192x48 `Color[]` with `Width` and `Height`, and the same
size rules. Set either `Pixels` or `Texture`, not both. Without a sprite the enemy draws vanilla cell 0 and
registration writes a warning.

## Statistics

`Stats` is the game's own `EnemyStats`: the speed, HP and power tags set the base values in the constructor,
and `knockback`, `maxAllowed` and `XP` are public fields on the instance. Mod98 keeps the instance you pass
and the game reads it on every spawn, so wave and floor scaling matches a vanilla enemy.

## Behaviour

`Behaviors` is a factory called once per spawn: build new instances every time. The base class is the
game's `EnemyBehavior`; `Owner` is the `Enemy` it drives. `Update` and `GetDescription` are abstract;
`OnHit`, `OnReceivedDamage`, `OnEnabled`, `OnDestroy` and `Reset` are optional overrides. The description
text ends up in the enemy's info text.

## Where the enemy appears

A registered enemy has no spawn table of its own. Register it first, then pass `EnemyType` into a zone's
pool:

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
