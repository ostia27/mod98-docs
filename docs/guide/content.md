# Content

```csharp
Api.RegisterWeapon<MyWeapon>();
Api.RegisterPassive<MyPassive>();
Api.RegisterItemDrop<MyDrop>();
```

The generic overloads check the base class and the public parameterless constructor at compile time. The
`Type` overloads return `false` and log a reason when the type is null, does not derive from the right base
class, has no public parameterless constructor, or is already registered.

## Item ids

The game identifies items by the `ItemIDs` enum, which cannot be extended. A mod casts a number:

```csharp
public override ItemIDs ItemID => (ItemIDs)MyPlugin.ItemId;
```

Reserve the number instead of picking one:

```csharp
MyPlugin.ItemId = Api.ReserveItemId();   // 9000, 9001, ... -1 on failure
```

An id that was already handed out, or is already used by a registered item, is skipped.

If a helper class in another DLL calls it, pass the owner explicitly: `Api.ReserveItemId(typeof(MyPlugin).Assembly)`.

Two registered types with the same id are reported in the log with both type names.

## Removing a mod

`save.dat` keeps item ids and item names. If the mod is removed, the game fails at startup. Mod98 drops
unknown entries before the game reads them and copies `save.dat` to `save.dat.modcleanup.bak` the first time
it removes something.
