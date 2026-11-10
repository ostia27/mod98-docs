# Content

Mod98 registers three content families. Each has a base class that supplies the item id and the icon, so a
mod does not hand-write either.

```csharp
Api.RegisterWeapon<TestWeapon>();
Api.RegisterPassive<TestPassive>();
Api.RegisterItemDrop<TestDrop>();
```

| Base class | Registration | Icon |
| --- | --- | --- |
| `ModWeapon` | `Api.RegisterWeapon<T>()` | 36x36 |
| `ModPassive` | `Api.RegisterPassive<T>()` | 32x32 |
| `ModItemDrop` | `Api.RegisterItemDrop<T>()` | 32x32, optional |

A content type must be `public`, non-abstract and have a public parameterless constructor: registration
creates one instance to read the texture and the title, then the game creates instances with
`Activator.CreateInstance`. The `Type` overloads return `false` and log a reason for a null type, a wrong
base class, a missing constructor or a duplicate registration; the generic overloads check the base class
and the constructor at compile time.

`ModProjectile` has no item id and is not registered; a weapon creates projectiles through the pool. See
[Projectiles](./projectiles).

## Item ids

A `ModWeapon`, `ModPassive` or `ModItemDrop` receives an id when it is registered. The id is a hash of the
owning assembly name and the full type name, mapped into 10000 through 1,000,000, with forward probing when
it is already taken. It depends on names rather than load order, so it stays the same across sessions, and
weapons, passives and drops share one id space. Vanilla values and ids reserved with `ReserveItemId` are
skipped.

The mod does not call `ReserveItemId` and does not implement `ItemID` or `SpriteIndex`: both are sealed on
the base classes. `ItemID` reads the generated id, `SpriteIndex` reads the atlas slot.

`Api.TryGetWeaponItemId` resolves a registered weapon by type name, numeric id or `Title`, and returns
`false` when no registered weapon matches. Use it to start a cursor with a custom weapon.

## Plain types

The older path still works. A type derived directly from `Weapon`, `PassiveItem` or `ItemDrop` supplies its
own `ItemID` and `SpriteIndex`, takes an id from `ReserveItemId` (9000 upward) and registers its icon with
`RegisterWeaponIcon` or `RegisterPassiveIcon`:

```csharp
public override ItemIDs ItemID => (ItemIDs)MyPlugin.ItemId;

public override int SpriteIndex => MyPlugin.WeaponIconSlot;
```

Those overloads and helpers are marked as compatible in the [Api reference](../api/api). Both paths can
coexist in one mod, but a new item should use the matching `Mod*` base class.

## Icon collection

Weapon, passive, drop, cursor and enemy icons are collected until the game first builds the matching
atlas, which happens on first use. Register content in `Load()`. A weapon or passive registered after that
returns `false`; a drop falls back to the vanilla cell; a cursor, or an enemy with a sprite, is rejected.
See [When to call](./lifecycle).

## Removing a mod

`save.dat` keeps item ids and item names. If the mod is removed, the game fails at startup. Mod98 drops
unknown entries before the game reads them and copies `save.dat` to `save.dat.modcleanup.bak` the first time
it removes something.
