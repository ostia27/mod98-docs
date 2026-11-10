---
layout: home

hero:
  name: Mod98
  text: Modding API for Desktop Survivors 98
  tagline: A BepInEx 6 plugin that exposes Mod98.Api to mods.
  actions:
    - theme: brand
      text: Get started
      link: /guide/install
    - theme: alt
      text: API
      link: /api/api

features:
  - title: Weapons and passives
    details: Subclass ModWeapon or ModPassive and supply a texture; Mod98 assigns the item id and icon slot.
  - title: Projectiles
    details: ModProjectile turns a horizontal PNG strip into an animated projectile sprite.
  - title: Enemies and drops
    details: An enemy takes a 48x48 or 192x48 texture; an item drop uses the passive icon atlas with a vanilla fallback.
  - title: Assets
    details: Replace sprites and sounds, load PNG and WAV files, or give a zone its own OGG music.
  - title: Packs
    details: Turn a folder of assets into sprite and sound replacements, zone music and extra cursors, without C#.
