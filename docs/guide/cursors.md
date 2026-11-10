# Cursors

A cursor sets the starting stats and weapon of a run. `CursorDefinition` takes the icon from a 32x32
texture or from a pixel array.

```csharp
using DesktopSurvivors.Behaviors.Player;
using DesktopSurvivors98.Shared.Items;
using Mod98;

var cursor = new CursorDefinition
{
    Title = "Test Cursor",
    BonusDescription = "Starts with a CD launcher.",
    StartingWeapon = ItemIDs.CDLauncher,
    Stats = new PlayerStats { maxHealth = 100f, reach = 30f },
    Texture = "assets/cursor",
};

if (!Api.RegisterCursor(cursor))
    Log.LogError("cursor rejected");
```

`Texture` is a path relative to the mod DLL, with `.png` appended when the path has no extension. The image
must be exactly 32x32. It is decoded during registration with `Api.LoadPixels`, which needs no
`GraphicsDevice`, and pushed into `Spr_UI_CursorIcons`. The `.cur` file the game writes is built from the
same pixels.

`Pixels` remains available for generated icons. It holds exactly 32x32 `Color` values. Set either `Pixels`
or `Texture`, not both: a definition with both is rejected.

`Stats` is required. `StartingWeapon` defaults to `ItemIDs.CDLauncher` and also accepts the item id of a
weapon registered with `Api.RegisterWeapon`:

```csharp
if (Api.TryGetWeaponItemId("TestWeapon", out ItemIDs weaponId))
    cursor.StartingWeapon = weaponId;
```

The weapon must be registered before `RegisterCursor` runs. A value that is neither vanilla nor a
registered custom weapon is rejected. `OriginX` and `OriginY` set the hotspot and default to 10 and 6.

`RegisterCursor` assigns a `CursorManager.CursorType` value from 100 up, adds the cursor to the run setup
menu and reports it as available and owned. Call it during `Load()`, before the cursor atlas is built. A
helper in another DLL calls `Api.RegisterCursor(Assembly owner, CursorDefinition cursor)` so the texture
resolves next to that DLL.

## Validation

`RegisterCursor` returns `false` and logs one of these reasons:

- Three mod cursors are already registered (`at most 3 mod cursors are supported`); packs and C# plugins
  share the limit.
- This `CursorDefinition` was already registered, or its `CursorType` is no longer -1.
- `Title` is empty.
- `Title` contains a character Windows rejects in a file name.
- `Title` is reserved by the game: a `CursorManager.CursorType` member name, `Default`, `Hand`, `SizeNWSE`
  or `SizeNESW`.
- Another registered cursor uses the same `Title`, compared without case.
- `Stats` is null.
- Both `Pixels` and `Texture` are set.
- `Pixels` is null and `Texture` is empty, `Pixels` does not hold 32x32 values, or the texture is not
  32x32.
- `StartingWeapon` is neither a vanilla `ItemIDs` value nor a registered custom weapon.
- The cursor atlas was already built (`register cursors during Load()`).

## Limits

The icon has one frame and one hotspot. Custom cursors get no golden cursor bonuses and no purchase price.
The custom type is not written to `ownedCursors`, so removing the mod leaves no cursor entry in `save.dat`.
`Mod98.Packs` builds pack cursors through the same call; a manifest `startingWeapon` may name a weapon type,
a numeric registered id or a `Title`. See [Packs](./packs#cursors).
