# Milsat Unplugged v2

Year-end team games for Milsat, played from everyone's phone.

**Activities:** Showdown (live quiz), Ground Truth (closest number wins), Emoji Decode, Desk Bingo (photo tiles, photos stay on the phone), This or That, Shoutouts wall, and a final podium with awards.

## Why the old site showed a server error

The page sends every request to `/.netlify/functions/api`. On the live site that address returns **404**, which means the backend function was never deployed. The page then tries to read the 404 page as game data and shows "The game could not read the server response."

This almost always happens when a site is deployed by **dragging a folder into Netlify Drop**. Drag-and-drop only uploads static files. It does not build or deploy functions, so the page goes live but the server behind it does not.

## Deploy (pick one)

### Option A: Netlify CLI (fastest, about 3 minutes)

```bash
cd milsat-unplugged
npm install
npx netlify login
npx netlify link        # choose your existing "milsatunplugged" site
npx netlify deploy --prod
```

### Option B: GitHub (best for ongoing edits)

1. Push this folder to a GitHub repo.
2. In Netlify: Site configuration > Build & deploy > Link repository, choose the repo.
3. Netlify reads `netlify.toml` automatically (publish folder `public`, functions in `netlify/functions`).
4. Every push redeploys both the page and the function.

### Check it worked

Open `https://milsatunplugged.netlify.app/.netlify/functions/api` in a browser.
You should see `{"ok":true,"service":"milsat-unplugged",...}`. If you see a 404 page, the function still is not deployed.

In the Netlify dashboard, the **Functions** tab should list `api`.

## How it works

- `public/index.html`: the whole app (Milsat logo, black, white and #2B7FFF blue, Raleway type).
- `public/engine.mjs`: game rules and scoring. Used by both the server and the in-browser preview.
- `netlify/functions/api.mjs`: the room server. Stores rooms in **Netlify Blobs**, so no database or keys are needed.
- Phones refresh the room every 1.5 seconds. A player who reloads keeps their name and score.

## Preview without a server

Add `?preview=1` to the URL (or open the page while the backend is down and tap "Open preview with demo players"). You host a room with five demo bots on your own device. Good for rehearsing before the event.

## Running the event

1. Host opens the site on a laptop connected to the projector and taps **Create room**.
2. Everyone else scans or types the six-character code on their phone.
3. Host launches each activity from the lobby and uses the bottom bar: **Reveal answer**, **Next**, **Lobby**.
4. Finish with **Show final standings** for the podium and awards.

## Editing questions

All questions live at the top of `public/engine.mjs` (`SHOWDOWN`, `ESTIMATE`, `EMOJI`, `THISTHAT`, `BINGO_POOL`). Edit, then redeploy.
