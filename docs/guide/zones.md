# Zones

Register a `ZoneDefinition` with `Api.RegisterZone` during `Load()` to add a playable dungeon zone to Game Setup's Zone Selection menu.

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
            Texture = "assets/server_zone",
            EnemyTypes = new List<EnemyTypes> { EnemyTypes.Mage_Blue, EnemyTypes.Knight, EnemyTypes.Bat_II },
        };

        if (Api.RegisterZone(zone))
            Log.LogInfo($"zone id: {(int)zone.ZoneID}");
    }
}
```

`Id` is unique (case-insensitive). On success, Mod98 assigns `zone.ZoneID` starting at 100.

## Accepted values

| Field | Accepted |
| --- | --- |
| `EnemyTypes` | Vanilla `EnemyTypes` and ids from `RegisterEnemy`; duplicates and unknown ids are dropped, and at least one valid id is required |
| `Music` | Any vanilla `MusicPlayer.MusicID` (can be overridden with `RegisterZoneMusic`) |
| `ArtZone` | `Grove`, `Hollow`, `Dunes`, `Prison`, `Undercroft`, or `Bastion` |
| `Boss` | `Milo`, `Dusty`, `Tatter`, `Tap`, or `MisterChannel` |
| `SecondsPerRoom` | Positive integer (default `60`, written to `ZoneData.secondsPerRoom`) |
| `Texture` / `Pixels` | Optional 32x32 PNG path (or 32x32 `Color[]`) for the Zone Selection button and header icon; omitted uses `ArtZone`'s icon |

Register custom enemies before registering any zone that lists them. To inject a custom (or vanilla) enemy into an existing vanilla or mod zone without replacing its wave pool, call `Api.AddEnemyToZone`:

```csharp
Api.AddEnemyToZone("Grove", slime.EnemyType);
``` `Swordy` (no idle sprite) and `Toot` (only spawns beside `Tap`) are rejected as bosses. Defeating a zone's boss shares progress and unlocks with the vanilla zone that owns that boss.

## Custom music

Call `Api.RegisterZoneMusic` after `RegisterZone` (or with a vanilla `ZoneIDs` name):

```csharp
Api.RegisterZoneMusic(zone, "assets/explore.ogg", "assets/combat.ogg");
```

Paths are relative to your plugin DLL and must be `.ogg` (OGG Vorbis). `combatPath` is optional and defaults to `explorePath`. The game's fades, pause, combat switching, and volume controls apply to custom tracks.

## Starting a zone from code

Mod zones appear after the vanilla zones in Zone Selection using `ArtZone`'s icon. `ZoneData.Available()` stays `false` so `GameManager.Initialize` does not boot directly into a mod zone. To launch one from code:

```csharp
private static void Start(ZoneDefinition zone)
{
    if (Api.IsRoundRunning)
        return;

    CursorData cursor = CursorManager.Instance.GetCursorData(CursorManager.CursorType.Byte);
    GameManager.LoadAndBeginZone(cursor, cursor.cursorStats, zone.ZoneID, ZoneManager.GameMode.Dungeon);
}
```

## Limits

- `ArtZone` supplies the walls, doors, furniture, and wallpaper (and the 32x32 menu icon when `Texture`/`Pixels` is omitted).
- Room layouts are built by the vanilla generator; only shop and chance room types can be customized with [Rooms](./rooms).
- Custom tracks replace both normal and MIDI variants.
- `Enum.IsDefined` is `false` for `zone.ZoneID`.
- `save.dat` stores no zone ids, so adding or removing zone mods does not affect saves.
