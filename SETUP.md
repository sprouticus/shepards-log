# Set up Shepard's Log

About 10 minutes. You need a Google account and a computer. A phone is too fiddly for setup, but works great for using the app afterward.

There are two ways to start:

- **Copied the template spreadsheet?** It already has the data and the code. Skip to [Part 3](#part-3-turn-it-into-an-app).
- **Starting from this repository?** Do every part, in order.

---

## Part 1: Put the data in Google Sheets

1. On GitHub, open `data/shepards-log-data.xlsx` and click **Download raw file** (the download arrow at the top right of the file view).
2. Go to [drive.google.com](https://drive.google.com). Click **+ New** (top left), then **File upload**, and pick the file you just downloaded.
3. When it finishes uploading, double-click it in Drive. It opens in Google Sheets.
4. In the menu at the top, click **File**, then **Save as Google Sheets**. A new tab opens with a real Google Sheet. **Use this one from now on.** You can delete the uploaded `.xlsx` file from Drive.
5. Optional: rename the sheet (click its name at the top left), for example "Shepard's Log".

You should see these tabs along the bottom: **About, Stages, Choices, Settings, ME1, ME2, ME3**.

## Part 2: Add the code

1. In your Google Sheet, click **Extensions**, then **Apps Script**. A code editor opens in a new tab.
2. On the left, under **Files**, there's a file called `Code.gs`. Click it, select everything in it and delete it. Then paste in everything from `apps-script/Code.gs` in this repository.
3. Next to **Files**, click the **+** and choose **HTML**. Type `Index` and press Enter. Apps Script adds `.html` for you. Delete what's in the new file and paste in `apps-script/Index.html`.
4. Do the same twice more:
   - an HTML file named `Styles`, with `apps-script/Styles.html` pasted in
   - an HTML file named `App`, with `apps-script/App.html` pasted in
5. On the far left, click the gear icon (**Project Settings**). Check the box **Show "appsscript.json" manifest file in editor**.
6. Click the `< >` icon (**Editor**) on the far left to go back. Open `appsscript.json`, delete what's in it, and paste in `apps-script/appsscript.json`.
7. Optional: in `appsscript.json`, change `"America/Denver"` to your own time zone, for example `"Europe/London"` or `"America/New_York"`. This only changes how start dates are shown.
8. Press **Cmd + S** (Mac) or **Ctrl + S** (Windows) to save. Each file's name should lose its dot when it's saved.

**Tip:** To copy a file from GitHub, open it and click the **Copy raw file** button (two overlapping squares) at the top right of the file view.

## Part 3: Turn it into an app

1. Go back to your Google Sheet tab and reload the page. After a few seconds, a **Shepard's Log** menu appears at the top, next to **Help**.
2. Click **Shepard's Log**, then **Check setup**.
3. The first time, Google asks for permission:
   - Click **Continue** and pick your Google account.
   - You'll see "Google hasn't verified this app". That's because the script is your own copy, not something from a store. Click **Advanced**, then **Go to (your project name) (unsafe)**, then **Allow**.
   - The script can only see **this one spreadsheet** and show a menu inside it. It can't see the rest of your Drive.
4. Click **Shepard's Log**, then **Check setup** again. A box lists every tab with a ✓. It creates the **Runs** and **Settings** tabs if they're missing.
5. Go to the Apps Script tab. At the top right, click **Deploy**, then **New deployment**.
6. Next to "Select type", click the gear and choose **Web app**.
7. Leave **Execute as: Me** and **Who has access: Only myself** as they are. Click **Deploy**.
8. Copy the **Web app URL**. That's your app. Bookmark it.
   - On iPhone: open the link in Safari, tap **Share**, then **Add to Home Screen**.
   - On Android: open the link in Chrome, tap **⋮**, then **Add to Home screen**.

## Part 4: Play

Open your app link and tap **Start a new playthrough**. Pick your Shepard's name, class, background and which games you're playing.

- **Starting in ME2 or ME3?** A banner on the dashboard offers a short questionnaire about your earlier saves. Your recaps and character sheet use the answers.
- **Tap the last story mission you finished** on the timeline. That's what powers the "due" and "missed" warnings.
- **Check things off** on the Missions, Scanning, Gear and Items tabs.
- **Your Shepard** tab is the character sheet. Upload a screenshot of your Shepard for the portrait.

Everything saves to your spreadsheet as you go. You'll see a **Runs** tab, plus one **Run** tab per playthrough.

---

## Custom images

Each screen has its own background picture. To change one:

1. Open your spreadsheet and click the **Settings** tab.
2. Find the row for the screen you want (for example `image.me2` is the Mass Effect 2 dashboard).
3. In the **Image** column, paste one of these:
   - **A link to an image** that starts with `https://` and ends in `.jpg`, `.png` or `.webp`. Images from GitHub, Imgur and most image hosts work.
   - **A Google Drive image.** In Drive, right-click the image, choose **Share**, then **Share**. Under "General access", change it to **Anyone with the link**. Click **Copy link**. Paste only the long ID from the middle of the link, the part between `/d/` and `/view`.
4. Reload the app.

Leave a cell blank to go back to the default picture. Dark, wide images (about 1600 pixels across) work best, because the app dims them behind the text.

## Updating

**New code:** paste the new versions of the files into Apps Script and save. Then click **Deploy**, then **Manage deployments**, click the pencil icon, choose **Version: New version** and click **Deploy**. Your link stays the same.

If your app still shows the old version after that, make a brand-new deployment instead (**Deploy**, then **New deployment**) and use its new link.

**New data:** to replace one tab with a newer version, for example ME2:

1. Download `data/csv/ME2.csv` from this repository.
2. In your spreadsheet, click the **ME2** tab. Click **File**, then **Import**, then **Upload**, and pick the CSV file.
3. Choose **Replace current sheet** and click **Import data**.

Your checkmarks are safe. They live in your Run tabs and are matched by ID.

## If something goes wrong

- **No Shepard's Log menu:** reload the spreadsheet and wait a few seconds. If it still doesn't appear, open Apps Script and check that `Code.gs` saved.
- **Check setup says a tab is missing:** the data didn't import. Redo Part 1, or rename the tab so it matches exactly (`ME1`, not `ME 1`).
- **Blank backgrounds:** the default images load from GitHub. If your network blocks that, use your own pictures from the **Settings** tab.
- **"You need access":** you're signed into a different Google account in that browser. Open the app link in the browser where you're signed into the account that owns the spreadsheet.

## For developers

You can use [clasp](https://github.com/google/clasp) to push the `apps-script/` folder to your sheet's script project. Run `clasp clone <scriptId> --rootDir apps-script` once, then `clasp push` after each change. Don't commit your `.clasp.json`, since it names your personal script. It's already in `.gitignore`.

### Auto-deploy from GitHub

If you keep your own copy of this repository on GitHub, it can update your app every time you push. The workflow in `.github/workflows/deploy.yml` runs whenever a push to `main` changes something in `apps-script/`. It sends the code to your script and updates your existing web app deployment, so your link stays the same.

You need to do Parts 1 to 3 first, so you have a sheet, a script and a web app.

**1. Turn on the Apps Script API.** Go to [script.google.com/home/usersettings](https://script.google.com/home/usersettings) and switch **Google Apps Script API** to **On**.

**2. Log in with clasp on your computer.**

```
npm install -g @google/clasp
clasp login
```

A browser tab opens. Sign in with the Google account that owns your spreadsheet and click **Allow**. If it opens the wrong browser or account, copy the link from the terminal and paste it into the right browser instead.

**3. Find your three values.**

- **Your login:** on a Mac, run `cat ~/.clasprc.json | pbcopy` to copy it. On Windows, open `.clasprc.json` in your user folder and copy everything in it.
- **Script ID:** in Apps Script, click the gear icon (**Project Settings**). Under **IDs**, copy the **Script ID**.
- **Deployment ID:** in Apps Script, click **Deploy**, then **Manage deployments**. Click your web app and copy the **Deployment ID** (it starts with `AKfy`).

**4. Add them to GitHub as secrets.** In your repository on GitHub, click **Settings**, then **Secrets and variables**, then **Actions**. Click **New repository secret** three times:

| Name | Value |
|---|---|
| `CLASPRC_JSON` | your login |
| `SCRIPT_ID` | your Script ID |
| `DEPLOYMENT_ID` | your Deployment ID |

**5. Turn on Actions.** If you forked the repository, open the **Actions** tab and click the button to enable workflows. GitHub turns them off on forks.

**6. Test it.** In the **Actions** tab, click **Deploy to Apps Script** on the left, then **Run workflow**. Wait for a green check.

From then on, push changes to `apps-script/` and your app updates in about a minute. Two things to know:

- **Edit in the repository, not in the Apps Script editor.** Each deploy replaces the online code with what's in `apps-script/`, so edits made only in the browser get overwritten.
- **If a run fails with "invalid_grant" or "unauthorized",** your Google login expired or was revoked. Run `clasp login` again and replace the `CLASPRC_JSON` secret with the new contents.
