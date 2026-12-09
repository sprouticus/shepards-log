# Publishing checklist (for the maintainer)

Things to do once before making the repository public, and again for each release.

## Before the first push

1. **GitHub name is set.** `apps-script/Code.gs` points to `sprouticus/shepards-log`, both in the link at the top and in `IMAGE_BASE`, where the default background images load from. If you ever rename the repository, change both.
2. **Image credits are done.** All seven backgrounds come from NASA's [Cosmic Desktop & Phone Wallpapers](https://svs.gsfc.nasa.gov/14866/) page, and `CREDITS.md` and the app's About screen use the credits printed there.
3. **Check with u/CogWolf** that publishing data built on the MELE Checklist is OK. The credit is in `CREDITS.md`, the README and the About tab either way.

## The template spreadsheet

The template is the one-click option in the README. People copy it and get the data and the code together.

- **Template:** "Mass Effect LE Tracker (Make a Copy)" in your Drive. Its copy link is in the README.
- **What's in it:** only the About, Stages, Choices, Settings, ME1, ME2 and ME3 tabs, copied from your master sheet. No Runs, Run, Portraits or backup tabs, no Settings images, and no protected ranges (protections list the owner's email).
- **Code:** paste the files from `apps-script/` into the template's Apps Script, the same way as SETUP.md Part 2. Don't deploy it. Each person deploys their own copy.
- **Sharing:** **Share**, then "General access": **Anyone with the link**, role **Viewer**. The README link ends in `/copy`, which gives people a **Make a copy** button.

## Each release

- Copy any data fixes from your spreadsheet into `data/`: export each tab with **File**, then **Download**, then **Comma-separated values**, and save it over the matching file in `data/csv/`. Then rebuild `data/shepards-log-data.xlsx` the same way (**File**, then **Download**, then **Microsoft Excel**), after deleting your personal tabs from a copy.
- Update the template too: paste the updated code into its Apps Script, and copy any data fixes into its tabs.
- Never commit anything from your Runs, Run or Portraits tabs. They hold your personal playthroughs and portraits.
