# Passives

`ModPassive` is a `PassiveItem` that gets its item id and icon from Mod98. A subclass supplies a title, the
stat it changes and a 32x32 texture; the id and the icon slot are sealed and filled by
`Api.RegisterPassive<T>()`.

```csharp
using DesktopSurvivors.Managers;
using Mod98;

public sealed class TestPassive : ModPassive
{
    public override string Title => "Test Passive";

    public override string Description => $"Reach +{GetIncreaseAmount()}.";

    public override int BaseMaxLevel => 5;

    public override string Texture => "assets/passive";

    protected override float IncreaseAmount => 2f;

    protected override ref float GetTargetStat() => ref GameManager.GetPlayerStats().reach;
}
```

Register it during `Load()`:

```csharp
if (!Api.RegisterPassive<TestPassive>())
    Log.LogError("TestPassive was not registered");
```

Registration creates one instance to read `Texture` and `Title`, so the constructor has to be public and
parameterless. The type must be public and non-abstract.

## Required members

`Title` is the item name. Two passives with the same empty title share one Discovery entry; a second empty
one breaks the Discovery list at startup, and the registration logs a warning. Use a unique title.

`GetTargetStat` returns a `ref float` to the field the passive changes. It is called on every level-up and
on `RevertEffect`, so it has to return the same field each time:

```csharp
protected override ref float GetTargetStat() => ref GameManager.GetPlayerStats().power;
```

`PlayerStats` exposes the usual fields: `maxHealth`, `recovery`, `armor`, `power`, `cooldown`, `area`,
`amount`, `attackSpeed`, `luck`, `growth`, `fortune`, `reach`, `critChance`, `shield`, `screenSaver`,
`revives`, `danger`, `reflection`, `clockSpeed` and `recycling`.

## Defaults

| Member | Default |
| --- | --- |
| `ItemID` | Item id assigned by `ModItemRegistry`; sealed |
| `SpriteIndex` | Passive icon slot assigned by the atlas; sealed |
| `Description` | `""` |
| `BaseMaxLevel` | `1` |
| `Rarity` | `1f` |
| `Obtained()` | `true` |
| `IncreaseAmount` | `1f` |
| `IsPercentIncrease` | `false` |
| `Texture` | `<namespace with slashes>/<class name>.png` |

`Description` is shown on the level-up card and in the Library. Override it whenever the stat change is not
obvious: the game appends `Max Level` to it but does not derive the stat text.

`BaseMaxLevel` is the cap before Dusty Plant harvests. `GetMaxLevel()` reports `BaseMaxLevel` plus the
harvests, so the passive keeps the vanilla behaviour.

`Rarity` is the weight the level-up pool uses. `Obtained()` returning `true` puts the passive into the pool
and the Discovery list; override it to add an unlock condition.

## Increase

`IncreaseAmount` is added to the target stat on every level. With `IsPercentIncrease` false it is an
absolute value; with it true, the passive adds `GetTargetStat() * IncreaseAmount`:

```csharp
protected override float IncreaseAmount => 0.1f;

protected override bool IsPercentIncrease => true;   // +10% of the current value per level
```

`GetIncreaseAmount()` and `GetIsPercentIncrease()` expose the same values for the description text.

## Texture

`Texture` is a path relative to the mod DLL, with `.png` appended when the path has no extension. The
image must be exactly 32x32. It is decoded during registration with `Api.LoadPixels`, which needs no
`GraphicsDevice`, and appended to `Spr_UI_PassiveIcons`.

A missing file, an unreadable file or a different size returns `false` from `RegisterPassive` and writes
the reason to the log. The icon cells are collected until the game builds the passive atlas, so register
during `Load()`.

## Registration order

The item id is derived from the assembly and type name and is stable across sessions. Weapons, passives and
item drops share the id space, so a passive never takes the id of another mod item. See
[Content](./content).
