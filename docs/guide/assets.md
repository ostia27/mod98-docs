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

## Icons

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
