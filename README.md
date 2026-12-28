# Color by Number
A calm coloring game with 508 pictures in twelve categories and six looks: vibrant, dark ink, pastel, watercolor, pencil and fiber. Save your picture, or a blank numbered template, to your photos at any time.

Free. No ads, no purchases, no accounts, no servers. It works offline and your progress stays on your phone.

## Get it on a phone
- **Android 10 or newer:** open the latest run under **Actions > Apps**, download **ColorByNumber-android**, unzip it and open the APK. Pushing a tag such as `v1.0` also puts the APK on the Releases page.
- **iPhone (iOS 16 or newer):** needs a Mac with Xcode and Node 24. Run `npm ci && npx cap sync ios`, open `ios/App/App.xcodeproj`, choose your team under Signing, plug in the phone and press Run.

## Adding pictures
Draw them at the end of a file in `art/categories/`, then run `python3 art/build.py flowers` (needs Python and Playwright). Look over the sheet in `art/sheets/`. Leave the order of existing pictures alone, because it decides what unlocks when.

## Checks
- `npm test` goes through every picture: numbers, colors, tappable sizes and unlocking.
- `npm run test:screen` colors a whole picture in every category, then checks saving, Back, reopening and that every numbered area answers a tap.
- On GitHub, both apps are also built and played on a virtual phone, including saving to Photos.

## Layout
- `game/` the whole game, plain JavaScript with no build step. Serve this folder to play in a browser.
- `art/` the drawings the pictures are made from.
- `android/`, `ios/` the apps around the game (Capacitor).
- `test/`, `tools/` the checks above.

`android/app/sideload.keystore` only signs builds for your own devices, and its password is public. A Google Play release needs a separate private key that is never committed.

The Gabarito font is under the SIL Open Font License (`game/fonts/gabarito-LICENSE.txt`).

`python3 art/looks.py` redraws the home screen's previews after a change to `media.js` or `paint.js`.
