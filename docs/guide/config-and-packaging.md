# Config, devtools, and packaging

## Mod configuration (`BepInEx/config/`)

Every `BasePlugin` already includes a BepInEx `Config` file stored at `BepInEx/config/<plugin.guid>.cfg`. Bind settings inside `Load()`:

```csharp
using BepInEx;
using BepInEx.Configuration;
using BepInEx.NET.Common;

[BepInPlugin("me.mymod", "My Mod", "1.0.0")]
[BepInDependency("mod98")]
public sealed class MyPlugin : BasePlugin
{
    public static ConfigEntry<float> DamageMultiplier { get; private set; } = null!;
    public static ConfigEntry<bool> EnableCustomDrops { get; private set; } = null!;

    public override void Load()
    {
        DamageMultiplier = Config.Bind("Balance", "DamageMultiplier", 1.0f, "Multiplier applied to custom weapon damage.");
        EnableCustomDrops = Config.Bind("Drops", "EnableCustomDrops", true, "Allow custom drops to spawn from enemies.");
    }
}
```

Use `Config.Bind` for user-editable settings and `Api.DataDirectory` (`%APPDATA%\Desktop Survivors 98\Modding`) for structured save data or caches.

## Testing with `mod98-devtools`

The companion `mod98-devtools` plugin adds six in-run hotkeys without blocking game input:

| Key | Action |
| --- | --- |
| `F1` | `+100` currency |
| `F2` | Heal `100` HP |
| `F3` | Level up first acquired weapon |
| `F4` | Kill all enemies (no loot) |
| `F5` | Log HP, currency, weapons, and levels |
| `F6` | Toggle `GameDebug.GodMode` |

Build `mod98-devtools` in Release and copy `Mod98.DevTools.dll` into `BepInEx/plugins/`. Every press logs before/after values to `BepInEx/LogOutput.log`.

## Packaging a mod for release

Keep `<Private>false</Private>` on every reference in your `.csproj` so you never ship copies of `Mod98.dll`, `0Harmony.dll`, or game assemblies.

Put your assets in a mod-specific subfolder rather than a generic `assets/` folder so two mods never overwrite each other in `BepInEx/plugins/`:

```text
MyMod-1.0.0.zip
  BepInEx/
    plugins/
      MyMod.dll
      MyModAssets/
        weapon.png
        fire.wav
```

### Thunderstore package layout

For Thunderstore uploads, place `manifest.json`, `icon.png` (256x256 PNG), and `README.md` at the zip root alongside `plugins/`:

```text
MyMod-1.0.0.zip
  manifest.json
  icon.png
  README.md
  plugins/
    MyMod.dll
    MyModAssets/
      weapon.png
      fire.wav
```

Minimal `manifest.json`:

```json
{
  "name": "MyMod",
  "version_number": "1.0.0",
  "website_url": "https://github.com/you/my-mod",
  "description": "Short summary of what the mod adds.",
  "dependencies": []
}
```
