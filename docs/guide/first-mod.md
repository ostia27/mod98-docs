# Your first mod

A mod is a single BepInEx plugin DLL targeting `net6.0`. Install Mod98 first (see [Install](./install)).

## Project file

Create `MyMod/MyMod.csproj`:

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net6.0</TargetFramework>
    <LangVersion>latest</LangVersion>
    <Nullable>disable</Nullable>
    <AssemblyName>MyMod</AssemblyName>
    <RootNamespace>MyMod</RootNamespace>

    <GameDir Condition="'$(GameDir)' == ''">$(DS98_GAME_DIR)</GameDir>
    <GameDir Condition="'$(GameDir)' == ''">C:\Program Files (x86)\Steam\steamapps\common\Desktop Survivors 98</GameDir>
    <BepInExDir>$(GameDir)\BepInEx</BepInExDir>
  </PropertyGroup>

  <ItemGroup>
    <Reference Include="BepInEx.Core">
      <HintPath>$(BepInExDir)\core\BepInEx.Core.dll</HintPath>
      <Private>false</Private>
    </Reference>
    <Reference Include="BepInEx.NET.Common">
      <HintPath>$(BepInExDir)\core\BepInEx.NET.Common.dll</HintPath>
      <Private>false</Private>
    </Reference>
    <Reference Include="0Harmony">
      <HintPath>$(BepInExDir)\core\0Harmony.dll</HintPath>
      <Private>false</Private>
    </Reference>
    <Reference Include="DesktopSurvivors98.Shared">
      <HintPath>$(GameDir)\DesktopSurvivors98.Shared.dll</HintPath>
      <Private>false</Private>
    </Reference>
    <Reference Include="MonoGame.Framework">
      <HintPath>$(GameDir)\MonoGame.Framework.dll</HintPath>
      <Private>false</Private>
    </Reference>
    <Reference Include="Mod98">
      <HintPath>$(BepInExDir)\plugins\Mod98.dll</HintPath>
      <Private>false</Private>
    </Reference>
  </ItemGroup>

</Project>
```

Override `GameDir` with `-p:GameDir=...` or the `DS98_GAME_DIR` environment variable if Steam installed the game elsewhere. Keep `<Private>false</Private>` on every reference so your build never copies `Mod98.dll` or game DLLs into `BepInEx/plugins/`.

## Plugin and weapon

Put this in `MyMod/MyPlugin.cs`:

```csharp
using BepInEx;
using BepInEx.NET.Common;
using DesktopSurvivors.Behaviors.Weapons;
using Mod98;

[BepInPlugin("me.mymod", "My Mod", "1.0.0")]
[BepInDependency("mod98")]
public sealed class MyPlugin : BasePlugin
{
    public override void Load()
    {
        if (!Api.RegisterWeapon<TestWeapon>())
            Log.LogError("TestWeapon was not registered");
    }
}

public sealed class TestWeapon : ModWeapon
{
    public TestWeapon() : base(new WeaponStats
    {
        BaseMaxLevel = 3,
        BaseDamage = 1f,
        Speed = 400f,
        Cooldown = 1f,
        Area = 1f,
        Amount = 1f,
        CritMulti = 2f,
    })
    {
    }

    public override string Title => "Test Weapon";

    public override string Texture => "assets/weapon";

    public override void UseWeapon()
    {
        PlayCustomSound("assets/fire", 0.8f);
    }
}
```

`ModWeapon` seals `ItemID` and `SpriteIndex`. During `RegisterWeapon<TestWeapon>()`, Mod98 constructs one temporary instance to read `Texture` and `Lore`, appends the 36x36 PNG to the weapon atlas, and assigns a deterministic item id from the assembly and full type name.

Every registered weapon type must be `public`, non-abstract, and have a public parameterless constructor. `Title` names the item, `Texture` points to a 36x36 PNG relative to the DLL (`.png` is appended if omitted), and `UseWeapon` runs on each shot. `PlayCustomSound` loads `assets/fire.wav` on the first shot and caches its `SoundID`; a missing WAV logs once without stopping the weapon from firing.

## Folder layout

```
MyMod/
  MyMod.csproj
  MyPlugin.cs
  assets/
    weapon.png      36x36
    fire.wav
```

Asset paths resolve relative to your plugin DLL. Give your asset folder a mod-specific name (for example `MyModAssets/weapon.png`) so it does not collide with other mods in `BepInEx/plugins/`.

## Build and run

From `MyMod/`:

```bash
dotnet build -c Release
```

Copy `MyMod/bin/Release/net6.0/MyMod.dll` and your asset folder into `BepInEx/plugins/` next to `Mod98.dll`, then start the game. Check `BepInEx/LogOutput.log` for `Loading [My Mod 1.0.0]` and `weapon registered: MyMod.TestWeapon`.

For a complete working project covering weapons, projectiles, passives, drops, enemies, and cursors, see the `mod98-testmod` repository.

## Next

- [Weapons](./weapons): sounds, lore, level-up text, and defaults.
- [Projectiles](./projectiles): animated projectile strips and pooling.
- [Content](./content): item ids, atlas timing, and save cleanup.
