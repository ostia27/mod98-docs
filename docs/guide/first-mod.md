# Your first mod

A mod is one BepInEx plugin DLL. This page builds a minimal one that registers a weapon on `ModWeapon`.
It needs the game with Mod98 installed; see [Install](./install).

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

`GameDir` is the folder that holds `DS98.exe` and an installed Mod98 pack. Override it with
`-p:GameDir=...` or `DS98_GAME_DIR` when Steam installed the game elsewhere.

Every reference is `Private=false`: the game and Mod98 already provide those assemblies at run time, and a
copied `Mod98.dll` breaks type identity.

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

`ModWeapon` supplies the `ItemID` and `SpriteIndex` overrides, so the weapon does not call `ReserveItemId`,
`RegisterWeaponIcon` or hand-write an icon slot. Registration instantiates `TestWeapon` once to read
`Texture` and `Lore`, appends the 36x36 icon to the weapon atlas and assigns an item id derived from the
assembly and type name.

`Title` and `UseWeapon` are still required: the first is the item name, the second runs once per shot.
`Texture` is the path of a 36x36 PNG relative to the DLL, without the extension. A missing file or a
different size rejects the registration, and the log names the type and the file.

The type must be `public`, non-abstract and have a public parameterless constructor. An empty `UseWeapon`
registers a weapon that can be acquired and does nothing; add the attack there. That is also where the
sound call belongs: the first shot loads `assets/fire.wav` and registers it, later shots reuse the cached
sound id. A missing WAV file is logged once and does not stop the shot.

## Files

```
MyMod/
  MyMod.csproj
  MyPlugin.cs
  assets/
    weapon.png      36x36
    fire.wav
```

Asset paths resolve next to the DLL, so the `assets` folder has to be copied with the plugin. When several
mods ship assets, give each one its own folder name, for example `MyModAssets/weapon.png`.

## Build and install

From `MyMod/`:

```bash
dotnet build -c Release
```

The DLL lands in `MyMod/bin/Release/net6.0/MyMod.dll`. Copy that file and the `assets` folder into
`BepInEx/plugins/`, next to `Mod98.dll`, and start the game. The log shows `Loading [My Mod 1.0.0]` and
`weapon registered: MyMod.TestWeapon`.

The `mod98-testmod` repository is a working example built on the same base classes: a `ModWeapon`, a
`ModProjectile` and a cursor.

## Next

- [Weapons](./weapons): sounds, lore, level-up text and asset rules.
- [Projectiles](./projectiles): fire a projectile with an animated texture.
- [Content](./content): how item ids and icon slots are assigned.
