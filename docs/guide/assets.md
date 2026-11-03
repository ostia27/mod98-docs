# Assets

## Sprites and sounds

```csharp
Api.RegisterSprite("Spr_Common_Lazer", texture);   // replaces SpriteID.Spr_Common_Lazer
Api.RegisterSound("Acquire", sound);               // replaces SoundID.Acquire
```

The name is the `SpriteID` / `SoundID` member name. If two mods replace the same asset, the last one wins and
the log says so.

## Icons

```csharp
int slot = Api.RegisterWeaponIcon(pixels, 36, 36);   // -1 on failure
public override int SpriteIndex => MyPlugin.WeaponIconSlot;
```

`pixels` is a `Color[]` of `width * height`. The icon is copied into every animation row, so evolved weapons
do not render transparent. Passive icons are 32x32.

The game's atlas is extended at runtime: no repacking, no `Content` changes.

## Files

`Api.LoadTexture("assets/icon.png")` and `Api.LoadSound("assets/hit.ogg")` resolve the path relative to the
calling mod's DLL. Both return `null` and log on failure. Call them from `GameReady`.
