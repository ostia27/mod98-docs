# Zones

A zone is a dungeon the player can run: a title, an enemy pool, a music track and the vanilla art it reuses.

```csharp
using System.Collections.Generic;
using BepInEx;
using BepInEx.NET.Common;
using DesktopSurvivors.Behaviors.Environment;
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
            EnemyTypes = new List<EnemyTypes> { EnemyTypes.Mage_Blue, EnemyTypes.Knight, EnemyTypes.Bat_II },
        };

        if (Api.RegisterZone(zone))
            Log.LogInfo($"zone id: {(int)zone.ZoneID}");
    }
}
```

`RegisterZone` returns `false` and logs the reason when the definition is null, `Id` or `Title` is empty, `Id`
is already taken, `SecondsPerRoom` is not positive, `Music`, `ArtZone` or `Boss` is a value the game cannot run,
or `EnemyTypes` holds no valid value. `Id` is compared case-insensitively.

## Values the game accepts

| Field | Accepted |
| --- | --- |
| `EnemyTypes` | vanilla `EnemyTypes` values and ids assigned by `RegisterEnemy`; duplicates and unknown values are dropped, at least one valid value is required |
| `Music` | vanilla `MusicPlayer.MusicID`, or OGG files set with `RegisterZoneMusic`; see [Music](#music) |
| `ArtZone` | `Grove`, `Hollow`, `Dunes`, `Prison`, `Undercroft` or `Bastion` |
| `Boss` | `Milo`, `Dusty`, `Tatter`, `Tap` or `MisterChannel` |
| `SecondsPerRoom` | 1 or more (60 by default); copied into `ZoneData.secondsPerRoom`, which this build never reads |

Register an enemy with `RegisterEnemy` before a zone that lists its id: `RegisterZone` drops ids it does not
know, and a zone left with no valid value is rejected; vanilla `EnemyTypes` values need no ordering.

The boss character is shared with the vanilla zone that uses it: defeating it in a mod zone sets the same
defeat flag and unlocks the same program. `Swordy` is rejected because `ZoneCharacter` has no idle sprite for it,
and `Toot` because it only appears next to `Tap`.

## Music

`Music` picks a vanilla track. To use your own, call `RegisterZoneMusic` after the zone is registered:

```csharp
Api.RegisterZoneMusic(zone, "assets/explore.ogg", "assets/combat.ogg");
```

Both files sit next to the mod DLL. The combat file is optional; without it the explore track is used for both
states. Only OGG Vorbis is supported. While the zone is loaded, the game's music player plays these files
through the same fades, pause and volume controls as vanilla music.

## Starting the zone

A registered zone appears in Game Setup's Zone Selection next to the vanilla zones. Mod98 adds the button
itself, after the vanilla ones, and draws it with the 32x32 icon of `ArtZone`. `ZoneData.Available()` stays
`false` for a mod zone: the game's menu is not its only caller, and `GameManager.Initialize` takes the last
available zone as `currentZone`, so a mod zone claiming `true` would become the zone the game starts in.
`zone.ZoneID` is the `ZoneManager.ZoneIDs` value the call assigned, counted from 100 up. To start the zone
without the menu:

```csharp
private static void Start(ZoneDefinition zone)
{
    if (Api.IsRoundRunning)
        return;

    CursorData cursor = CursorManager.Instance.GetCursorData(CursorManager.CursorType.Byte);
    GameManager.LoadAndBeginZone(cursor, cursor.cursorStats, zone.ZoneID, ZoneManager.GameMode.Dungeon);
}
```

## What a mod zone reuses

The game builds rooms with its own generator: the same `RoomData.RoomType` mix, the same shop and chance
rooms, and the boss room holding the `Boss` character. `ArtZone` supplies the walls, doors, furniture and
wallpaper, so a mod zone looks like the vanilla zone it borrows from. The type of the shop and chance rooms
can be chosen per zone with `RegisterRoom`; see [Rooms](rooms).

## Not supported

- Custom room layouts. Rooms are built inside `RoomData.GenerateRoom` from `GameObject` and behaviour
  internals, with no builder abstraction to hook, so only the room *types* can be chosen.
- Custom zone icons: the button and the zone preview header reuse the cell of `ArtZone` in `Spr_UI_ZoneIcons`.
- Zone-specific achievements and backgrounds beyond those of `ArtZone`.
- Custom MIDI remixes: a custom track replaces both the normal and the MIDI variant.
- `ZoneManager.ZoneIDs` stays a compile-time enum, so `Enum.IsDefined` is `false` for `zone.ZoneID`.

## Save data

`save.dat` stores no zone ids. Adding or removing a mod that registers zones leaves the save unchanged.
