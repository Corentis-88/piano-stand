# Piano Stand

[Open the songbook](https://corentis-88.github.io/piano-stand/)

Turn your phone sideways. Tap **Auto-scroll** for a three-second count-in and timed page turns. In landscape auto-scroll, the gold shading shows the current bar, with a preview of the next bar alongside it. This is a silent reader. The score follows a clock and cannot hear your performance.

- Swipe left or right, use the arrows, or tap a measure to reposition. The arrows move one bar at a time during landscape auto-scroll and one line at a time in manual mode.
- Use Pause and Resume to hold your place, the first-bar button to restart, and repeat to loop the song.
- Tap the percentage to change the speed. 100% is the estimated timing of the supplied recording. The plus and minus buttons change it by five percentage points.
- Open a PDF or photo from the songbook to read a local score. Files remain in the browser for this session. Imported pages scroll at a fixed adjustable rate.

## Scores

These are approximate two-hand reductions made from supplied recordings. Vocal pitches and rhythms are simplified, registers adjusted and band parts condensed. They have not been checked note by note by a pianist. The source recordings are not included.

- [Have Yourself a Merry Little Christmas · Coldplay](https://corentis-88.github.io/piano-stand/#christmas)
- [A Glorious Day · Embrace](https://corentis-88.github.io/piano-stand/#glory)
- [No. 1 Party Anthem · Arctic Monkeys](https://corentis-88.github.io/piano-stand/#party)
- [She’s the One · Robbie Williams](https://corentis-88.github.io/piano-stand/#one)
- [She Loves You · The Beatles](https://corentis-88.github.io/piano-stand/#loves)
- [Last Christmas · Wham!](https://corentis-88.github.io/piano-stand/#last-christmas)
- [Hey Jude · The Beatles](https://corentis-88.github.io/piano-stand/#hey-jude)

## Implementation

Static HTML, CSS and JavaScript. Serve this directory over HTTP, for example with `python -m http.server 8000`. The timing and layout data are in songs.js. Notation was engraved as SVG with Verovio. PDF.js and the DM Sans and Fraunces font licences are in assets. No analytics or upload service.

