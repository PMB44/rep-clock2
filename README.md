# Rep Clock

A dependency-free browser timer. Double-click `workout-timer.html` to run it. No sign-in, build, or internet connection is required. To edit it, open the HTML file in a text editor; the CSS, timer engine and controls are all in that file.

## Use it

- **HIIT:** 8 rounds of 40-second work, with 20-second breaks between rounds.
- **Tabata:** 8 rounds of 20-second work, with 10-second breaks between rounds (about 4 minutes).
- **Lift rest:** one 90-second countdown; press **Start again** for the next set.
- **Bike:** a 2-minute warm-up, 8 work intervals with recovery between them, and a 2-minute cool-down.

Change any duration or the number of rounds before starting. Zero skips an individual phase. There is no extra recovery after the final work round; use the cool-down field if you want one. Pause, resume, skip or reset during a session. Space starts or pauses when focus is outside a control.

## Put it on your iPhone

The phone has to load the page from a web address; opening the file from Files or AirDrop only shows a preview. GitHub Pages hosts it for free over HTTPS:

1. Sign in at github.com and go to **github.com/new**. Name the repository `rep-clock`, set it to **Public**, and click **Create repository**.
2. On the new repository's page, click **uploading an existing file**.
3. In Finder, open the `Rep-Clock-Starter` folder, select **all the files inside it** (Cmd+A), and drag them onto the upload area. Drag the files, not the folder, so they land at the top level.
4. Click **Commit changes**.
5. Open the repository's **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose **main** and **/ (root)**, and click **Save**.
6. Wait a minute or two, then refresh that page. It shows your link: `https://YOUR-USERNAME.github.io/rep-clock/`.
7. On the iPhone, open that link in **Safari**, tap **Share → Add to Home Screen → Add**. The Rep Clock icon appears on your Home Screen.

To update later, upload the changed file to the repository the same way; the site refreshes within a couple of minutes.

## Lock screen

With **Lock screen controls** on (the default), the running timer appears in the phone's lock screen **Now Playing** panel, and on macOS in the menu bar's Now Playing control. It shows the phase and time left (for example `Work · 00:32`), the round and next phase, a progress bar for the current phase, and play/pause and skip (next track) buttons that control the timer.

How it works: browsers only let web pages appear on the lock screen as media. So the page plays a looping, inaudible audio clip it generates itself, and uses the [Media Session API](https://developer.mozilla.org/docs/Web/API/Media_Session_API) to write the timer into the track title once a second. No audio file or network access is needed.

Notes:
- Press **Start** on the page first. Browsers only start audio after a tap.
- The page must stay open in a tab. If the phone closes the tab, the controls disappear.
- The time on the lock screen updates once a second while the page runs. If the phone throttles the page, the progress bar keeps moving but the title may lag. The timer catches up when you return.
- Supported: iOS Safari 15+, Android Chrome and desktop Chrome, Edge and Safari. If the browser has no Media Session support, the toggle is greyed out.
- A true lock-screen widget (an iOS Live Activity or an Android ongoing notification) needs a native app; a web page can't create one.

## How the code works

- **`buildPlan()`** turns the settings into a list of timed phases. Edit `presets` to change the defaults.
- **`advance()`** uses a browser clock and phase deadlines instead of counting callback ticks. A delayed callback can advance over multiple expired phases without stretching the workout.
- **Controls** update the visible timer, play short Web Audio phase cues and request a screen wake lock where the browser allows it.
- **Lock screen** code (`startMedia()`, `syncMedia()`, `setupMediaHandlers()`) builds a quiet WAV loop in memory, mirrors the timer state into `navigator.mediaSession` and maps the lock screen buttons to the same actions as the on-page controls.
- **Storage** is local to the browser when available. Settings can persist; an in-progress timer does not survive a page reload.

## Browser limits

A phone may suspend tabs or audio when locked or in the background. With lock screen controls on, the playing media usually keeps the page alive, and phase beeps are attempted while locked, but no browser guarantees them. The timer catches up after delayed callbacks while the page is alive. Keep the page open and visible. Wake lock typically requires HTTPS or localhost and may not work when opening a file directly. To serve the file locally on a computer with Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open `http://localhost:8000/workout-timer.html`.

## Run tests

With Node installed, run `node --test timer.test.cjs`. There are no packages to install.
