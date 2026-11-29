# Packs

`Mod98.Packs` is a separate BepInEx plugin (`Mod98.Packs-0.1.0.zip`, requires Mod98 `~0.10.0`) that loads data-only asset packs from `BepInEx/plugins/Mod98Packs/`. Each pack is a folder containing a `pack.json` manifest and its assets, with no C# required.

## Install

1. Install Mod98 0.10.0 first (see [Install](./install)).
2. Build or download `Mod98.Packs-0.1.0.zip`:

   ```bash
   dotnet build src/Mod98.Packs/Mod98.Packs.csproj -c Release
   python pack/build-packs.py
   ```

   Run `pack/build-packs.py` after `pack/build.py` (which recreates `dist/`). The archive adds only:
   - `BepInEx/plugins/Mod98.Packs.dll`
   - `BepInEx/plugins/Mod98.Packs/README.md`

3. Extract the zip into the game folder and create `BepInEx/plugins/Mod98Packs/` with one subfolder per pack.
4. Start the game and check `BepInEx/LogOutput.log` for `Loading [Mod98 Packs 0.1.0]` and a `packs:` summary line per pack.

## Folder layout

```text
BepInEx/plugins/
  Mod98.dll
  Mod98.Packs.dll
  Mod98.Packs/
    README.md
  Mod98Packs/
    pixelpack/
      pack.json
      sprites/checkbox.png
      sounds/acquire.wav
      music/calm.ogg
      music/fight.ogg
      cursors/pixel.png
```

Direct subdirectories of `Mod98Packs` are scanned in alphabetical order during `Load()`. Folders without `pack.json` are ignored silently; malformed manifests, empty `id`s, and duplicate `id`s are logged and skipped.

## `pack.json`

All four asset sections are optional. Keys are case-insensitive; `//` and `/* */` comments, trailing commas, and string-encoded numbers are accepted.

```json
{
  "id": "example.pixelpack",
  "name": "Pixel Pack",
  "version": "1.0.0",
  "sprites": {
    "Spr_UI_Checkbox": "sprites/checkbox.png",
    "Spr_Common_Lazer": "sprites/lazer.png"
  },
  "sounds": {
    "Acquire": "sounds/acquire.wav"
  },
  "music": [
    {
      "zone": "Grove",
      "explore": "music/calm.ogg",
      "combat": "music/fight.ogg"
    }
  ],
  "cursors": [
    {
      "title": "Pixel",
      "description": "Starts with a CD launcher.",
      "icon": "cursors/pixel.png",
      "originX": 10,
      "originY": 6,
      "maxHealth": 120,
      "reach": 30,
      "armor": 0.1,
      "startingWeapon": "CDLauncher"
    }
  ]
}
```

| Key | Type | Notes |
| --- | --- | --- |
| `id` | string | Required; unique across packs (case-insensitive) |
| `name` | string | Optional display name |
| `version` | string | Printed in the load summary |
| `sprites` | object | `SpriteID` name to `.png` path |
| `sounds` | object | `SoundID` name to `.wav` path |
| `music` | array | Zone name/id to `.ogg` paths |
| `cursors` | array | Cursor entries |

## `sprites`

Maps valid `SpriteID` names (case-insensitive; numeric strings and unknown names are rejected) to `.png` files. Textures are decoded and registered on `GameReady`, so packs override sprites registered earlier during `Load()`. When two packs target the same `SpriteID`, the folder sorting later wins.

Extended icon atlases (`Spr_UI_WeaponIcons`, `Spr_UI_PassiveIcons`, `Spr_UI_CursorIcons`, `Spr_UI_ZoneIcons`) cannot be replaced by packs, because replacing them would hide custom mod icons.

## `sounds`

Maps valid `SoundID` names (case-insensitive; numeric strings and unknown names are rejected) to RIFF/WAVE `.wav` files. Files are validated in `Load()` and loaded and registered on `GameReady`. `.ogg` files belong in `music`, not `sounds`.

## `music`

Maps a vanilla `ZoneManager.ZoneIDs` name or a registered mod zone `Id` to OGG Vorbis tracks (`explore` required, `combat` defaults to `explore`):

```json
{ "zone": "Grove", "explore": "music/calm.ogg", "combat": "music/fight.ogg" }
```

Registered during `Load()`, so a C# plugin creating a custom zone must load before `Mod98.Packs` for a pack to target that zone.

## `cursors`

Decoded and registered during `Load()` via `Api.RegisterCursor`, so all rules from [Cursors](./cursors) apply (including the shared 3-cursor limit).

| Key | Default | Notes |
| --- | --- | --- |
| `title` | required | Unique menu title and `.cur` file name |
| `description` | `""` | Line shown under stats |
| `icon` | required | 32x32 `.png` |
| `originX`, `originY` | `10`, `6` | Hotspot in `0..31` |
| `maxHealth` | `100` | Must be greater than `0` |
| `reach` | `30` | Must be `0` or greater |
| `armor` | `0` | Starting armor |
| `startingWeapon` | `"CDLauncher"` | Vanilla `ItemIDs`, custom weapon type name, numeric id, or weapon `Title` |

Other `PlayerStats` fields stay at `0`. If `startingWeapon` cannot be resolved (for example, if the weapon's C# plugin loads after `Mod98.Packs`), Mod98.Packs logs a warning and falls back to `CDLauncher`.

## Path rules

- All paths are relative to the pack directory; `..` or absolute paths escaping the pack folder are rejected.
- Required extensions (case-insensitive): `.png` (`sprites`, `cursors`), `.wav` (`sounds`), `.ogg` (`music`).
- Missing files are logged and skipped without aborting the rest of the pack.

## Limits

- Packs cannot add new weapons, passives, item drops, enemies, rooms, waves, zones, or effects (those require C#).
- No automatic image resizing or audio format conversion.
- Pack cursors share the 3-cursor global cap and leave their generated `<Title>.cur` under `Content/Sprites/Cursors` on removal.

## Troubleshooting

Check `BepInEx/LogOutput.log` for `packs:` lines:

```text
packs: 'example.pixelpack' 1.0.0: sprites=2, sounds=1, music=1, cursors=1
```

- **No `packs:` lines:** confirm `Loading [Mod98 Packs 0.1.0]` is in the log and `Mod98.dll` is installed.
- **Manifest ignored silently:** `pack.json` must sit directly inside `Mod98Packs/<pack>/`, not deeper.
- **Section count is 0:** check the `packs:` error lines above the summary for bad enum names, wrong extensions, missing files, or invalid cursor bounds.
- **Cursor falls back to `CDLauncher`:** make sure the plugin registering the custom weapon loads before `Mod98.Packs`.
