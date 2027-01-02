# Mit kontrolcenter

A personal life tracker in Danish that looks like a glowing blue sci-fi control room. Log weight, workouts, sleep, water, mood, tasks, habits, your own counters and countdowns, by tapping or by typing a sentence (for example "trænet bryst 45 min" or "husk at ringe til tandlægen i morgen"), and see statistics over time. There is also a 16:9 TV mode.

- **3D body:** a holographic figure on the front page that you can drag to turn all the way round. The muscle groups you trained in the last days glow amber; tap a muscle to see when you last trained it.
- **Life areas (Liv):** areas such as education, career, sport or a hobby, each with projects and their tasks and a progress percentage. An area can instead be a wishlist with prices (for example clothes), showing what is left to buy.
- **Pets:** a dog or a cat with today's care (meals, walks, litter box, play) and reminders for deworming, flea treatment, vaccination and vet visits, plus a weight curve.

## Your data stays on your phone

Everything you log is saved only in your browser's own storage (`localStorage`) on the device you use. Nothing is sent to a server, there is no account and no tracking. The app is plain static files.

Because the data lives on the device:

- Each phone or browser has its own separate data.
- Clearing the browser's site data deletes it. Under **Mål og indstillinger** you can save a backup file and load it again, for example to move to a new phone.

## Put it on your phone

1. Deploy this repository on Vercel (New Project, import the repo, no settings needed: it is a static site with no build step).
2. Open the Vercel address on your phone.
   - **iPhone (Safari):** Share button, then "Føj til hjemmeskærm".
   - **Android (Chrome):** menu, then "Installer app" or "Føj til startskærm".
3. It now opens full screen like an app and also works without internet.

Note: on iPhone the app on the home screen has its own storage, separate from Safari, so log from the home screen icon.

The app also says this inside itself: a line at the bottom of every page ("Dine data bliver på denne enhed. Intet indsamles.") opens a short privacy statement. The only things fetched from the internet are the fonts (Google Fonts) and the 3D engine (three.js from unpkg.com); those services see an IP address like any website visit, but none of your data.

## Files

- `index.html`: the app.
- `body3d.js`: the 3D body (three.js).
- `manifest.webmanifest`, `icon*.png`, `icon.svg`: make it installable.
- `sw.js`: keeps the app working offline (it only stores the app's own files, never your data).
