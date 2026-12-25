# Potion Belt website

Public website of the Minecraft mod **Potion Belt**: every item, tier, recipe, animation, mechanic, config option and supported version, in English, Português, Español, 中文, Deutsch, Français, 日本語 and हिन्दी.

- Website: https://the-steel-soul.github.io/potion-belt/
- Mod on CurseForge: https://www.curseforge.com/minecraft/mc-mods/potion-belt
- Support the creator: https://www.patreon.com/the_steel_soul

This repository holds only the website files. The source code of the mod is not here.

## How the site works

- The root page is always English. Each other language has its own folder: `/pt/`, `/es/`, `/zh/`, `/de/`, `/fr/`, `/ja/`, `/hi/`. The browser language is never used to choose one.
- The language picker and the "Made by a Brazilian" notice stay visible in the top bar.
- `template.html` is the page; `i18n.js` holds every text, one block per language; `app.js` runs the 3D views, HUD, wheel and tables; `config.js` holds the links.
- After editing `template.html` or `i18n.js`, run `python3 tools/build.py`. It writes `index.html` and every language folder, with the texts already in the HTML.
- `vendor/three.min.js` is three.js r128 (MIT, see `vendor/three-LICENSE.txt`).

Made by a Brazilian, The Steel Soul. All rights reserved.

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.

## More mods block

Keep `<script src="https://the-steel-soul.github.io/kit/more.js" defer></script>` in the head of every page. It shows the other mods before the footer. Texts and links live only in `kit/more.js`, in the main site repository.
