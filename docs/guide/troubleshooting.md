# Troubleshooting

## Mods stopped working after a game update

Steam restored `deps.json` and `runtimeconfig.json`, so the hook no longer runs. The game starts without
mods and prints no error. Extract the pack again.

## The game does not start after removing a mod

`save.dat` still holds that mod's item ids. Mod98 drops them while loading and writes
`save.dat.modcleanup.bak`.

## A mod is not loaded

Check the `[BepInDependency("mod98")]` attribute and check that the DLL is in `BepInEx/plugins/`. A mod that
bundles its own copy of `Mod98.dll` fails as well: two copies of one assembly break type identity.

## An icon is missing or garbage

Check the log. `RegisterWeapon` and `RegisterPassive` return `false` when the `Texture` file is missing,
unreadable or not 36x36 (weapons) or 32x32 (passives); the log names the type and the path. Paths resolve
next to the DLL, so a mod that shipped its assets in another folder finds no file.

`ModProjectile` falls back to the 36x36 cursor sprite and logs an error when its texture cannot be loaded.
`ModItemDrop` falls back to the 48x48 vanilla item cell and logs a warning; a missing drop texture is only
information.

The manual calls behave as before: `RegisterWeaponIcon` and `RegisterPassiveIcon` return `-1` and log the
reason when `pixels` is null, `width` or `height` differs from the cell, `pixels` holds fewer than
`width * height` entries, or the atlas was already built. That last case prints
`register icons during Load()`.

## Where is the API documentation?

`BepInEx/plugins/Mod98.xml`. The IDE shows descriptions on hover.
