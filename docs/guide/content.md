# Content

Mod98 provides base classes for weapons, passives, and item drops that assign item ids and icons automatically.

```csharp
Api.RegisterWeapon<TestWeapon>();
Api.RegisterPassive<TestPassive>();
Api.RegisterItemDrop<TestDrop>();
```

| Base class | Registration | Icon |
| --- | --- | --- |
| `ModWeapon` | `Api.RegisterWeapon<T>()` | 36x36 PNG |
| `ModPassive` | `Api.RegisterPassive<T>()` | 32x32 PNG |
| `ModItemDrop` | `Api.RegisterItemDrop<T>()` | 32x32 PNG, optional |

Each type must be `public`, non-abstract, and have a public parameterless constructor. Mod98 instantiates it once during registration to read `Texture` and title metadata, and the game instantiates it later with `Activator.CreateInstance`. The generic overloads enforce the base class and constructor at compile time; the `Type` overloads check them at runtime and return `false` on error.

`ModProjectile` has no item id and needs no registration. Spawn projectiles from a weapon with `GetOrCreateProjectile<T>()`; see [Projectiles](./projectiles).

## Item ids

`ModWeapon`, `ModPassive`, and `ModItemDrop` seal `ItemID` (or `ItemDropType`) and `SpriteIndex`. At registration, Mod98 hashes the assembly name and full type name with FNV-1a into `10000..1_000_000`, probing forward on collisions. Because the id comes from names, it stays stable across sessions and load-order changes. Weapons, passives, and drops share one id space, skipping vanilla enum values and ids handed out by `ReserveItemId`.

Use `Api.TryGetWeaponItemId(name, out ItemIDs id)` to look up a registered weapon by type name, numeric id, or `Title` (for example, to assign a custom `StartingWeapon` on a cursor).

## Raw game subclasses

Subclasses that inherit directly from `Weapon`, `PassiveItem`, or `ItemDrop` can still manage their own ids and slots with `Api.ReserveItemId()` (9000 upward) and `RegisterWeaponIcon` / `RegisterPassiveIcon`:

```csharp
public override ItemIDs ItemID => (ItemIDs)MyPlugin.ItemId;
public override int SpriteIndex => MyPlugin.WeaponIconSlot;
```

## Atlas timing

Weapon, passive, drop, cursor, and enemy icons are queued during `Load()` and copied into the matching atlas the first time the game requests that atlas. Registering a weapon, passive, cursor, or textured enemy after its atlas is built returns `false`; a drop registered late falls back to the vanilla item cell.

## Removing a mod

`save.dat` records item ids and discovery titles. If a mod is uninstalled, Mod98 strips unknown ids and discovery titles before the game loads them so startup does not fail with `KeyNotFoundException`. On the first cleanup, Mod98 copies the original save to `save.dat.modcleanup.bak` plus a timestamped backup.
