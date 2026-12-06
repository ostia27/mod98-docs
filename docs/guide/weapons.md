# Weapons

Subclass `ModWeapon` and register it with `Api.RegisterWeapon<T>()` during `Load()`. `ItemID` and `SpriteIndex` are sealed and filled by Mod98.

```csharp
using DesktopSurvivors.Behaviors.Weapons;
using Mod98;

public sealed class TestWeapon : ModWeapon
{
    public TestWeapon() : base(new WeaponStats
    {
        BaseMaxLevel = 5,
        BaseDamage = 2f,
        Speed = 450f,
        Cooldown = 1.2f,
        Area = 1f,
        Amount = 1f,
        Pierce = 1,
        Knockback = 20f,
        CritChance = 0.05f,
        CritMulti = 2f,
    })
    {
    }

    public override string Title => "Test Weapon";
    public override string BaseDescription => "Fires a homing shot.";
    public override string Texture => "assets/weapon";
    public override string LoreTitle => "Test Weapon";
    public override string Lore => "A weapon registered by the example mod.";
    public override string LevelUpDescription => "Damage increases.";
    public override string AdditionalNotes => "The shot follows the nearest enemy.";

    public override void UseWeapon()
    {
        PlayCustomSound("assets/fire", 0.8f);
    }
}
```

```csharp
if (!Api.RegisterWeapon<TestWeapon>())
    Log.LogError("TestWeapon was not registered");
```

Keep the constructor side-effect free: registration builds one temporary instance to read `Texture`, `LoreTitle`, and `Lore`, then discards it.

## Defaults

`Title` and `UseWeapon` are abstract. Everything else has a default:

| Member | Default |
| --- | --- |
| `ItemID` | Assigned by Mod98 (sealed) |
| `SpriteIndex` | Assigned by weapon atlas (sealed) |
| `BaseDescription` | `""` |
| `Rarity` | `1f` |
| `Obtained()` | `true` |
| `EvolutionRequirements` | Empty array |
| `EvolvedTitle` | `Title + "+"` |
| `EvolvedDescription` | `BaseDescription` |
| `LoreTitle` | `Title` |
| `Lore` | `""` (no Library entry) |
| `LevelUpDescription` | `""` (game default) |
| `AdditionalNotes` | `""` (game default) |
| `Texture` | `<namespace with slashes>/<class name>.png` |

## Texture

`Texture` is relative to your plugin DLL; `.png` is appended if omitted. The image must be **36x36**. Mod98 decodes it during `Load()` with `Api.LoadPixels` and appends it to every row of `Spr_UI_WeaponIcons` (so evolved weapon rows never draw blank). Missing, unreadable, or wrongly sized images reject registration and log the reason.

## Sounds

Call `PlayCustomSound` inside `UseWeapon`:

```csharp
PlayCustomSound("assets/fire", 0.8f, -0.1f);
PlayCustomSound("assets/hit.wav", 1f, 0f, 0.3f);
```

Paths are relative to the DLL (`.wav` appended if omitted). Volume clamps to `0..1`; pitch and pan clamp to `-1..1`. The first call loads the WAV, registers a custom `SoundID`, and caches it per assembly and path. Missing files log once without stopping the weapon from firing. `PlaySound` is an alias for `PlayCustomSound`.

Outside a `ModWeapon`, call `Api.RegisterSound("assets/fire")` once and cache the returned `SoundID` (calling it per shot leaks a new id every frame):

```csharp
using DesktopSurvivors.Core;

SoundID fire = Api.RegisterSound("assets/fire");
SoundPlayer.PlaySound(fire, 0.8f);
```

## Lore and descriptions

- **`Lore` / `LoreTitle`:** any non-empty `Lore` adds an unlocked Library entry keyed by the weapon type (re-applied whenever `LibraryItemManager.Initialize` runs). Leaving `Lore` empty skips the Library.
- **`BaseDescription`:** shown on item cards and in Discovery.
- **`LevelUpDescription`:** replaces the level-up card text when non-empty.
- **`AdditionalNotes`:** appended below `BaseDescription` and above the stat block when non-empty.

## Evolutions / corruption recipes

Declare evolution requirements directly on a `ModWeapon` with `Api.RequirePassive<T>()` or `Api.RequireWeapon<T>()`:

```csharp
public override EvolutionRequirement[] EvolutionRequirements => new[]
{
    Api.RequirePassive<TestPassive>(),
};
```

Or attach an evolution recipe externally (for a custom or vanilla weapon) during `Load()`:

```csharp
Api.RegisterEvolution<TestWeapon, TestPassive>();
```

Mod98 automatically registers the corruption pairing icons in `LevelUpMenu` and validates the requirement in `Weapon.EvolveRequirementMet()`.

## Firing projectiles

Spawn pooled projectiles inside `UseWeapon` with `GetOrCreateProjectile<T>()` and set `owner`:

```csharp
TestProjectile projectile = GetOrCreateProjectile<TestProjectile>();
projectile.owner = this;
projectile.SetDirection(new Microsoft.Xna.Framework.Vector2(1f, 0f), rotate: true);
```

See [Projectiles](./projectiles).
