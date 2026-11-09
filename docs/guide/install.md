# Install

1. Close the game.
2. Download the Mod98 pack and extract it into the game folder, next to `DS98.exe`:
   `...\Steam\steamapps\common\Desktop Survivors 98\`
3. Accept the file replacement. The pack replaces two game files: `Desktop Survivors 98.deps.json` and
   `Desktop Survivors 98.runtimeconfig.json`.
4. Start the game from Steam.

Check `BepInEx/LogOutput.log`: it must contain `BepInEx 6.0.0-be.697` and `Loading [Mod98 0.10.0]`.

Mods go to `BepInEx/plugins/`. A mod is a `.dll`, optionally with a folder next to it.

## Uninstall

Delete `BepInEx/`, `BepInEx.NET.CoreCLR.dll` and `BepInEx.NET.CoreCLR.xml` from the game folder. Then in
Steam open *Properties*, go to *Installed files* and run *Verify integrity of game files*. Steam restores the
two replaced game files.
