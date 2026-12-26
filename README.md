# Hanzi Adventure - San San

Interactive Simplified Chinese handwriting game with 18 beginner characters.

## Play online
Open https://sansantech.github.io/hanzi-adventure/ on a computer, tablet, or phone. Every push to `main` publishes the `dist` folder there.

## Run locally on macOS
From the project folder:

- `make start` opens the game at http://127.0.0.1:8000. It replaces any copy already running.
- `make stop` stops the game.
- `make status` shows whether the game is running.

You can also double-click `start.command`. It runs in its own window; press Ctrl-C there to stop. No npm installation is needed.

## How to play
- Trace a word to earn its first star. Each finished word adds its own gift to Bao's garden (日 brings the sun, 木 grows a tree).
- "Write it by myself" hides the lines and earns the second star.
- "Find it!" opens after every three new words. Finding a word on the first try earns the third star.
- After two misses, Bao shows the stroke. Tap anything in the garden to hear its word.
- "Pinyin ABC" opens a chart of the pinyin sounds and the four tones. Tap a tile to hear the sound and a picture word, then "Write it" to trace the letters.
- The panda button at the top chooses who talks: Panda, Teacher, Storyteller, or the computer's own voice.
- To start over, press and hold the button at the bottom of the page for two seconds.

## Source files
- serve.py: local server, started by make or start.command
- dist/index.html: game layout
- dist/styles.css: responsive styling
- dist/characters.js: 18 character models and stroke paths
- dist/words.js: picture, tip, and garden gift text for each word
- dist/strokes.js: stroke geometry and handwriting judging
- dist/audio.js: voices, recorded speech, and sound effects
- dist/lines.js: the English lines Bao says
- dist/voices/: recorded phrases, one folder per voice
- tools/record_voices.py: records the phrases listed by tools/phrases.mjs
- dist/quiz.js: the "Find it!" game
- dist/pinyin.js: the "Pinyin ABC" chart
- dist/board.js: the writing board shared by words and letters
- dist/letters.js: pinyin letter shapes
- dist/app.js: progression, stars, and saved progress
- dist/scene.js: Three.js garden and gifts, plus Canvas fallback
- dist/vendor/: vendored Three.js (MIT license)
- San_San_Chinese_Writing_Workbook_01.pdf: nine printable lessons.

Progress is stored in the browser for the exact address you open, so always use the same address. It is not synced between devices.

## Voices
The recordings were made with Qwen3-TTS (Apache 2.0). A phrase with no recording falls back to the voice built into the device.

After you add or change a spoken line, record the missing clips on an Apple Silicon Mac with Node.js and ffmpeg:

```
pip install mlx-audio==0.6.13
python tools/record_voices.py
```

The script skips clips that exist. To record a clip again, delete it first. The script checks the pitch of single Chinese characters, but a Chinese speaker must still listen to new clips.
