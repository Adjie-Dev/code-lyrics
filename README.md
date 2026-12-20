# Code Lyrics

Synced Spotify lyrics shown as code being typed in an editor: a tilted 3D page, a camera that follows the cursor, older lines blurring out, a reflection under the active line, rainbow syntax colors, the odd red squiggle and a panic badge.

![Code Lyrics](docs/preview.png)

Every lyric line turns into code the same way each time:

```
Nobody calls for me                     ->  nobody.calls_for(me);
They already bored of me, but too bad   ->  they.already_bored_of(me).but(too_bad);
You could be my anchor, anchor          ->  you.could_be(my_anchor, anchor);
```

Every sung word stays, in order; nothing is added. Pick the language in the settings: Rust, JavaScript or Python.

Lyrics are fetched while the song plays, from Spotify's own lyrics and, when Spotify has none, from [LRCLIB](https://lrclib.net). Nothing is stored in this repository.

## Spotify desktop (Spicetify)

### From Marketplace

Open the Spicetify Marketplace in Spotify, search for **Code Lyrics** and install it.

### Manually

```
copy dist\spicetify\code-lyrics.js %APPDATA%\spicetify\Extensions\
spicetify config extensions code-lyrics.js
spicetify apply
```

To remove it: `spicetify config extensions code-lyrics.js-`, delete the file, then `spicetify apply`.

### Use

- Play a song and click the `<♪/>` button in the player bar, or press `Alt+Shift+L`.
- The lyrics fill the area between the top bar and the player bar, like Spotify's own lyrics view. In full screen they fill the screen.
- Close with the same button, the Close button at the top right, or `Esc`.
- The settings button next to Close sets the language, text size, camera tilt, whether the camera follows the cursor, blur on older lines, the reflection, and the compiler error effects.

## Chrome (open.spotify.com)

1. Open `chrome://extensions` and turn on Developer mode.
2. Click Load unpacked and pick the `dist/chrome` folder.
3. Open open.spotify.com, play a song and click the `<♪/>` button in the player bar, or press `Alt+Shift+L`.

The Chrome version uses LRCLIB lyrics. Settings are in the extension's popup and in the overlay.

## Build

```
npm install
npm test
npm run build
```

Output:

- `dist/spicetify/code-lyrics.js`: the Spicetify extension
- `dist/chrome/`: the Chrome extension
- `dist/dev/preview.html`: a local preview with sample lyrics (`?t=12.5` starts at a given second, `&language=python` picks the language)

## Layout

- `src/core/`: lyric parsing, the lyric to code converter, language dialects, the overlay renderer
- `src/spicetify/`: Spicetify adapter
- `src/chrome/`: Chrome adapter (page hook, content script, background worker, popup)
- `tests/`: `node:test` tests
