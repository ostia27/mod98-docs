# Install

Mod98 ships as a BepInEx 6 pack (`Mod98-0.10.0.zip`) with an in-place installer that patches `STARTUP_HOOKS` in `Desktop Survivors 98.runtimeconfig.json`. It never modifies `Desktop Survivors 98.deps.json` or bundles game files.

If you do not already have the zip, build it from the `mod98` repo:

```bash
dotnet build src/Mod98/Mod98.csproj -c Release
python pack/build.py
```

`pack/build.py` writes `dist/Mod98-0.10.0.zip`.

## Setup

1. Close the game.
2. Extract `Mod98-0.10.0.zip` into the game folder next to `DS98.exe` (`...\Steam\steamapps\common\Desktop Survivors 98\`).
3. Run the installer:
   - **Windows:** run `install.bat`.
   - **Linux / Steam Deck (Proton):** run `./install.sh` (requires `python3`).

   The installer backs up `Desktop Survivors 98.runtimeconfig.json` to `Desktop Survivors 98.runtimeconfig.json.mod98.bak` and points `STARTUP_HOOKS` at `BepInEx\core\BepInEx.NET.CoreCLR.dll` (using a Proton `Z:\...` path on Linux).
4. **Linux Console Mode (`DS98_OpenGL.exe`):** `DS98_OpenGL.exe` is a single-file bundle that ignores external `runtimeconfig.json` files. Copy the `DOTNET_STARTUP_HOOKS="Z:\..." %command%` line printed by `install.sh` into the game's Steam Launch Options.
5. Start the game from Steam.

Check `BepInEx/LogOutput.log` for `BepInEx 6.0.0-be.697` and `Loading [Mod98 0.10.0]`.

Put mods in `BepInEx/plugins/` (a `.dll`, plus any asset folder it expects next to it).

## Uninstall

Run `uninstall.bat` on Windows or `./install.sh --uninstall` on Linux to restore `Desktop Survivors 98.runtimeconfig.json` from its backup. Then delete `BepInEx/`, `install.bat`, `uninstall.bat`, `install.ps1`, `install.sh`, and `README.md` from the game folder, and clear Steam Launch Options if you added `DOTNET_STARTUP_HOOKS`.
