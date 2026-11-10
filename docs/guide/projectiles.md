# Projectiles

`ModProjectile` is a `Projectile` with a mod texture and a horizontal sprite strip. The texture is loaded
and cached on the first spawn of each concrete type, so `Load()` does not touch the disk and the projectile
needs no icon registration.

```csharp
using System;
using System.Collections.Generic;
using DesktopSurvivors.Behaviors.Enemies;
using DesktopSurvivors.Core;
using DesktopSurvivors.Managers;
using Microsoft.Xna.Framework;
using Mod98;

public sealed class TestProjectile : ModProjectile
{
    public override string Texture => "assets/projectile";

    protected override int FrameWidth => 32;

    protected override int FrameHeight => 32;

    protected override int FrameCount => 4;

    protected override int FramesPerSecond => 12;

    protected override void UpdateProjectile()
    {
        List<Enemy> closest = EnemyManager.Instance.GetClosestEnemies(GameObject.Position, 1);
        if (closest is { Count: > 0 } && closest[0] is not null)
        {
            Vector2 desired = closest[0].GameObject.Position - GameObject.Position;
            if (desired.LengthSquared() > 0.01f)
            {
                desired.Normalize();
                direction = Vector2.Lerp(direction, desired, 0.12f);
                if (direction.LengthSquared() > 0.01f)
                {
                    direction.Normalize();
                    GameObject.Rotation = MathF.Atan2(direction.Y, direction.X);
                }
            }
        }

        GameObject.Position += direction * owner.WeaponStats.GetSpeed() * TimeManager.ScaledDeltaTime;
    }
}
```

`UpdateProjectile` is abstract in `Projectile`; `direction` is a protected field the weapon sets through
`SetDirection` or `LookAtTarget`.

## Texture

`Texture` is a path relative to the mod DLL, with `.png` appended when the path has no extension. The
default is `<namespace with slashes>/<class name>.png`, so a class `MyMod.TestProjectile` reads
`MyMod/TestProjectile.png` unless it overrides `Texture`.

The image is a strip of equal frames, laid out left to right. A 128x32 file with `FrameWidth = 32` and
`FrameCount = 4` holds four frames; the last frame ends at x = 128. Mod98 does not inspect the image size,
so keep `FrameWidth * FrameCount` within the image width and `FrameHeight` at its height.

The file is read on the first spawn. A missing or unreadable file writes an error and the projectile uses
the 36x36 cursor sprite instead of failing; an error is cached, so the log is written once per type.

## Frames and animation

| Member | Default | Meaning |
| --- | --- | --- |
| `FrameWidth` | 32 | Width of one frame |
| `FrameHeight` | 32 | Height of one frame |
| `FrameCount` | 1 | Frames in the strip |
| `FramesPerSecond` | 8 | Animation speed |

The frames are added to an `AnimatedSprite` in order, with the origin at the centre of a frame and
`Projectile.ProjectileRenderLayer` as the render layer. A non-positive frame width, height or count logs
an error and falls back to the cursor sprite, as does a texture that cannot be loaded.

The texture itself does not rotate the sprite. `SetDirection(direction, rotate: true)` adds 90 degrees to
the flight angle, which suits an image drawn pointing up; `LookAtTarget(target, rotate)` adds 120 degrees
by default. Set `GameObject.Rotation` directly when the image points another way, as the example above
does.

## Spawning

A projectile has no item id and is not registered. The weapon creates it through the game's pool:

```csharp
TestProjectile projectile = GetOrCreateProjectile<TestProjectile>();
projectile.owner = this;
projectile.SetDirection(new Vector2(1f, 0f), rotate: true);
```

`GetOrCreateProjectile<T>()` requires a public parameterless constructor. It sets the object's scale from
the weapon area, places it at the weapon position, assigns `owner` and calls `Setup()`. A pooled instance
keeps its `Texture` sprite; the texture cache is static per type.

## Optional hooks

`Setup` runs after the object is taken from the pool, `Cleanup` runs when the projectile is returned, and
`OnImpact` runs for a collision. Override them for per-shot state such as a hit counter or an explosion.
The base class already handles bounds checks, hit tracking and returning the object to the pool.

## Limits

- The texture strip is horizontal; there is no per-frame offset or separate frame list.
- The fallback sprite uses one 36x36 cursor cell, not the projectile image.
- The first spawn of a type reads the file synchronously.
