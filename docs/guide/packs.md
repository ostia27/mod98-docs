# Packs

Mod98.Packs is a separate BepInEx plugin that reads folders of assets and applies them to the game: sprite and
sound replacements, per-zone music and extra cursors. A pack is a directory with a `pack.json` manifest and the
files it names; no C# is required. Mod98.Packs 0.1.0 requires Mod98 0.10.0 and ships as its own
`Mod98.Packs-0.1.0.zip`, not inside the main Mod98 archive.

## Install

1. Close the game.
2. Install Mod98 0.10.0 first; see [Install](./install).
3. Build `Mod98.Packs-0.1.0.zip` in the `mod98` source tree:

   ```bash
   dotnet build src/Mod98.Packs/Mod98.Packs.csproj -c Release
   python pack/build-packs.py
   ```

   The script writes `dist/Mod98.Packs-0.1.0.zip` and stops when the plugin DLL is missing. If you build both
   archives in one go, run it after `pack/build.py`, which deletes the whole `dist/` directory. Extract the
   archive into the game folder. It is a separate archive and adds only two files:
   - `BepInEx/plugins/Mod98.Packs.dll`
   - `BepInEx/plugins/Mod98.Packs/README.md`

   The readme sits in its own folder so it does not collide with `BepInEx/plugins/README.md` from the main
   pack. The archive holds no `BepInEx/core`, no startup hook, no replaced `Desktop Survivors 98.*` files and
   no `Mod98.dll`, so installing both zips in either order overwrites nothing twice.
4. Create `BepInEx/plugins/Mod98Packs/` and put one subdirectory per pack inside.
5. Start the game and check `BepInEx/LogOutput.log` for `Loading [Mod98 Packs 0.1.0]` and a summary line for
   each pack.

The plugin declares `[BepInDependency("mod98", "0.10.0")]`, so Mod98 0.10.0 or newer loads first and packs
stay disabled without `Mod98.dll`. Packs are data only: they edit no existing game file and add no cursor entry
to `save.dat`. A pack cursor writes the same `<Title>.cur` image under `Content/Sprites/Cursors` as a cursor
registered from C#.

## Folder layout

```text
BepInEx/plugins/
  Mod98.Packs.dll
  Mod98.Packs/
    README.md
  Mod98.dll
  Mod98Packs/
    pixelpack/
      pack.json
      sprites/checkbox.png
      sounds/acquire.wav
      music/calm.ogg
      music/fight.ogg
      cursors/pixel.png
```

Only the direct subdirectories of `Mod98Packs` are read, once, during `Load()`. A directory without
`pack.json` is skipped without a message. A manifest that cannot be parsed, has an empty `id`, or repeats an
`id` already seen is logged and skipped.

## pack.json

All four sections are optional. Property names are read without case, `//` and `/* */` comments are skipped, and
trailing commas are not accepted.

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

| Key | Type | Contents |
| --- | --- | --- |
| `id` | string | Required; unique among loaded packs, compared without case. |
| `name` | string | Free text, not used by the loader. |
| `version` | string | Printed in the summary line. |
| `sprites` | object | `SpriteID` name to PNG path. |
| `sounds` | object | `SoundID` name to WAV path. |
| `music` | array | Zone to OGG paths. |
| `cursors` | array | Cursor definition. |

## sprites

Each entry maps a `SpriteID` member name to a PNG file. The texture is created on `GameReady`, when the game has
a `GraphicsDevice`, and from then on `ResourceManager.GetSprite` returns it instead of the vanilla image.

The key is matched without case and is not checked against the enum, so a misspelt name is accepted and never
applied. The PNG still costs one texture. When two packs name the same `SpriteID`, the pack whose folder sorts
last wins and Mod98 logs the conflict. A pack replaces a sprite that a C# mod registered before `GameReady`,
because the pack applies its textures when that event fires.

## sounds

Each entry maps a `SoundID` member name to a RIFF/WAVE file. Sounds load in `Load()`, before the game loads its
content, so the override is in place from the first frame. OGG is not accepted here; music goes in the `music`
section. Keys are matched and validated like `sprites`.

## music

`zone` is a vanilla `ZoneManager.ZoneIDs` name or an `id` passed to `Api.RegisterZone` by a C# plugin that has
already loaded. `explore` is required, `combat` is optional and defaults to the explore file, and both must be
OGG Vorbis.

```json
{ "zone": "Grove", "explore": "music/calm.ogg", "combat": "music/fight.ogg" }
```

While the zone is current, every `Content/Music/...` load plays the pack file, so explore, combat and the MIDI
variants all use it; fades, pause and volume stay the game's. The zone must exist when the pack loads, so a pack
that targets a mod zone depends on the load order of the plugin that registers it.

## cursors

The icon is decoded in `Load()` (`Api.LoadPixels` needs no `GraphicsDevice`), so a cursor is in the menu from
the start.

```json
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
```

To start with a custom weapon from another mod, name its type, numeric id or `Title`:

```json
{
  "title": "Test Cursor",
  "description": "Starts with TestWeapon.",
  "icon": "cursors/pixel.png",
  "startingWeapon": "TestWeapon"
}
```

