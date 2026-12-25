# Enchanted Creatures Adventure

A 3D adventure game for children aged 7 to 12, played on a phone or tablet, sideways or upright (**Menu > View**). Level one: Sarah looks for Sunset, her magical pet, through a forest maze, past a three-headed beast, and on by farm, café and palace to a chase through the sky.

Created by ShelGeek. Free to play, no account, and nothing is sent anywhere: progress is saved on the device.

## Play
Open the page in a phone or tablet browser. In Chrome, **Menu > Install the game** puts it on the home screen, where it opens full screen and offline.

## How it is made
Plain JavaScript modules and three.js. There is no build step: any web server that serves this folder runs the game.

- `js/data/levels.js`: heroes, pets, villains, levels, and all the numbers to tune.
- `js/data/lines.js`: every spoken line.
- `js/places/`: one file for each place. To add one, put it there, name it in `PLACES` in `js/main.js`, and add it to the level's list of places.
- `js/engine.js`: light and the Low, Medium and High graphics settings. `js/view.js`: cameras, with their own set for the upright view (`TALL`, and `tall:` beside a place's fixed cameras). Every place opens with its own camera: `open` in its file, or the first of its `views`. What the player picks with the camera button stays until the next place. `js/player.js`: walking and jumping. `js/mazegen.js`: the maze.
- `sw.js`: keeps the whole game on the device for playing offline.

## Making a new version
Change the files, then run `node tools/release.mjs 1.0.1` with the new version number, and commit. It writes the number on the title screen and in the offline store, and the list of files, so players get the new version and download only what changed. Without this step, players who already have the game keep the old one.

## Credits
See [CREDITS.md](CREDITS.md).
