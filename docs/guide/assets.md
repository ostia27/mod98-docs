# Assets

## Overriding vanilla sprites and sounds

```csharp
Api.RegisterSprite("Spr_Common_Lazer", texture);
Api.RegisterSound(SoundID.Acquire, sound);
```

String overloads check the name against `SpriteID` or `SoundID`, store it canonically, and return `false` on unknown names or null assets. Typed overloads accept the enum directly. If two mods override the same asset, the last registration wins and Mod98 logs a warning.

## Registering custom WAV sounds

```csharp
using DesktopSurvivors.Core;

SoundID fire = Api.RegisterSound("assets/fire");
SoundPlayer.PlaySound(fire, 0.8f);
```

`Api.RegisterSound(relativePath)` loads a WAV file next to your DLL (`.wav` appended if omitted), reserves a custom `SoundID` starting at `10000`, and returns it (or `(SoundID)(-1)` on failure). Cache the returned `SoundID` rather than calling `RegisterSound` on every shot.

Use `Api.LoadSound(relativePath)` if you only want the `SoundEffect`, or `Api.ReserveSoundId()` + `Api.RegisterSound(SoundID, SoundEffect)` to register an already-loaded effect. `ModWeapon.PlayCustomSound` wraps this and caches ids per assembly and path.

## Loading files

- **`Api.LoadSound("assets/hit.wav")`:** RIFF/WAVE only (`.ogg` is not supported here; use `RegisterZoneMusic` for OGG). Works in `Load()`.
- **`Api.LoadPixels("assets/icon.png", out int w, out int h)`:** decodes PNG/JPEG/BMP/TGA/GIF/HDR/PSD to RGBA `Color[]` without a `GraphicsDevice`. Works in `Load()`.
- **`Api.LoadTexture("assets/icon.png")` and `Api.CreateTexture(pixels, w, h)`:** require `GraphicsDevice`, so call them inside `Api.WhenGameReady` or `GameReady`.

Every path helper has an `(Assembly owner, string relativePath)` overload for code located in a separate helper DLL.

## Manual icons (raw subclasses)

`ModWeapon`, `ModPassive`, and `ModItemDrop` register icons automatically from `Texture`. For types that inherit directly from `Weapon` or `PassiveItem`:

```csharp
int slot = Api.RegisterWeaponIcon(pixels);   // 36x36; RegisterPassiveIcon expects 32x32
public override int SpriteIndex => MyPlugin.WeaponIconSlot;
```

The `(pixels, width, height)` overloads enforce exact cell dimensions and return `-1` on mismatch or if the atlas has already been built.
