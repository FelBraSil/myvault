# My Vault

All the files in this repository are CC0 (Public Domain).

Special thanks to sites like [OpenGameArt.org](https://opengameart.org/) for hosting and providing public domain art and audio.

## What is inside

`index.json` lists everything. Each entry has an `id`, a `name`, a `type` and a `url` relative to the vault:

| `type` | What it is | Folder |
| --- | --- | --- |
| `audio` | Music | `audio/` |
| `loop` | Songs for the music-loop library (`.lsong`) | `loops/` |
| `instrument` | Recorded instruments | `instruments/` |
| `sfx` | Sound effects, by `category` | `sfx/` |

### Instruments

- `notes`: the recordings, by the real MIDI note of each one (60 = middle C). A hit or a whisper has one recording, listed at the note that plays it untouched. An instrument with `"format": "soundfont"` has one `.sf3` file in `url` instead.
- `preview`: a few seconds to hear it.
- `plays`: the instrument of the music-loop library it is made for.

### Credits

Instruments and sound effects also have `author`, `license`, `source` and, when we edited the sound, `changes`. They are all CC0, so you do not have to credit anyone, but their authors deserve it. The same details are written inside every `.ogg` file.

`node tools/check-sounds.mjs` checks all of this, and runs before every publish.

## Looping music tracks (.mloop)

Music files in `audio/` can have a matching `.mloop` file in `mloops/`, made with the music-loop editor's "Audio tracks" tab. It holds the two loop timestamps (and optional volume, tempo and effects) so a game can play the track from the start, repeat the loop seamlessly, and then play the rest of the file as the outro.

To link one, add an `mloop` field to the track's entry in `index.json`, with the same URL encoding as `url`:

```json
{
  "id": "...",
  "name": "Alexander Ehlers - night_club_chill_100bpm",
  "type": "audio",
  "url": "audio/Alexander%20Ehlers%20-%20night_club_chill_100bpm.ogg",
  "mloop": "mloops/Alexander%20Ehlers%20-%20night_club_chill_100bpm.mloop"
}
```

Inside the `.mloop` file, `audio` is the vault-relative path of the track (`audio/...`). The music-loop editor marks linked tracks with a `.mloop` badge and opens them with their loop points.
