# Cursors

A cursor sets the starting stats and weapon of a run. Mod98 adds a cursor to the same menu as the vanilla
ones.

```csharp
var cursor = new CursorDefinition
{
    Title = "Test Cursor",
    BonusDescription = "Starts with a CD launcher.",
    StartingWeapon = ItemIDs.CDLauncher,
    Stats = new PlayerStats { maxHealth = 100f, reach = 30f },
    Pixels = BuildPixels(),
};

if (!Api.RegisterCursor(cursor))
    Log.LogError("cursor rejected");
```

`Pixels` is a 32x32 `Color[]`; `Stats` is required. `StartingWeapon` defaults to `ItemIDs.CDLauncher`.
`OriginX` and `OriginY` set the hotspot and default to 10 and 6.

`StartingWeapon` accepts a vanilla `ItemIDs` value or a weapon registered with `Api.RegisterWeapon`. To start
with a custom weapon, use its reserved id, or resolve it by type name, numeric id or `Title`:

```csharp
if (Api.TryGetWeaponItemId("MyWeapon", out ItemIDs weaponId))
    cursor.StartingWeapon = weaponId;
```

The weapon has to be registered before `RegisterCursor` runs; resolve the id while building the cursor. A
value that is neither vanilla nor registered is rejected.

`RegisterCursor` assigns a `CursorManager.CursorType` value from 100 up, adds the cursor to the run setup
menu and reports it as available and owned. Call it during `Load()`, before the cursor atlas is built. At
most three mod cursors are supported, and `Title` is used as the cursor filename, so it cannot contain path
characters or match a vanilla cursor name.

Limits: the icon must be 32x32 and has one frame. Custom cursors get no golden cursor bonuses and no purchase
price. The custom type is not written to `ownedCursors`, so removing the mod leaves no cursor entry in
`save.dat`.
