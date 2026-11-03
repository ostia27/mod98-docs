# Install

1. Close the game.
2. Download the Mod98 pack and extract it into the game folder, next to `DS98.exe`:
   `...\Steam\steamapps\common\Desktop Survivors 98\`
3. Accept the file replacement. Two game files are replaced: `Desktop Survivors 98.deps.json` and
   `Desktop Survivors 98.runtimeconfig.json`.
4. Start the game from Steam.

Check `BepInEx/LogOutput.log`: it must contain

```
BepInEx 6.0.0-be.697 - Desktop Survivors 98
Loading [Mod98 0.8.0]
```

Mods go to `BepInEx/plugins/`. A mod is a `.dll`, optionally with a folder next to it.

## Uninstall

Delete `BepInEx/` and `BepInEx.NET.CoreCLR.dll` from the game folder, then in Steam choose
*Properties → Installed files → Verify integrity of game files*.
