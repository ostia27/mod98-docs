# Install

Mod98 is a BepInEx 6 pack: it adds `BepInEx/` and `BepInEx.NET.CoreCLR.dll` to the game and replaces two game
files. It is distributed as `Mod98-0.10.0.zip`; this site does not host the archive. Build it from the `mod98`
source tree unless you already have the zip; from its root:

```bash
dotnet build src/Mod98/Mod98.csproj -c Release
python pack/build.py
```

`pack/build.py` writes `dist/Mod98-0.10.0.zip`. It uses the game folder passed as its first argument, the
`DS98_GAME_DIR` variable, or the default Steam path, and stops with an error when it cannot find that folder.
If you already have `Mod98-0.10.0.zip`, skip the build.

1. Close the game.
2. Extract `Mod98-0.10.0.zip` into the game folder, next to `DS98.exe`:
   `...\Steam\steamapps\common\Desktop Survivors 98\`
3. Accept the file replacement. The pack replaces two game files: `Desktop Survivors 98.deps.json` and
   `Desktop Survivors 98.runtimeconfig.json`. Besides those, the archive holds `BepInEx/`,
   `BepInEx.NET.CoreCLR.dll`, `BepInEx.NET.CoreCLR.xml` and `README.md`.
4. Start the game from Steam.

Check `BepInEx/LogOutput.log`: it must contain `BepInEx 6.0.0-be.697` and `Loading [Mod98 0.10.0]`.

Mods go to `BepInEx/plugins/`. A mod is a `.dll`, optionally with a folder next to it.

## Uninstall

Delete `BepInEx/`, `BepInEx.NET.CoreCLR.dll` and `BepInEx.NET.CoreCLR.xml` from the game folder. Then in
Steam open *Properties*, go to *Installed files* and run *Verify integrity of game files*. Steam restores the
two replaced game files.
