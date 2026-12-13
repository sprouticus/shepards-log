# Shepard's Log

A completionist tracker for **Mass Effect Legendary Edition**, built on Google Sheets and Google Apps Script. Your spreadsheet is the database. The app is a private web page that only you can open.

![ME3 dashboard](docs/screenshots/dashboard.jpg)

## What it does

- **Every mission, scan, collectible, upgrade and cabin item** for all three games: about 1,200 rows, each with what it is, how to get it, where it is and what to do. Missions are split into main missions, side missions and errands.
- **Missable warnings.** Tap the last story mission you finished on the timeline, and the app shows what's due before the next one and what you've already missed.
- **What you can miss inside a mission.** Mission notes flag side tasks hidden inside other missions (like Aria's couch on Omega), the loot to grab, and the decisions that matter later. Search finds them by name.
- **Scans you have to turn in** get two checkboxes, Scanned and Turned in, and only count as done when both are checked. Credit caches are listed too but don't count toward your percentage.
- **A story recap** of everything you've finished so far, with no spoilers for what's ahead.
- **Your choices.** Record big decisions (Virmire, the rachni, the Suicide Mission, the genophage and more) right on the mission where you make them. The recaps and war assets use them.
- **War assets for ME3.** The dashboard adds up your Total Military Strength from what you've done and chosen across all three games, and shows which endings it unlocks. A breakdown page lists every asset you have, can still get, or have missed.
- **Weapon levels.** ME3 weapons track levels I to X, capped at V on a first playthrough. Gear you've only partly levelled shows in amber.
- **Import your history.** Starting in ME2 or ME3? A short questionnaire records what happened in your earlier saves.
- **Endings** for each game, saved per playthrough.
- **A character sheet** for each Shepard, with a portrait you upload, dossier, service record and every choice from all three games in one section you can open and close.
- **Several playthroughs** side by side, each with its own progress.
- Works on desktop and phone. Add it to your home screen and it feels like an app.

| Missions | Scanning |
|---|---|
| ![Missions](docs/screenshots/missions.jpg) | ![Scanning](docs/screenshots/scanning.jpg) |
| **Character sheet** | **Import questionnaire** |
| ![Character sheet](docs/screenshots/character-sheet.jpg) | ![Questionnaire](docs/screenshots/import.jpg) |
| **War assets** | **Gear** |
| ![War assets](docs/screenshots/war-assets.jpg) | ![Gear](docs/screenshots/gear.jpg) |

## Get started

You need a Google account. Setup takes about 10 minutes, and no coding is needed.

- **Easiest:** [make a copy of the template spreadsheet](https://docs.google.com/spreadsheets/d/1OWYn_OKWTk7twTtPg3MHX0drKBD0p3TgwzX1Ppqd4fo/copy). It already has the code inside. Then follow **Part 3** of [SETUP.md](SETUP.md) to turn it into your app.
- **From the files in this repository:** follow [SETUP.md](SETUP.md) from the top. You'll upload one data file to Google Drive and paste in five code files.

## Use your own background images

Every screen has a space background. To use your own pictures, open the **Settings** tab in your spreadsheet and paste a link to an image next to the screen you want to change. See [Custom images](SETUP.md#custom-images).

## What's in this repository

| Folder | What's in it |
|---|---|
| `apps-script/` | The app: `Code.gs`, `Index.html`, `Styles.html`, `App.html` and `appsscript.json`. These get pasted into Apps Script. |
| `data/shepards-log-data.xlsx` | All the data in one file, ready to upload to Google Drive. |
| `data/csv/` | The same data as one CSV per tab, easy to read and compare on GitHub. |
| `images/` | The default background images. |
| `docs/` | Screenshots and notes for maintainers. |

## Fixing or adding data

The data lives in plain spreadsheet tabs, so you can fix a typo or add a row right in your own copy. The **About** tab explains every column. Two rules:

- Never change a row's **ID**. Your progress is matched by ID.
- Stage names in **Opens after** and **Due before** must match the **Stages** tab exactly.

Found a mistake? Open an issue or a pull request against the CSV in `data/csv/`.

## Credits

The checklist builds on u/CogWolf's **MELE Checklist**, which builds on u/_Teryx_'s **Galactic Checklists** and the **Mass Effect Wiki**. See [CREDITS.md](CREDITS.md) for every source and image credit.

## License

The code is released under the [MIT License](LICENSE). The game data comes from the community sources in [CREDITS.md](CREDITS.md) and isn't covered by that license.

Shepard's Log is a fan project. It isn't affiliated with or endorsed by BioWare or Electronic Arts. Mass Effect is a trademark of EA International (Studio and Publishing) Ltd.
