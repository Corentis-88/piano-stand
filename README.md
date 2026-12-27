# Piano Stand

[Open the songbook](https://corentis-88.github.io/piano-stand/)

Turn your phone sideways. Tap **Auto-scroll** for a three-second count-in and timed page turns. In landscape auto-scroll, the gold shading shows the current bar, with a preview of the next bar alongside it. This is a silent reader. The score follows a clock and cannot hear your performance.

- Swipe left or right, use the arrows, or tap a measure to reposition. The arrows move one bar at a time during landscape auto-scroll and one line at a time in manual mode.
- Use Pause and Resume to hold your place, the first-bar button to restart, and repeat to loop the song.
- On a portrait phone, use − and + to resize the notes, or tap the bottom-right percentage for a size slider. The default 60% fits two bars across. The magnifying glass switches between large notes and the previous size. This device remembers the size.
- Tap the metronome in portrait or the percentage in landscape to set auto-scroll speed. 100% follows the estimated timing of the supplied recording.
- Search the songbook by title or artist. Use the search button to open the first match.
- Open a PDF or photo from the songbook to read a local score. Files remain in the browser for this session. Imported pages scroll at a fixed adjustable rate.

## Scores

The Coldplay score transcribes the piano accompaniment from the supplied recording and leaves out the vocal line. Inner chord notes, sustain and rubato are approximate. The other scores are two-hand reductions with simplified vocals and condensed band parts. These scores have not been checked note by note by a pianist. The source recordings are not included.

- [Have Yourself a Merry Little Christmas · Coldplay](https://corentis-88.github.io/piano-stand/#christmas)
- [Have Yourself a Merry Little Christmas · Version 2](https://corentis-88.github.io/piano-stand/#christmas-v2) follows HDpiano Part 1 in A♭ major. Bars 1–8 cover the intro. Bars 9–13 cover the Verse 2 preview through the last audible chord. Auto-scroll skips the spoken lesson and repeated practice examples.
- [A Glorious Day · Embrace](https://corentis-88.github.io/piano-stand/#glory)
- [No. 1 Party Anthem · Arctic Monkeys](https://corentis-88.github.io/piano-stand/#party)
- [She’s the One · Robbie Williams](https://corentis-88.github.io/piano-stand/#one)
- [She Loves You · The Beatles](https://corentis-88.github.io/piano-stand/#loves)
- [Last Christmas · Wham!](https://corentis-88.github.io/piano-stand/#last-christmas)
- [Hey Jude · The Beatles](https://corentis-88.github.io/piano-stand/#hey-jude)

## Implementation

Static HTML, CSS and JavaScript. Serve this directory over HTTP, for example with `python -m http.server 8000`. The timing and layout data are in songs.js. Notation was engraved as SVG with Verovio. PDF.js and the DM Sans and Fraunces font licences are in assets. No analytics or upload service.

