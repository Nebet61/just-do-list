# Just-do list

A cozy, minimal to-do app for Windows. One list, a few coloured areas, and nothing else in the way.

![Just-do list icon](build/icon.png)

It's a single **~2.6 MB** `.exe`. It runs on WebView2, the engine Windows already includes for Edge (built into Windows 11 and almost every Windows 10 PC), through [Neutralinojs](https://neutralino.js.org). There's no bundled browser, so it starts fast and uses little memory.

## Features

- **Areas**: up to 4 colour-coded areas (for example Art, Games, Life). Switch between them from the pill at the top, with `1`–`5`, or with `←` `→`.
- **Quick add**: type straight into the bar and use short codes:
  - `#games` puts the task in an area
  - `@project` groups it under a project
  - `^today` `^tom` `^fri` `^24/12` gives it a date
  - `^daily` `^weekly` makes it repeat
  - `!` stars it and pins it to the top
- **Dailies and weeklies** uncheck themselves at a reset hour you choose (04:00 by default, so late nights still count as the same day).
- **Steps and notes** on every task.
- **Drag to reorder.** While you drag, a bin appears in the corner for deleting.
- **Done list, undo and search** (`/`).
- **Your data stays on your PC**, in one JSON file (Settings → *Show the file*). A copy of the previous save sits next to it, and Settings can copy or restore a full backup.

## Install

Download `Just-do-list.exe` from the [Releases](../../releases) page, put it in a folder of its own (for example `Documents\Just-do list`), and run it.

Windows SmartScreen may warn you because the app isn't code-signed. Click **More info → Run anyway**.

Your tasks are stored at `%APPDATA%\Just-do list\just-do-list-data.json`.

## Run from source

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run setup    # downloads the Neutralinojs runtime and client library
npm start        # run the app
npm run build    # build dist/Just-do-list.exe
```

## Project layout

```
neutralino.config.json   Window, permissions and runtime version
resources/index.html     The whole app: HTML, CSS and JavaScript in one file
resources/js/store.js    Saves the list to a JSON file through Neutralino's filesystem API
resources/fonts/         Fredoka and Nunito (SIL Open Font License), bundled for offline use
build/                   App icon
scripts/                 Regenerates index.html from the web version; sets the .exe icon and details
```

The app is plain HTML, CSS and JavaScript with no framework. It saves through `window.stationStore` (from `store.js`). Opened in a normal browser, it falls back to `localStorage`.

## Licence

[MIT](LICENSE). The bundled fonts are under the SIL Open Font License 1.1 (see `resources/fonts/`). Neutralinojs is MIT-licensed.
