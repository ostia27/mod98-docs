# Item drops

`ModItemDrop` is an `ItemDrop` with an automatic `ItemDropType` and an optional 32x32 icon. The icon and
the sprite rectangle only feed the Discovery entry; the object that lies in the room is created by the mod.

```csharp
using Mod98;

public sealed class TestDrop : ModItemDrop
{
    public override string ItemTitle => "Test Drop";

    public override string ItemDescription => "Adds 10 currency.";

    public override string Texture => "assets/drop";

    protected override void OnAcquire()
    {
        Api.AddCurrency(10);
    }
}
```

Register it during `Load()`:

```csharp
if (!Api.RegisterItemDrop<TestDrop>())
    Log.LogError("TestDrop was not registered");
```

Registration creates one instance to read `Texture` and `ItemTitle`. Give every drop a unique, non-empty
`ItemTitle`: the Discovery list keys entries by it, and a second empty title breaks that list at startup.
The registration logs a warning for an empty title.

## Sprite pair

`ItemDropType`, `spriteID` and `SpriteRect` are sealed. They come from `ModItemRegistry`:

| Texture state | `spriteID` | `SpriteRect` |
| --- | --- | --- |
| 32x32 PNG found | `Spr_UI_PassiveIcons` | mod cell, 32x32 |
| No texture, or file missing | `Spr_Common_Items` | `(0, 0, 48, 48)` |
| File unreadable or not 32x32 | `Spr_Common_Items` | `(0, 0, 48, 48)` |

A usable icon is appended to the passive icon atlas, the same 32x32 atlas that passive icons extend. A
missing file is not an error: it is logged once as information and the vanilla 48x48 item cell is used.

`Texture` is a path relative to the mod DLL, with `.png` appended when the path has no extension. The
default is `<namespace with slashes>/<class name>.png`.

## The in-world drop

The game builds the sprite of a vanilla drop in `ItemDropFactory`, which only knows vanilla types. A mod
spawns its own object and adds its own sprite behavior. The pair exposed by the drop is free to reuse for
that sprite:

```csharp
using DesktopSurvivors.Behaviors.Graphics;
using DesktopSurvivors.GameObjects;
using Microsoft.Xna.Framework;

var drop = new TestDrop();
var pickup = new GameObject("Test Drop");
pickup.Position = position;   // Vector2
pickup.AddBehavior(drop);
pickup.AddBehavior(new Sprite(pickup, drop.spriteID, drop.SpriteRect.X, drop.SpriteRect.Y,
    drop.SpriteRect.Width, drop.SpriteRect.Height));
```

This adds the visual only. The collider, the pickup trigger and the movement toward the cursor stay with
the mod; `OnAcquire` runs when the game calls the drop's pickup path.

## Discovery

The Discovery entry uses `ItemTitle`, `ItemDescription` and the sprite pair above. `ItemDescription` is
empty by default, so override it when the drop should describe its effect. `OnAcquire` is empty by default
and is the place for currency, healing or a custom inventory change.

## Limits

- The icon is 32x32 and has one frame.
- A broken or oversized texture falls back to the vanilla cell instead of rejecting the registration.
- The drop does not spawn itself; the mod creates the object and its sprite.
