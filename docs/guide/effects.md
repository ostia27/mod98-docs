# Effects

Two kinds of random effects can be extended: injections on weapons and the cards of a chance room. Both
draw from a list the game fills by scanning its own assembly, so a mod registers its types:

```csharp
Api.RegisterStatInjection(typeof(SharpInjection));
Api.RegisterNegativeInjection(typeof(RustyInjection));
Api.RegisterChanceEffect(typeof(SpoiledCard), positive: false);
```

Register in `Load()`: injections are built when an injection appears and chance effects when a chance room
is built, and a registration after that only affects the next one.

## Injections

An injection has a stat effect plus a bonus effect. The stat part must derive from `StatInjectionEffect`, the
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

`valueA` and `valueB` are rolled once from the `minValueA`..`maxValueA` and `minValueB`..`maxValueB` ranges.
`EffectDescription` replaces `[VA]` and `[VB]` with them, percent values as `12.5%`. The effect appears under
`EffectTitle` next to the bonus part, so keep it short.

The base type decides the pool, not the name: a `StatInjectionEffect` is never picked as a bonus and a
`PositiveInjectionEffect` never as a stat effect. Overlapping `Register*Injection` calls are rejected with
`false` and a log line naming the type.

## Chance effects

The chance room offers a positive and a negative card. A mod effect derives from `ChanceEffect_Positive` or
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

`OnObtained` runs once, when the card is revealed and lost. The text is appended to the card text, so start
it with a space and end it with a full stop.

`RegisterChanceEffect` writes into the private list of `ChanceEffectManager`, which the game fills at
startup. The call returns `false` and logs the type and the reason when the type is null, derives from the
wrong base class, is abstract, is already registered, or when the list cannot be read.
