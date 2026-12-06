# Passives

Subclass `ModPassive` and register it with `Api.RegisterPassive<T>()` during `Load()`. `ItemID` and `SpriteIndex` are sealed and filled by Mod98.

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

```csharp
if (!Api.RegisterPassive<TestPassive>())
    Log.LogError("TestPassive was not registered");
```

The class must be `public`, non-abstract, and have a public parameterless constructor.

## Required and optional members

- **`Title` (required):** must be unique and non-empty. Discovery keys entries by title, so two passives with an empty title break the Discovery list at startup (registration logs a warning if `Title` is empty).
- **`GetTargetStat()` (optional):** returns a `ref float` to a `PlayerStats` field modified on level-up and `RevertEffect` (see [Vanilla IDs](../api/vanilla-ids#playerstats-fields-playerstats)). If you omit it, `ModPassive` points it at an internal dummy field so you can build behavior-only passives cleanly.
- **`OnLevelUp(int newLevel)` / `OnReverted()` (optional):** virtual hooks called each time the passive levels up and when `RevertEffect()` runs:

```csharp
public sealed class VampirePassive : ModPassive
{
    public override string Title => "Leech";
    public override string Description => "Heal 1 HP per level on every 5th kill.";
    public override int BaseMaxLevel => 3;
    public override string Texture => "assets/leech";

    protected override void OnLevelUp(int newLevel) => LogLevel = newLevel;
    protected override void OnReverted() => LogLevel = 0;
}
```

## Defaults

| Member | Default |
| --- | --- |
| `ItemID` | Assigned by Mod98 (sealed) |
| `SpriteIndex` | Assigned by passive atlas (sealed) |
| `Description` | `""` |
| `BaseMaxLevel` | `1` |
| `Rarity` | `1f` |
| `Obtained()` | `true` |
| `IncreaseAmount` | `1f` |
| `IsPercentIncrease` | `false` |
| `Texture` | `<namespace with slashes>/<class name>.png` |

`GetMaxLevel()` adds Dusty Plant harvests to `BaseMaxLevel`. Override `Description` to explain the stat change; the game appends `Max Level` automatically.

## Flat vs percentage increase

When `IsPercentIncrease` is `false`, `IncreaseAmount` is added directly each level. When `true`, the passive adds `GetTargetStat() * IncreaseAmount`:

```csharp
protected override float IncreaseAmount => 0.1f;
protected override bool IsPercentIncrease => true;
```

## Texture

`Texture` is relative to the mod DLL (`.png` appended if omitted) and must be **32x32**. Mod98 decodes it in `Load()` with `Api.LoadPixels` and appends it to `Spr_UI_PassiveIcons`. Missing, unreadable, or wrongly sized images reject registration and log the reason.
