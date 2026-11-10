# Weapons

`ModWeapon` is a `Weapon` that gets its item id and icon from Mod98. A subclass supplies the statistics,
the title, the attack and a 36x36 texture; `ItemID` and `SpriteIndex` are sealed and read the values
assigned by `Api.RegisterWeapon<T>()`.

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

Register it during `Load()`:

```csharp
if (!Api.RegisterWeapon<TestWeapon>())
    Log.LogError("TestWeapon was not registered");
```

Registration creates one instance to read `Texture`, `LoreTitle` and `Lore`, so the constructor has to be
public and parameterless. Keep it free of side effects; the temporary instance is discarded.

## Defaults

`ModWeapon` keeps the members the game requires and gives them values a mod can override where that makes
sense.

| Member | Default |
| --- | --- |
| `ItemID` | Item id assigned by `ModItemRegistry`; sealed |
| `SpriteIndex` | Weapon icon slot assigned by the atlas; sealed |
| `BaseDescription` | `""` |
| `Rarity` | `1f` |
| `Obtained()` | `true` |
| `EvolutionRequirements` | empty array |
| `EvolvedTitle` | `Title + "+"` |
| `EvolvedDescription` | `BaseDescription` |
| `LoreTitle` | `Title` |
| `Lore` | `""`, no Library entry |
| `LevelUpDescription` | `""`, base implementation |
| `AdditionalNotes` | `""`, base implementation |
| `Texture` | `<namespace with slashes>/<class name>.png` |

`Title` and `UseWeapon` stay abstract, so the mod supplies both.

## Texture

`Texture` is a path relative to the mod DLL. A path without an extension gets `.png` appended, so
`assets/weapon` reads `assets/weapon.png`. The image must be exactly 36x36.

The file is decoded during registration with `Api.LoadPixels`, which needs no `GraphicsDevice`, and the
36x36 cell is appended to `Spr_UI_WeaponIcons`. A missing file, an unreadable file or a different size
returns `false` and writes the reason to the log; the weapon is not registered then.

The icon is repeated down the atlas rows by the atlas builder, so the evolved weapon animation uses the
same image without extra work.

## Sounds

`PlayCustomSound` takes a path relative to the DLL, a volume, a pitch and a pan:

```csharp
PlayCustomSound("assets/fire", 0.8f, -0.1f);
PlayCustomSound("assets/hit.wav", 1f, 0f, 0.3f);
```

A path without an extension gets `.wav` appended. Volume is clamped to 0..1, pitch and pan to -1..1. The
first call reads the file, registers a custom `SoundID` and caches it per assembly and path; later calls
reuse the id. A missing or unreadable file is logged once and ignored, so the weapon still fires.

`PlaySound` is the original name for the same method and forwards to `PlayCustomSound`.

To play a sound outside a `ModWeapon`, register it once and keep the id:

```csharp
using DesktopSurvivors.Core;

SoundID fire = Api.RegisterSound("assets/fire");   // .wav appended, (SoundID)(-1) on failure
SoundPlayer.PlaySound(fire, 0.8f);
```

Do not call `Api.RegisterSound(path)` from `Update` or `UseWeapon` without caching the result: each call
reserves a new id. See [Assets](./assets).

## Lore

`Lore` is the text of the weapon's Library entry. A non-empty value adds an unlocked entry keyed by the
weapon type; `LoreTitle` is its heading and defaults to `Title`. The entry is re-added whenever the game
rebuilds the Library, so no menu code is involved. An empty `Lore` means no Library entry, and
`LoreTitle` alone changes nothing.

`Lore` is separate from `BaseDescription`: the description appears on item cards and in the Discovery
list, the lore text appears in the Library.

## Level-up text

`LevelUpDescription` replaces the text on the level-up card. The default returns an empty string, which
is also what an unmodified `Weapon` returns.

`AdditionalNotes` is appended to the detailed weapon description, below `BaseDescription` and above the
stat block. Leave it empty to keep the default layout.

## Firing

`UseWeapon` runs once per shot. Create the projectile there with `GetOrCreateProjectile<T>()`, which
reuses pooled objects, and set `owner`:

```csharp
TestProjectile projectile = GetOrCreateProjectile<TestProjectile>();
projectile.owner = this;
projectile.SetDirection(new Microsoft.Xna.Framework.Vector2(1f, 0f), rotate: true);
```

See [Projectiles](./projectiles) for the projectile base class and its animation.

## Registration order

Weapon icons are collected until the game loads the weapon atlas, which happens on first use. Register
weapons in `Load()`; a later call returns `false` with `the atlas was already built`. See
[When to call](./lifecycle).
