# WebAudio Oscilloscope

WebAudio API oscilloscope experiment for audio playback and waveform visualization.

This project is designed to be:
- mobile-friendly
- Safari-friendly
- easy to drop into a larger `/lab/oscilloscope` section later
- easy to point at audio files stored in an `aud/` folder

## Features

- HTML5 audio playback
- WebAudio `AnalyserNode` oscilloscope waveform
- responsive canvas
- user-gesture-safe AudioContext startup for Safari / iOS
- simple audio file picker

## Project Structure

```text
index.html
css/app.css
js/app.js
```

## Usage

1. Place one or more audio files in an `aud/` folder next to `index.html`
2. Open `index.html` in a browser, or better:
3. Serve locally:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Notes

- The oscilloscope starts after a user gesture so it behaves better in Safari.
- This starter does not hardcode your media list into JavaScript; you can update the `<select>` options manually now, or wire it later to a manifest.

## Future Enhancements

- integrate with site-wide media manifest
- switch between oscilloscope and frequency bars
- add autoplay of next track
- add theme/background controls
