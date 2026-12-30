// Tunes everybody knew in 1912, written out: what the band plays in the amphitheatre, the organs at the carousel and the rink, the piano in the picture hall.
// All of them are long out of copyright; where the notation comes from is told on the sources page. The march and the middle of the galop are new, in the old style.
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** The key of a note: C4 is 60. */
export const midi = (n) => STEP[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + 12 * (+n.slice(-1) + 1);
export const hertz = (m) => 440 * 2 ** ((m - 69) / 12);
/** 'C5:2 D5 R' becomes [[start, length, key], …]; a rest has no key. The bars are only there for the reader. */
export const line = (s) => { let t = 0; return s.trim().split(/[\s|]+/).map(q => { const [n, d = 1] = q.split(':'), o = [t, +d, n === 'R' ? null : midi(n)]; t += +d; return o; }); };
const KIND = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 10] }, bass = (pc) => 31 + (pc + 5) % 12;
/** A chord by its name: its notes round about middle C, and its root and its fifth in the bass. */
export const chord = (n) => { const m = /^([A-G][#b]?)(m|7|)$/.exec(n), r = midi(m[1] + '4') % 12; return { up: KIND[m[2]].map(k => 55 + (r + k + 5) % 12).sort((a, b) => a - b), root: bass(r), fifth: bass(r + 7) }; };
/** Several pieces one after the other. */
export const chain = (...l) => { const o = { ...l[0], m: [], ch: [] }; for (const p of l) { const at = o.ch.length * o.bar; for (const [t, d, n] of p.m) o.m.push([at + t, d, n]); o.ch.push(...p.ch); } return o; };
/** bar: how many units to a bar; e: seconds to a unit; a bar has one chord, or two for its halves. */
const piece = (bar, e, m, ch) => ({ bar, e, m: line(m), ch: ch.split(' ') });

// ---- waltzes ---------------------------------------------------------------------------------------------
/** Von Tilzer 1908; Dacre 1892. */
export const BALL = piece(3, .355, 'C5:2 C6 | A5 G5 E5 | G5:3 | D5:3 | C5:2 C6 | A5 G5 E5 | G5:6 | A5 G#5 A5 | E5 F5 G5 | A5:2 F5 | D5:3 | A5:2 A5 | A5 B5 C6 | D6 B5 A5 | G5 E5 D5 | C5:2 C6 | A5 G5 E5 | G5:3 | D5:2 D5 | C5:2 D5 | E5 F5 G5 | A5:3 | A5 A5 B5 | C6:3 | C6:3 | C6 B5 A5 | G5 F#5 G5 | A5:3 | B5:3 | C6:5 R:1', 'C C G G C C G G A7 A7 Dm Dm D7 D7 G G C C G G C C F F F F C A7 D7 G C C');
export const DAISY = piece(3, .355, 'G5:3 | E5:3 | C5:3 | G4:3 | A4 B4 C5 | A4:2 C5 | G4:6 | D5:3 | G5:3 | E5:3 | C5:3 | A4 B4 C5 | D5:2 E5 | D5:5 E5 | F5 E5 D5 | G5:2 E5 | D5 C5:4 D5 | E5:2 C5 | A4:2 C5 | A4 G4:4 G4 | C5:2 E5 | D5:2 G4 | C5:2 E5 | D5 E5 F5 | G5 E5 C5 | D5:2 G4 | C5:5 R:1', 'C C C C F F C C G G C C D7 D7 G G G C C C C F C C C G C G C G C C');
/** “Over the Waves”, Juventino Rosas, 1888: three of its strains. */
export const WAVES = [
  piece(3, .36, 'B3:3 A#3 B3 D4 | G4:4 F#4 G4 | A4 G4 F#4 G4 B3 D4 | F#4:3 R:3 | C4:3 B3 C4 D4 | F#4:4 E#4 F#4 | G4 F#4 E#4 F#4 C4 F#4 | B3:3 R:3 | B3:3 A#3 B3 D4 | G4:4 F#4 G4 | A4 G4 F#4 G4 B3 D4 | E4:3 R:3 | E4:3 A4 C5 E5 | D5:4 C5 B4 | A4 G4 F#4 E4 F#4 A4 | G4:3 R:3', 'G G G G G G D7 D7 Am Am D7 D7 D7 D7 G G G G G G G G C C Am Am G G D7 D7 G G'),
  piece(3, .36, 'B4 A#4 B4 G5 F#5:1.5 E5:.5 | G5:4 F#5 E5 | B4 A#4 B4 E5 D5:1.5 C5:.5 | F#4:3 R:3 | F#4 E#4 F#4 E5 D5:1.5 C#5:.5 | E5:4 D5 C5 | F#4 E#4 F#4 C5 B4 A4 | G4:3 R:3 | B4 A#4 B4 G5 F#5:1.5 E5:.5 | G5:4 F#5 E5 | B4 A#4 B4 E5 D5:1.5 C5:.5 | E4:3 R:3 | E4 D#4 E4 C5 B4 A4 | G4:4 F#4 E#4 | F#4 A4 C5 E5:2 D5 | G4:3 R:3', 'G G G G G G D7 D7 D7 D7 D7 D7 D7 D7 G G G G G G E7 E7 Am Am Am Am G G D7 D7 G G'),
  piece(3, .36, 'F#4:2 A4:2 B4:2 | C#5:2 D5:2 B4:2 | C#5:2 D5:2 B4:2 | C#5:3 R:3 | C#5:2 D5:2 D#5:2 | F#5:2 E5:2 D5:2 | C#5 B4 B4:2 C#5:2 | A4:3 R:3 | F#4:2 A4:2 B4:2 | C#5:2 D5:2 B4:2 | C#5:2 D5:2 B4:2 | C#5:3 R:3 | C#5:2 E5:2 A5:2 | A5:2 E5:2 C#5:2 | C#5:2 B4:2 E4:2 | A4:3 R:3', 'D D D D D D A7 A7 A7 A7 A7 A7 A7 A7 D D D D D D D D A A A A A A E7 E7 A A'),
];
/** “In the Good Old Summer Time”, George Evans, 1902: the end of the verse, and the chorus. Counted in eighths. */
export const SUMMER = [
  piece(6, .19, 'D5:2 B4:4 | D5:4 G5:2 | B5:8 A5:2 G5:2 | G5:2 A5:4 | G5:4 E5:2 | D5:8 R:2 D5:2', 'G G G G C C G D7'),
  piece(6, .19, 'B4:4 D5:2 | G5:4 A5:2 | B5:4 A5:2 | G5:6 | A5:4 B5:2 | A5:4 B5:2 | A5:8 R:2 D5:2 | B4:4 D5:2 | G5:4 A5:2 | B5:4 A5:2 | G5:4 G5:2 | G5:4 A5:2 | G5:2 E5:2 G5:2 | D5:8 R:2 D5:2 | B4:4 D5:2 | G5:2 A5:4 | B5:4 A5:2 | G5:4 D5:2 | E5:2 G5:4 | G5:4 A5:2 | G5:8 R:4', 'G G G G A7 A7 D D7 G G G G C C G D7 G G B7 Em A7 D7 G G'),
];

// ---- marches, and dances in two ----------------------------------------------------------------------------
/** A new march in the old style, counted in eighths. trio: where the soft part begins. */
export const MARCH = { ...piece(4, .245, 'Bb4 D5 F5 Bb5 | A5 G5 F5 Eb5 | D5 C5 Bb4 A4 | Bb4:2 F4 F4 | F5:2 D5 F5 | Bb5:3 A5 | G5 F5 Eb5 D5 | F5:4 | Eb5:2 C5 Eb5 | A5:3 G5 | F5 Eb5 D5 C5 | D5:3 F5 | F5:2 D5 F5 | Bb5:3 C6 | D6 C6 Bb5 G5 | G5:3 G5 | F5 D5 Bb5 F5 | G5 Eb5 C5 A4 | Bb4 D5 F5 A5 | Bb5:2 R:2 | F5:2 D5 F5 | Bb5:3 A5 | G5 F5 Eb5 D5 | F5:4 | Eb5:2 C5 Eb5 | A5:3 G5 | F5 Eb5 D5 C5 | D5:3 F5 | F5:2 D5 F5 | Bb5:3 C6 | D6 C6 Bb5 G5 | G5:3 G5 | F5 D5 Bb5 F5 | G5 Eb5 C5 A4 | Bb4 D5 F5 A5 | Bb5:2 R:2 | Bb4:4 | Eb5:2 F5:2 | G5:4 | G5:2 Ab5:2 | Bb5:3 G5 | F5:2 Eb5:2 | F5:8 | Ab5:4 | G5:2 F5:2 | Bb5:4 | Eb5:2 F5:2 | G5:2 C6:2 | Bb5:2 F5 G5 | Eb5:4 | Eb5:2 R:2', 'Bb F7 F7 Bb Bb Bb Eb Bb F7 F7 F7 Bb Bb Bb Gm Eb Bb Cm F7 Bb Bb Bb Eb Bb F7 F7 F7 Bb Bb Bb Gm Eb Bb Cm F7 Bb Eb Eb Eb Ab Eb Cm Bb7 Bb7 Bb7 Bb7 Eb Eb Cm Bb7 Eb Eb'), trio: 144 };
/** “The Stars and Stripes Forever”, John Philip Sousa, 1896. */
export const STARS = { ...piece(8, .122, `F#5:3 F#5 F#5:2 F#5:2 | F#5:3 F#5 G5:2 G5:2 | E5 D#5 E5 F#5 E5:2 D5:2 | C#5:2 B4:2 C#5:2 A4:2 | A5:3 A5 A5:2 A5:2 | A5:3 A5 A#5:2 A5:2 | B5 A#5 B5 D6 C#6:2 B5:2 | A#5:4 R:2 A4:2 | A4:3 A4 D5:3 B4 | A4:2 G#4:2 A4:2 F#4:2 | E4:2 A3 G#3 A3 G3 A3:2 | E4:2 A3 G#3 A3 G3 A3:2 | A4:3 A4 D5:3 B4 | A4:2 G#4:2 A4:2 F4:2 | E4:2 G#4 F#4 G4 F#4 G4:2 | A4:2 R:2 A4:3 G4
    F#4:4 B4:3 A4 | C#4:4 B3:4 | A3:4 G4:4 | F#4:4 E4:3 F#4 | G4:2 B4:4 D5:2 | E5:4 D5:4 | F#4:8 | E4:4 A4:3 G4 | F#4:4 B4:3 A4 | C#4:4 B3:4 | A3:4 G4:4 | F#4:4 E4:3 F#4 | G4:2 B4:2 E5:3 D5 | F#4:2 A4:2 D4:3 F#4 | E4:8 | D4:2 R:2 D5:4
    D5:4 C5:2 B4:2 | B4:4 A#4:2 B4:2 | B4:12 A#4:2 B4:2 | B4:4 A#4:2 B4:2 | D5:4 B4:3 D5 | C5:8 | A4:6 A4:2 | A4:4 G#4:2 A4:2 | A4:4 G#4:2 A4:2 | C5:12 B4:2 A4:2 | B4:2 D5:6 | E5:6 E5:2 | A4:12 D5:4 | D5:4 C5:2 B4:2 | B4:4 A#4:2 B4:2 | B4:12 A#4:2 B4:2 | B4:4 A#4:2 B4:2 | C5:2 B4:2 A4:3 F#4 | A4:8 | G4:6 G4:2 | G4:4 F#4:2 G4:2 | Bb4:4 A4:2 G4:2 | G5:8 | R:2 G4:2 A4:2 B4:2 | D5:2 G4:2 A4:2 B4:2 | D5:2 D4:2 E4:2 B4:2 | A4:8 | G4:4 R:4`,
    'D/F#7 Bm/Em A/E7 A/A7 D/A7 D/F# Bm F# D D A7 A7 D D/Dm E7 A D A7 A7 D G E7 D A7 D A7 A7 D G/Gm D A7 D G G G G G G D7 D7 D7 D7 D7 D7 G C D7 D7 G G G G B7 B7 Em Em Cm Eb G G G G D7 G'), trio: 256 };
/** “Red Wing”, Kerry Mills, 1907: verse and chorus. */
export const WING = [
  piece(8, .130, 'G4:3 D4 G4:2 B4:2 | D5:6 B4:2 | C5:2 E5:2 G5:2 E5:2 | D5:6 B4:2 | C5:2 C5 B4 A4:2 C5:2 | B4:2 B4 A4 G4:2 B4:2 | A4:2 G4:2 F#4:2 G4:2 | A4:2 F#4:2 E4:2 D4:2 | G4:3 D4 G4:2 B4:2 | D5:6 B4:2 | C5:2 E5:2 G5:2 E5:2 | D5:6 B4:2 | C5:2 C5 B4 A4:2 C5:2 | B4:2 B4 A4 G4:2 B4:2 | A4:2 G4:2 F#4:2 A4:2 | G4:4 G5:2 F#5:2', 'G G C G Am/D7 G/Em A7 D7 G G C G Am/D7 G/Em A7/D7 G'),
  piece(8, .130, 'E5:4 C5:4 | E5:2 G5:2 F#5:2 E5:2 | D5:4 B4:4 | B4:2 D5:2 E5:2 D5:2 | C5:4 A4:4 | A4:2 D5:2 E5:2 D5:2 | D5:4 B4:4 | B4:2 G5:2 F#5:2 F5:2 | E5:4 C5:4 | E5:2 G5:2 F#5:2 E5:2 | D5:4 B4:4 | B4:2 D5:2 E5:2 D5:2 | C5:4 A4:4 | A4:2 D5:2 E5:2 D5:2 | A4:2 C5:2 B4:2 A4:2 | G4:6 R:2', 'C C G G D7 D7 G G C C G G D7 D7 D7 G'),
];
/** The galop from “Orpheus in the Underworld”, Jacques Offenbach, 1858, to which everybody has danced the cancan since; the middle part is ours. */
export const GALOP = [
  piece(4, .165, 'C5:4 | D5 F5 E5 D5 | G5:2 G5:2 | G5 A5 E5 F5 | D5:2 D5:2 | D5 F5 E5 D5 | C5 C6 B5 A5 | G5 F5 E5 D5 | C5:4 | D5 F5 E5 D5 | G5:2 G5:2 | G5 A5 E5 F5 | D5:2 D5:2 | D5 F5 E5 D5 | C5 G5 D5 E5 | C5:4', 'C G7 C C G7 G7 C G7 C G7 C C G7 G7 C/G7 C'),
  piece(4, .165, 'B4:2 D5:2 | G5:2 G5:2 | F#5 G5 A5 F#5 | G5:2 D5:2 | B4:2 D5:2 | G5:2 B5:2 | A5 G5 F#5 E5 | D5:4 | D5:2 F#5:2 | A5:2 A5:2 | G5 A5 B5 G5 | A5:2 D5:2 | G5:2 B5:2 | D6:2 C6 A5 | G5:2 F5:2 | E5 F5 D5 G4', 'G G D7 G G G A7 D7 D7 D7 G D7 G D7 G7 G7'),
];
/** The gallop from the overture to “William Tell”, Gioachino Rossini, 1829. Counted in sixteenths. */
export const TELL = piece(8, .088, 'G5 G5 G5:2 G5 G5 G5:2 | G5 G5 C6:2 D6:2 E6:2 | G5 G5 G5:2 G5 G5 G5:2 | C6 E6 D6:2 B5:2 G5:2 | G5 G5 G5:2 G5 G5 G5:2 | G5 G5 C6:2 D6:2 E6:2 | C6 E6 G6:3 F6 E6 D6 | C6:2 E6:2 C6:4', 'C C C G7 C C C/G7 C');
/** “Auld Lang Syne”. */
export const SYNE = piece(4, .62, 'F4:1.5 F4:.5 F4 A4 | G4:1.5 F4:.5 G4 A4 | F4:1.5 F4:.5 A4 C5 | D5:3 D5 | C5:1.5 A4:.5 A4 F4 | G4:1.5 F4:.5 G4 A4 | F4:1.5 D4:.5 D4 C4 | F4:4', 'F C7 F Bb F C7 Bb/C7 F');
