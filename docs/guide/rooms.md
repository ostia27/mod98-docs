# Rooms

A room registration adds a type to the pool of a mod zone. The game builds the room graph, the fight rooms
and the boss room; the pool only decides what the zone's shop and chance rooms become.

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

        // RegisterZone first: RegisterRoom resolves ZoneId when it runs.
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

`RegisterRoom` returns `false` and logs the reason when the definition is null, `Id` is empty or already
registered, `ZoneId` is empty or names no zone registered with `RegisterZone`, `Type` is a room type the
generator cannot place, or `Weight` is below 1. Room ids are unique across all zones, and `Id` and `ZoneId`
are compared case-insensitively.

## Values the game accepts

| Field | Accepted |
| --- | --- |
| `Type` | `RoomData.RoomType.Shop` and `RoomData.RoomType.Chance` |
| `Weight` | 1 or more; weights are relative, so 3 and 1 mean three chances in four for the first one |
| `ZoneId` | a `ZoneDefinition.Id` already registered with `RegisterZone`; vanilla zones are rejected |

## How the pool is used

The vanilla generator plans the floor: one start room, `GetFightsOnFloor()` fight rooms, a boss room on the
first floor and sometimes deeper down, one shop room and, above the first floor, one chance room. When a
floor of a registered zone is generated, each of those shop and chance rooms gets its type drawn from the
zone's pool instead. Everything else is unchanged: the same room count, the same fight rooms, the same boss
character, the same wall, door and furniture art from `ArtZone`.

- Unregistered zones, including every vanilla zone, are not touched.
- Fight and boss rooms are never replaced: the stairs appear only after `GetFightsOnFloor()` fight rooms are
  cleared, so a floor without them cannot be finished.
- A pool that holds only `Shop` entries turns the zone's chance rooms into shops, because the drawn type
  replaces the generated one. `Chance` rooms carry no fight and no cost.
- Several mods may add rooms to the same zone; all of them are pooled.
- The first room registered for a zone writes a warning to the log: the pool covers the shop and chance rooms
  only, while fight rooms, boss rooms, furniture and door art stay vanilla.

## Not supported

- Custom furniture, prop layout or room size. `RoomData.GenerateRoom` builds room contents in a switch over
  the room type, with no builder to hook, so a mod zone's rooms are furnished by the game.
- Adding rooms beyond the generated count, or removing the shop or chance room altogether.
- `RoomData.RoomType.Fight` and `Boss` are fixed by the generator, and `Choice` is never placed.

## Save data

`save.dat` stores no room data, so the room pool does not affect an existing save.
