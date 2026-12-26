# Hanzi Adventure - San San

Interactive Simplified Chinese handwriting game with 18 beginner characters.

## Run locally on macOS
1. Place this folder inside your sansantech directory.
2. In Terminal, change into the folder.
3. Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`.
4. Open http://127.0.0.1:8000 in Safari or Chrome. Stop the server with Ctrl-C.

Or run `./start.command` from the terminal. No npm installation is needed.

## Source files
- dist/index.html: game layout
- dist/styles.css: responsive styling
- dist/characters.js: 18 character models and stroke paths
- dist/app.js: handwriting feedback, progression, speech, and saved garden
- dist/scene.js: Three.js garden, plus Canvas fallback
- dist/vendor/: vendored Three.js (MIT license)
- San_San_Chinese_Writing_Workbook_01.pdf: nine printable lessons.

Progress is stored in the local browser; it is not synced between devices. Mandarin text-to-speech depends on an installed or available Chinese browser voice.
