# Your first mod

A mod is one BepInEx plugin DLL. This page builds a minimal one that registers a weapon. It needs the game
with Mod98 installed; see [Install](./install).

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
using System;
using BepInEx;
using BepInEx.NET.Common;
using DesktopSurvivors.Behaviors.Weapons;
using DesktopSurvivors98.Shared.Items;
using Mod98;

[BepInPlugin("me.mymod", "My Mod", "1.0.0")]
[BepInDependency("mod98")]
public sealed class MyPlugin : BasePlugin
{
    internal static int ItemId;

    public override void Load()
    {
        ItemId = Api.ReserveItemId();
        if (ItemId < 0)
        {
            Log.LogError("no item id");
            return;
        }

        Api.RegisterWeapon<MyWeapon>();
        Api.Events.EnemyKilled += () => Log.LogInfo("kill");
    }
}

public sealed class MyWeapon : Weapon
{
    public MyWeapon() : base(new WeaponStats
    {
        BaseMaxLevel = 3,
        BaseDamage = 1f,
        Speed = 100f,
        Cooldown = 1f,
        HitboxDelay = 0f,
        CritMulti = 2f,
        Area = 1f,
        Amount = 1f,
        Pierce = 0,
        SecondaryProjectileDelay = 0f,
        Knockback = 0f,
        CritChance = 0f,
    })
    {
    }

    public override ItemIDs ItemID => (ItemIDs)MyPlugin.ItemId;
    public override string Title => "My Weapon";
    public override string BaseDescription => "My first weapon.";
    public override float Rarity => 1f;
    public override int SpriteIndex => 3;   // vanilla icon cell; replace with RegisterWeaponIcon's result
    public override EvolutionRequirement[] EvolutionRequirements => Array.Empty<EvolutionRequirement>();
    public override string EvolvedTitle => "My Weapon+";
    public override string EvolvedDescription => "Not implemented.";
    public override bool Obtained() => true;
    public override void UseWeapon() { }
}
```

A content type must be `public`, non-abstract, and have a public parameterless constructor: the game creates
items with `Activator.CreateInstance`. Registration checks the base class and the constructor and returns
`false` with a log line when either is wrong. `UseWeapon` is empty here, so the weapon registers and can be
acquired but does nothing yet; add its attack there.

## Build and install

From `MyMod/`:

```bash
dotnet build -c Release
```

The DLL lands in `MyMod/bin/Release/net6.0/MyMod.dll`. Copy only that file into `BepInEx/plugins/`, next to
`Mod98.dll`, and start the game. The log shows `Loading [My Mod 1.0.0]` and
`weapon registered: MyMod.MyWeapon`.

The `mod98-testmod` repository is a complete working example: a weapon with its own icon, a passive, a
reserved item id, zone music and event handlers.
