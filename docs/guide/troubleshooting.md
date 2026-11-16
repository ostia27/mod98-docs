# Troubleshooting

## Mods stopped working after a game update

Steam restored `Desktop Survivors 98.runtimeconfig.json`, removing the `STARTUP_HOOKS` entry. Run `install.bat` (Windows) or `./install.sh` (Linux/Steam Deck) again.

## The game crashes at startup after removing a mod

`save.dat` still references item ids or discovery titles from the removed mod. Mod98 strips unknown entries before the game loads them and backs up the original save to `save.dat.modcleanup.bak`.

## A mod is not loaded

- Verify `[BepInDependency("mod98")]` is on your plugin class.
- Verify the plugin DLL is inside `BepInEx/plugins/`.
- Make sure your mod does not bundle its own copy of `Mod98.dll` (`<Private>false</Private>` in `.csproj`), as duplicate copies break type identity.

## An icon is missing or rejected

Check `BepInEx/LogOutput.log`. Common causes:

- **Wrong dimensions:** weapons require 36x36, passives/cursors/drops require 32x32, enemies require 48x48 or 192x48.
- **Wrong path:** paths resolve relative to your plugin DLL.
- **Registered too late:** content icons must register during `Load()`, before the matching atlas builds.

`ModProjectile` logs once and falls back to the 36x36 cursor sprite if its texture fails to load. `ModItemDrop` falls back to the vanilla 48x48 item cell if its texture is missing or invalid.

## Where is the API documentation?

See the [Api reference](../api/api) and [Events reference](../api/events) on this site.
