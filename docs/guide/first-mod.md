# Your first mod

Target `net6.0`; reference these assemblies with `Private=false`:

| Reference | Where from |
| --- | --- |
| `Mod98.dll` | `BepInEx/plugins/` |
| `DesktopSurvivors98.Shared.dll` | game folder |
| `MonoGame.Framework.dll` | game folder |
| `BepInEx.Core.dll`, `BepInEx.NET.Common.dll`, `0Harmony.dll` | `BepInEx/core/` |

```csharp
using BepInEx;
using BepInEx.NET.Common;
using Mod98;

[BepInPlugin("me.mymod", "My Mod", "1.0.0")]
[BepInDependency("mod98")]
public sealed class MyPlugin : BasePlugin
{
    public override void Load()
    {
        Api.RegisterWeapon(typeof(MyWeapon));
        Api.Events.EnemyKilled += () => Log.LogInfo("kill");
    }
}
```

A content type must be `public`, non-abstract, and have a public parameterless constructor: the game
creates items with `Activator.CreateInstance`. Registration checks only the base class. A type the game cannot
construct is accepted and then never appears; that failure is silent, not logged.

Build, then copy the DLL into `BepInEx/plugins/`. The log shows `Loading [My Mod 1.0.0]`.

The `mod98-testmod` repository is a complete working example: a weapon, an icon, a passive, a reserved item
id, and event handlers.
