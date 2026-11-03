# Effects

Mod98 extends two effect pools: injections on weapons and the cards of a chance room. The game fills each
pool by scanning its own assembly, and a mod appends its types to the same lists:

```csharp
Api.RegisterStatInjection(typeof(SharpInjection));
Api.RegisterNegativeInjection(typeof(RustyInjection));
Api.RegisterChanceEffect(typeof(SpoiledCard), positive: false);
```

Register during `Load()`. The lists are read when the game builds an injection or a chance card, so a type
registered after that appears only in the next one.

## Injections

An injection carries a stat effect and a bonus effect. The stat part derives from `StatInjectionEffect`, the
bonus part from `PositiveInjectionEffect` or `NegativeInjectionEffect`. All three take one `Random` in the
constructor, which the game passes to `Activator.CreateInstance`:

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

`valueA` and `valueB` are rolled once in the constructor from the `minValueA`..`maxValueA` and
`minValueB`..`maxValueB` ranges, rounded to two decimals (whole numbers when `IsInt` is true).
`EffectDescription` replaces `[VA]` and `[VB]` with them: with `IsPercent` a value is multiplied by 100 and
printed with one decimal and a `%` sign (`0.125` reads `12.5%`), otherwise with one decimal, trailing zeros
dropped. `EffectTitle` is abstract, so every subclass supplies one.

Each registration checks the base class: `RegisterStatInjection` accepts only a `StatInjectionEffect`, the
other two only their own base type. A type cannot sit in two slots, and a repeat call returns `false` with a
log line naming the type.

## Chance effects

The chance room deals a positive and a negative card. A mod effect derives from `ChanceEffect_Positive` or
`ChanceEffect_Negative`, needs a public parameterless constructor and describes itself:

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

The game creates one effect of each kind when the card is built, and calls `OnObtained` on the one the flip
matched: positive when it is won, negative when it is lost. The option text is `"Win to"` or `"Lose to"`
followed by `GetDescription()`, so start the text with a space and end it with a full stop.

`RegisterChanceEffect` appends the type to the private `positiveEffectTypes` or `negativeEffectTypes` list of
`ChanceEffectManager`, which the game fills in its static constructor. The call returns `false` and logs the
reason when the type is null, derives from the wrong base class, is abstract, or is already registered. If
the game has no such field, Mod98 logs that once and every call returns `false`.
