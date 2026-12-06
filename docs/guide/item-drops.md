# Item drops

Subclass `ModItemDrop` and register it with `Api.RegisterItemDrop<T>()` during `Load()`. Mod98 assigns `ItemDropType` and the Discovery icon (`spriteID` and `SpriteRect`).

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

```csharp
if (!Api.RegisterItemDrop<TestDrop>())
    Log.LogError("TestDrop was not registered");
```

Give every drop a unique, non-empty `ItemTitle` (Discovery keys entries by title; registration warns if empty).

## Discovery icon

`ItemDropType`, `spriteID`, and `SpriteRect` are sealed:

| Texture | `spriteID` | `SpriteRect` |
| --- | --- | --- |
| Valid 32x32 PNG | `Spr_UI_PassiveIcons` | Assigned 32x32 cell |
| Missing, empty, unreadable, or wrong size | `Spr_Common_Items` | `(0, 0, 48, 48)` |

`Texture` defaults to `<namespace with slashes>/<class name>.png` relative to the mod DLL (`.png` appended if omitted). A missing or invalid texture falls back to the vanilla 48x48 cell instead of rejecting registration.

## Spawning in-world and enemy loot tables

Spawn any registered `ModItemDrop` (or `ItemDrop`) directly with `Api.SpawnItemDrop`:

```csharp
Api.SpawnItemDrop<TestDrop>(enemy.GameObject.Position);
```

`SpawnItemDrop` builds the `GameObject` and `Sprite`, joins the game's `ItemDropFactory` pool, and runs the vanilla bounce, magnet pull, and cursor pickup behavior. When the pickup reaches the cursor, `ModItemDrop` automatically returns itself to the pool even if `OnAcquire` does not call `ItemDropFactory.Return(this)`.

To drop your item automatically from defeated enemies:

```csharp
Api.RegisterEnemyDrop<TestDrop>(chance: 0.05f);                         // 5% from any enemy
Api.RegisterEnemyDrop<TestDrop>(chance: 0.25f, EnemyTypes.Slime_I);     // 25% from Slime_I only
```

Drop rolls run inside `Enemy.DropLoot`, so they respect `canDropLoot`, `skipLoot`, and `RoundRunning`.