| Key | Default | Contents |
| --- | --- | --- |
| `title` | none | Menu name; required, unique, and used as the cursor file name. |
| `description` | empty | Line under the stats. |
| `icon` | none | 32x32 PNG; any other size is rejected. |
| `originX`, `originY` | 10, 6 | Hotspot inside the icon. |
| `maxHealth` | 100 | Starting maximum health. |
| `reach` | 30 | Starting `reach` stat. |
| `armor` | 0 | Starting `armor` stat. |
| `startingWeapon` | `CDLauncher` | Vanilla `ItemIDs` name, weapon type name, numeric registered id, or weapon `Title`. |

Only these three `PlayerStats` fields are read from the pack; the other fields stay at 0. A cursor registered
from C# can set any of them.

A pack cursor goes through `Api.RegisterCursor`, so the rules of [Cursors](./cursors) apply: at most three mod
cursors in total across all packs and plugins, a title that no other cursor uses and that the game does not
reserve, no characters that are invalid in a file name, and a starting weapon that is either vanilla or a
registered custom weapon.

`startingWeapon` is resolved as a vanilla `ItemIDs` name first, then through `Api.TryGetWeaponItemId`: a
weapon type name (`TestWeapon`), a numeric registered item id, or the weapon `Title`, ignoring case. If
nothing resolves, Mod98 logs a warning and falls back to `CDLauncher`; the cursor is not rejected for that
reason. The weapon has to be registered before the pack loads: `Mod98.Packs` creates pack cursors in `Load()`,
so a plugin that loads after it is not seen. Custom cursors get no golden cursor bonus and no purchase price,
and the title also names the `.cur` file Mod98 writes under `Content/Sprites/Cursors`, which stays behind when
the pack is removed.

## Paths and extensions

- Every path is relative to the pack folder. `..` or an absolute path that leaves it is rejected with
  `path escapes the pack folder`.
- The extension is checked per section: `.png` for sprites and cursor icons, `.wav` for sounds, `.ogg` for
  music. The comparison ignores case.
- The file must exist when the pack loads; a missing file is logged and the entry is skipped.
- Subdirectories are allowed and are part of the path, for example `sprites/ui/checkbox.png`.

## What packs cannot do

Packs only feed systems that already exist:

- No new weapons, passives, item drops, enemies, enemy AI (behaviours), rooms, waves, zones or effects. Those
  need a C# plugin that calls `Api.RegisterWeapon` and similar; see [Content](./content).
- No new `SpriteID` or `SoundID` names. An unknown key is accepted, loaded and never used.
- No fourth mod cursor: the limit covers packs and C# plugins together.
- No MIDI tracks; a pack track replaces both the normal and the MIDI variant of the zone.
- No resizing or format conversion. A sprite must already be the size the game expects, and a cursor icon must
  be 32x32.

## Log

`BepInEx/LogOutput.log` gets one line per pack after loading:

```text
packs: 'example.pixelpack' 1.0.0: sprites=2, sounds=1, music=1, cursors=1
```

A sprite is counted when its path resolves, a sound, music entry or cursor when Mod98 registers it. An entry
rejected during `Load()` logs the reason and leaves its count unchanged; a sprite whose file fails to decode is
still counted and skipped on `GameReady`. Messages from the loader start with `packs:`:

- `packs: no folder at ...` when `Mod98Packs` does not exist.
- `packs: ...: empty manifest`, `packs: ...: id is empty` and `packs: duplicate id '...' in ...` skip a pack.
- `packs: <directory>: <message>` reports a manifest that cannot be read or parsed; the JSON reader adds the
  path and line where parsing stopped.
- `packs: 'id' sprite <key>: <message>`, and the same form for `sound`, `music` and `cursor`, name the entry
  and the reason: `empty file path`, `path escapes the pack folder`, `expected .png`, `file not found` or
  `icon must be 32x32`.
- `packs: 'id' sprite <SpriteID> <- <file>` confirms each replaced sprite.
- `packs: 'id' cursor 'Title': startingWeapon '...' is neither a vanilla ItemIDs value nor a registered weapon,
  using CDLauncher` means the value did not resolve and the cursor was created with the default weapon.
- Rejections from Mod98 itself have no pack prefix: `RegisterCursor: at most 3 mod cursors are supported`,
  `RegisterCursor: Title '...' is reserved by the game`, `RegisterZoneMusic: zone '...' is not a registered
  zone or a vanilla ZoneIDs name`.

## Debugging

- No `packs:` line at all: the plugin did not load. Check for `Loading [Mod98 Packs 0.1.0]` and for a missing
  `Mod98.dll`.
- A section reports 0 while the JSON lists entries: the per-entry lines above the summary name the reason,
  usually a path, an extension or a name.
- A sprite keeps the vanilla look: the key must equal the `SpriteID` member name. Nothing validates it, so a
  typo produces no error, only an unused texture.
- A cursor is missing from the menu: three mod cursors are already registered, the title collides, or
  `RegisterCursor` logged a reason.
- A cursor starts with the CD launcher instead of the custom weapon: the `startingWeapon` warning names the
  value; check that the plugin registering that weapon loads before `Mod98.Packs`.
- Music does not play: the zone name must be a vanilla `ZoneIDs` name or a zone registered before the pack
  loaded; the `RegisterZoneMusic` line names the rejected id.
- The manifest is ignored silently: `pack.json` must sit in the pack folder itself, not one level deeper.

The same replacements from C# are described in [Assets](./assets); the two calls the loader uses are in
[Pixels and textures](../api/api#pixels-and-textures).
