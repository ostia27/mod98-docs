# Projectiles

Subclass `ModProjectile` to create a projectile with a horizontal PNG sprite strip. Its texture loads and caches on the first spawn of that type, so nothing touches the disk during `Load()` and no registration call is needed.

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

`UpdateProjectile` is abstract. `direction` is a protected field populated by `SetDirection` or `LookAtTarget`.

## Texture and animation

`Texture` defaults to `<namespace with slashes>/<class name>.png` relative to the mod DLL (`.png` is appended if omitted). Lay frames out left to right in one horizontal row, keeping `FrameWidth * FrameCount` within the image width and `FrameHeight` equal to the image height.

| Member | Default | Meaning |
| --- | --- | --- |
| `FrameWidth` | `32` | Frame width in pixels |
| `FrameHeight` | `32` | Frame height in pixels |
| `FrameCount` | `1` | Frames in the strip |
| `FramesPerSecond` | `8` | Playback speed |

Frames are placed on an `AnimatedSprite` centered at `(FrameWidth / 2f, FrameHeight / 2f)` on `Projectile.ProjectileRenderLayer`. If the texture is missing/unreadable or any frame value is non-positive, Mod98 logs once per type and falls back to one 36x36 cursor cell (`Spr_Weapon_Cursor`).

`SetDirection(dir, rotate: true)` adds 90 degrees to the angle (for art drawn pointing up), and `LookAtTarget(target, rotate)` adds 120 degrees by default. Set `GameObject.Rotation` directly if your art points right, as in the example above.

## Spawning and pooling

Create projectiles from a weapon with `GetOrCreateProjectile<T>()` (requires a public parameterless constructor):

```csharp
TestProjectile projectile = GetOrCreateProjectile<TestProjectile>();
projectile.owner = this;
projectile.SetDirection(new Vector2(1f, 0f), rotate: true);
```

Override `Setup` (called on spawn from the pool), `Cleanup` (called when returned to the pool), and `OnImpact` (called on hit) for per-shot state. The base class handles bounds checks, hit tracking, and pooling.

## Limits

- Only single-row horizontal strips are supported (no per-frame offsets).
- The first spawn of each type reads its PNG synchronously from disk.
