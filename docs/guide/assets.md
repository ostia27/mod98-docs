# Assets

## Sprites and sounds

```csharp
bool ok = Api.RegisterSprite("Spr_Common_Lazer", texture);   // replaces SpriteID.Spr_Common_Lazer
Api.RegisterSound(SoundID.Acquire, sound);                  // typed overload
```

The string name must be a `SpriteID` or `SoundID` member name. The call resolves it through the enum, stores
the canonical `id.ToString()`, and returns `false` with a log line for an empty or unknown name, a null asset,
or an internal error. The typed overloads take the enum member and return `false` for a null asset, an
undefined enum value, or an internal error. If two mods replace one asset, the last wins and the log names it.

## Sounds from files

```csharp
using DesktopSurvivors.Core;

SoundID fire = Api.RegisterSound("assets/fire");   // .wav appended, (SoundID)(-1) on failure
SoundPlayer.PlaySound(fire, 0.8f);
```

`Api.RegisterSound(path)` loads a WAV file next to the calling mod's DLL, reserves a custom `SoundID` from
10000 and returns it. The id is what `SoundPlayer.PlaySound` takes. Keep the returned id; each call to
`RegisterSound(path)` reserves a new one. A missing file or a failed registration returns `(SoundID)(-1)`
and logs the reason.

`Api.RegisterSound(string assetName, SoundEffect sound)` and `Api.RegisterSound(SoundID id, SoundEffect
sound)` are the older overloads for replacing or adding a sound by id; they stay compatible and return
`bool`. `ModWeapon.PlayCustomSound` uses the path overload internally and caches the id per assembly and
path.

`Api.LoadSound` returns a `SoundEffect` without registering it, for code that passes the effect to another
API.

## Icons

A `ModWeapon`, `ModPassive` or `ModItemDrop` registers its icon from `Texture`; no manual call is needed.
For a type derived directly from `Weapon` or `PassiveItem`, register the cell yourself:

```csharp
int slot = Api.RegisterWeaponIcon(pixels);   // 36x36, -1 on failure
public override int SpriteIndex => MyPlugin.WeaponIconSlot;
```

The passive cell is 32x32. The one-argument overloads use the cell size; the `(pixels, width, height)` forms
accept an explicit size but reject anything else. `pixels` holds at least `width * height` colors. Each row
gets a copy, so evolved weapons do not render transparent. The atlas grows at runtime without repacking, and
no `Content` files change.

## Files

`Api.LoadTexture("assets/icon.png")` and `Api.LoadSound("assets/hit.wav")` resolve from the mod's DLL,
return `null` and log on failure. `LoadSound` reads RIFF/WAVE only, so `.ogg` fails. `LoadTexture` needs the
`GraphicsDevice`: call it from `GameReady` or through `Api.WhenGameReady`. `LoadSound` works in `Load()`.

Content textures are not loaded through `LoadTexture`: Mod98 reads the paths in `Texture` during
registration, and a projectile reads its strip on the first spawn. Registration uses `Api.LoadPixels`,
which needs no `GraphicsDevice`, so it works in `Load()`; the projectile path uses `Api.LoadTexture` when
the game already has the device.
