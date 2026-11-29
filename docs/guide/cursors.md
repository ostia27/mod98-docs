# Cursors

Register a `CursorDefinition` with `Api.RegisterCursor` during `Load()` to add a selectable cursor to Game Setup.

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

On success, Mod98 assigns `CursorType` starting at `100`, appends the 32x32 icon to `Spr_UI_CursorIcons`, writes `<Title>.cur` under `Content/Sprites/Cursors`, and marks the cursor available and owned. If the helper lives in another DLL, pass it explicitly with `Api.RegisterCursor(Assembly owner, CursorDefinition cursor)`.

## Icon and stats

- **`Texture`:** path to a **32x32** PNG relative to the mod DLL (`.png` appended if omitted).
- **`Pixels`:** 32x32 `Color[]` for generated art. Set either `Pixels` or `Texture`, never both.
- **`OriginX` / `OriginY`:** cursor hotspot in pixels (defaults: `10`, `6`).
- **`Stats`:** required `PlayerStats` instance.
- **`StartingWeapon`:** defaults to `ItemIDs.CDLauncher`; accepts any vanilla `ItemIDs` value or an id from a registered custom weapon (register the weapon first):

```csharp
if (Api.TryGetWeaponItemId("TestWeapon", out ItemIDs weaponId))
    cursor.StartingWeapon = weaponId;
```

## Validation rules

`RegisterCursor` returns `false` and logs the reason if:

- Three mod cursors are already registered (shared cap across C# plugins and `Mod98.Packs`).
- The same `CursorDefinition` instance is registered twice (or `CursorType != -1`).
- `Title` is empty, duplicates another registered cursor (case-insensitive), contains invalid Windows filename characters, or matches a reserved name (`CursorManager.CursorType` members, `Default`, `Hand`, `SizeNWSE`, `SizeNESW`).
- `Stats` is null.
- Neither or both of `Pixels` and `Texture` are set, or the image is not 32x32.
- `StartingWeapon` is neither a vanilla `ItemIDs` value nor a registered custom weapon.
- The cursor atlas was already built.

## Limits

- Single-frame 32x32 icon and single hotspot.
- No golden cursor bonuses or shop price; custom cursor ids are not saved to `ownedCursors`.
