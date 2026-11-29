# Rooms

`Api.RegisterRoom` adds weighted room types to a mod zone's shop and chance room pool. Register the zone first so `ZoneId` resolves.

```csharp
using System.Collections.Generic;
using BepInEx;
using BepInEx.NET.Common;
using DesktopSurvivors.Behaviors.Environment;
using DesktopSurvivors.DesktopSurvivors.Managers;
using DesktopSurvivors.GameObjects.Factories;
using DesktopSurvivors.Managers;
using DesktopSurvivors98.Shared.Core;
using Mod98;

[BepInPlugin("me.mymod", "My Mod", "1.0.0")]
[BepInDependency("mod98")]
public sealed class MyPlugin : BasePlugin
{
    public override void Load()
    {
        var zone = new ZoneDefinition
        {
            Id = "server-room",
            Title = "Server Room",
            Music = MusicPlayer.MusicID.Prison,
            ArtZone = ZoneManager.ZoneIDs.Prison,
            Boss = ZoneCharacter.CharacterID.Tap,
            EnemyTypes = new List<EnemyTypes> { EnemyTypes.Mage_Blue, EnemyTypes.Knight },
        };

        if (!Api.RegisterZone(zone))
            return;

        Api.RegisterRoom(new RoomDefinition
        {
            Id = "server-room-chance",
            ZoneId = zone.Id,
            Type = RoomData.RoomType.Chance,
            Weight = 3,
        });

        Api.RegisterRoom(new RoomDefinition
        {
            Id = "server-room-shop",
            ZoneId = zone.Id,
            Type = RoomData.RoomType.Shop,
            Weight = 1,
        });
    }
}
```

Room `Id` values are globally unique across all zones (case-insensitive).

## Accepted values

| Field | Accepted |
| --- | --- |
| `Type` | `RoomData.RoomType.Shop` or `RoomData.RoomType.Chance` |
| `Weight` | `1` or more (relative weights; `3` and `1` give a 75% / 25% split) |
| `ZoneId` | A `ZoneDefinition.Id` registered with `RegisterZone` (vanilla zones are rejected) |

## How the pool works

After the game generates a floor, each `Shop` and `Chance` room in that mod zone gets reassigned from the zone's registered pool. Start, fight, and boss rooms are never replaced so floor progression and stairs still work. Multiple mods can add entries to the same zone's pool.

## Limits

- Custom furniture, prop layouts, and room sizes are not supported (`RoomData.GenerateRoom` furnishes rooms from its own switch).
- Total room count and fight/boss rooms stay fixed; `RoomType.Fight`, `Boss`, and `Choice` are rejected.
- `save.dat` stores no room data.
