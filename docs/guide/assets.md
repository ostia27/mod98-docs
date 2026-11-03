# Assets

## Sprites and sounds

```csharp
Api.RegisterSprite("Spr_Common_Lazer", texture);   // replaces SpriteID.Spr_Common_Lazer
Api.RegisterSound("Acquire", sound);               // replaces SoundID.Acquire
```

The name is the `SpriteID` or `SoundID` member name; a misspelling is accepted and keeps the vanilla asset.
If two mods replace one asset, the last wins and the log names it.

## Icons

```csharp
int slot = Api.RegisterWeaponIcon(pixels, 36, 36);   // -1 on failure
public override int SpriteIndex => MyPlugin.WeaponIconSlot;
```

The passive cell is 32x32; `pixels` holds at least `width * height` colors. Only positive sizes are checked:
an image smaller than the cell occupies its top-left corner and leaves the rest unchanged, and a larger image
is clipped. Each row gets a copy, so evolved weapons do not render transparent. The atlas grows at runtime
without repacking, and no `Content` files change.

## Files

`Api.LoadTexture("assets/icon.png")` and `Api.LoadSound("assets/hit.wav")` resolve from the mod's DLL,
return `null` and log on failure. `LoadSound` reads RIFF/WAVE only, so `.ogg` fails. `LoadTexture` needs the
`GraphicsDevice`: call it from `GameReady`. `LoadSound` works in `Load()`.
