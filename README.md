# Mit kontrolcenter

A personal life tracker in Danish that looks like a glowing blue sci-fi control room. Log weight, workouts, sleep, water, mood, tasks, habits, your own counters and countdowns, by tapping or by typing a sentence (for example "trænet bryst 45 min" or "husk at ringe til tandlægen i morgen"), and see statistics over time. There is also a 16:9 TV mode.

- **3D body and pet:** an anatomical body (separate muscles, glossy black with blue rims) stands beside a realistic 3D model of your cat or dog. Drag to turn them; the muscle groups you trained in the last days glow amber. Tap the body for your body page (weight, sleep, training, recovery per muscle group; tap a muscle to see when you last trained it), or tap the pet for its page.
- **Pets:** pick the look that matches your cat or dog (eight cats including a kitten, four dogs) and your own fur colour (stripes and white patches stay). A kitten or puppy is shown smaller until it is a year old. Track today's care, reminders for deworming, flea treatment, vaccination and vet visits, the pet's **weight** over time ("Vej Mia", or type "Mia vejer 4,2"), and its **purchases and costs**: one-off costs such as neutering or an ID chip, and monthly costs such as food and litter, with what they mean for your bank balance.
- **Budget:** incomes (SU, salary) and expenses (rent, electricity, subscriptions) that come once, monthly, every 2, 3 or 6 months or yearly. "Gæt for mig" guesses how often from the name (electricity every 3 months, rent monthly, insurance yearly) or from when you logged the same thing before, and says what it guessed. Amounts that vary (a part-time salary) use the average of the last three months you wrote. Besides incomes and expenses there are **set-asides**: money moved each month to a savings or investment account, or into a reserved pot (for example cat food). Each post belongs to an account. The **projection** lets you pick any month up to a year ahead (arrows, slider or tapping a bar) and shows every account on its own (with an optional expected yearly return on investments and savings), the pots, and how your main account gets there: today + incomes − expenses − set-asides − transfers. It never changes your real balances.
- **Money (Liv › Økonomi):** bank and investment accounts (type the new balance when you like, and see the change and return), savings goals with how much to save per month, side hustles (for example casino offers: the balance on each site, "set to payout", money on its way, and everything paid out), and planned purchases such as a sofa, with what is left afterwards.
- **Life areas (Liv):** areas such as education, career, sport or a hobby, each with projects and their tasks and a progress percentage. An area can instead be a wishlist with prices (for example clothes), showing what is left to buy.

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

## Credits

- Anatomical body: human-muscle-rig © 2026 Robin Neubauer, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Adapted from BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/). Full notice in `models/body-NOTICE.md`.
- Cats and dogs: mint.gg (CC0), textures scaled down for phones.
- 3D engine: three.js (MIT).

## Files

- `index.html`: the app.
- `body3d.js`: the 3D scene (three.js).
- `models/`: the body, its muscle map and the pets.
- `manifest.webmanifest`, `icon*.png`, `icon.svg`: make it installable.
- `sw.js`: keeps the app working offline (it only stores the app's own files, never your data).
