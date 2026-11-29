# Effects

Mod98 lets you append custom types to weapon injections and chance-room cards during `Load()`:

```csharp
Api.RegisterStatInjection<SharpInjection>();
Api.RegisterNegativeInjection<RustyInjection>();
Api.RegisterChanceEffect<SpoiledCard>(positive: false);
```

## Weapon injections

Each injection has a stat effect (`StatInjectionEffect`) and a bonus effect (`PositiveInjectionEffect` or `NegativeInjectionEffect`). All three require a constructor taking `System.Random`:

```csharp
using System;
using DesktopSurvivors.Behaviors.Weapons;
using DesktopSurvivors98.Shared.Behaviors.Injections;

public sealed class SharpInjection : StatInjectionEffect
{
    public SharpInjection(Random random) : base(random) { }

    public override bool IsPercent => true;
    public override float minValueA => 0.05f;
    public override float maxValueA => 0.15f;
    public override float minValueB => 0f;
    public override float maxValueB => 0f;
    public override string EffectTitle => "SHARP";
    protected override string EffectDescription => "+[VA] damage";

    public override void OnAcquired(Weapon weapon) => weapon.WeaponStats.BaseDamageModifier += valueA;

    public override void OnRemoved() { }
}
```

The base constructor rolls `valueA` and `valueB` from `minValueA..maxValueA` and `minValueB..maxValueB`, rounded to two decimals (or whole numbers when `IsInt` is true). `EffectDescription` substitutes `[VA]` and `[VB]`, formatting percentages with `%` when `IsPercent` is true.

Register with `RegisterStatInjection`, `RegisterPositiveInjection`, or `RegisterNegativeInjection`. Each type can only be registered once and must match its slot's base class.

## Chance effects

Subclass `ChanceEffect_Positive` or `ChanceEffect_Negative` with a public parameterless constructor:

```csharp
using DesktopSurvivors.Managers;
using DesktopSurvivors98.Shared.Behaviors.Environment.Chance;

public sealed class SpoiledCard : ChanceEffect_Negative
{
    public override string GetDescription() => " lose 10% of your gold.";

    public override void OnObtained() =>
        GameManager.LoseCurrency(GameManager.GetCurrency() * 0.1f);
}
```

The UI prefixes your string with `"Win to"` or `"Lose to"`, so start `GetDescription()` with a leading space and end with a period. `OnObtained` runs when the flip resolves in that direction.
