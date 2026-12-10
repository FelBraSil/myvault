# My Vault

All the files in this repository are CC0 (Public Domain).

Special thanks to sites like [OpenGameArt.org](https://opengameart.org/) for hosting and providing public domain art and audio.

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
