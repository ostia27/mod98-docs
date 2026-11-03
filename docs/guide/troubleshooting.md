# Troubleshooting

**Mods stopped working after a game update.**
Steam restored `deps.json` and `runtimeconfig.json`, so the hook no longer runs. The game starts without
mods and prints no error. Extract the pack again.

**The game does not start after removing a mod.**
`save.dat` still holds that mod's item ids. Mod98 drops them while loading and writes
`save.dat.modcleanup.bak`.

**A mod is not loaded.**
Check the `[BepInDependency("mod98")]` attribute, check that the DLL is in `BepInEx/plugins/`, and check that
the mod does not bundle its own copy of `Mod98.dll` — two copies of one assembly break type identity.

**An icon is missing or garbage.**
It was registered after the atlas was built. Register icons in `Load()`; the log says
`register icons during Load()`.

**Where is the API documentation?**
`BepInEx/plugins/Mod98.xml`. The IDE reads it and shows descriptions on hover.
