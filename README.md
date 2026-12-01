# Band website (GitHub Pages)

Fully static site: `index.html`, `css/style.css`, `js/main.js`. No build step.

## 1. Edit your details
Open `js/main.js` and fill in the `CONFIG` block: band name, contact, phone, email, social links, calendar ID, Drive gallery.
Then edit the text in `index.html` (the "Ko smo", lineup chips, repertoire) and the `<title>`/meta tags at the top.
Put photos in `images/` and reference them as `images/photo.jpg` (relative paths only, case-sensitive).

## 2. Bookings calendar (Google Calendar)
1. In the booking person's Google account, create a **new, dedicated calendar** (Other calendars -> Create new calendar). Never use the primary calendar.
2. Settings for that calendar -> Access permissions -> tick **Make available to public** and choose **See only free/busy (hide details)**.
3. Settings -> Integrate calendar -> copy the **Calendar ID** into `calendarId` in `js/main.js`.
4. Booked dates must be events **on that calendar**. Accepting an invite lands on the primary calendar, so create or move the event to the bookings calendar.

## 3. YouTube video carousel
Open `js/videos.js` and add one YouTube link per line (watch, youtu.be, shorts and embed links all work). Captions are fetched from YouTube automatically (the video title); to override one, use `{ url: "...", title: "..." }`. The Video section becomes a sliding carousel: it auto-advances, has previous/next and pause buttons, and pauses while a video plays or the mouse is over it. Thumbnails and titles load only as each slide gets close to view, and the YouTube player is created only when a thumbnail is clicked. Videos must allow embedding on YouTube.

## 4. Photo and video gallery (Google Drive folder)
The gallery lists every image and video in one Drive folder, newest first, loaded 12 at a time as the visitor scrolls down (nothing is requested until the gallery is near the screen). Adding a file to the folder is enough; no code changes.
1. Create a Drive folder, put photos, GIFs and video clips in it, then Share -> General access -> **Anyone with the link: Viewer**.
2. Copy the folder ID from its URL (`drive.google.com/drive/folders/<FOLDER_ID>`) into `driveFolderId` in `js/main.js`.
3. Create an API key: Google Cloud Console -> new project -> enable **Google Drive API** -> Credentials -> Create API key.
4. Restrict the key (it is visible in the page source, so this is required): **Application restrictions: Websites** with `https://USERNAME.github.io/*` (plus your custom domain if you add one), and **API restrictions: Google Drive API** only. Paste it into `driveApiKey`.
Notes: photos open in a lightbox, videos play in place via Drive's player, and GIFs stay animated. Drive is not a CDN, so very large or very popular galleries can be slow or rate-limited. Keep files reasonably small (videos under a minute work best).

## 5. Publish
1. Create a GitHub repo (public on the free plan). Name it `yourusername.github.io` for a user site, or anything for a project site.
2. Push these files to `main`:
   ```
   git init
   git add .
   git commit -m "Initial site"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPO.git
   git push -u origin main
   ```
3. Repo -> Settings -> Pages -> Deploy from a branch -> `main` / `(root)` -> Save.
4. After a minute or two the site is live at `https://USERNAME.github.io/` (or `/REPO/`).

## Custom domain (optional)
Add a file named `CNAME` containing just your domain (e.g. `www.example.com`), then set the DNS records GitHub lists under Settings -> Pages.

## Notes
- `.nojekyll` tells GitHub Pages to serve files as-is.
- Everything in this repo is public, so keep secrets out of it.
- Calendar IDs are not secret, but anyone with the ID can see what you shared publicly (free/busy only, if set as above).
