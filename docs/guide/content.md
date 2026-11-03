# Content

```csharp
Api.RegisterWeapon(typeof(MyWeapon));
Api.RegisterPassive(typeof(MyPassive));
Api.RegisterItemDrop(typeof(MyDrop));
```

Each returns `false` and logs why when the type is null, not derived from the right base class, or already
registered.

## Item ids

The game identifies items by the `ItemIDs` enum, which cannot be extended. A mod casts a number:

```csharp
public override ItemIDs ItemID => (ItemIDs)MyPlugin.ItemId;
```

Ask Mod98 for a number instead of picking one:

```csharp
MyPlugin.ItemId = Api.ReserveItemId();   // 9000, 9001, ... -1 on failure
```

If a helper class in another DLL calls it, pass the owner explicitly: `Api.ReserveItemId(typeof(MyPlugin).Assembly)`.

Two registered types with the same id are reported in the log with both type names.

## Removing a mod

`save.dat` keeps item ids and item names. If the mod is removed, the game fails at startup. Mod98 drops
unknown entries while loading and keeps a copy in `save.dat.modcleanup.bak`.
