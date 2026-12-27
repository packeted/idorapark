// The shops of the neighborhood. Width, depth, height in feet, bay windows, roof and house number come from the insurance map of 1911; the name over the door is the one that Husted's Oakland
// directory of 1910 prints at the same number. Where the directory has nobody, the board says what the map says ("Meat", "Drugs", "Plumbing") or stays blank: no name on these streets is invented.
// Lettering, paint, doors, awnings and goods are typical of the time, not documented.
// Two of the buildings still stand and were measured from street views: 5797 Shattuck Avenue (2021, now numbered 5735) and 6013-6017 Shattuck Avenue (2025).
// Plans are in the frame of frame(h) in houses.js: metres, x to the right along the street, z toward it, heights from the sidewalk.
import { L } from './mat.js';
import { win, door, hip, gable, building, frame } from './houses.js';
import { rect, flat } from './church.js';
import { plane } from './farm.js';
import { lerp, clamp, RNG } from './util.js';
const PI = Math.PI, FT = .3048;
/** Body, trim, shopfront, roof. */
const PAINT = [[0xe6d6ae, 0xf4eedd, 0x3f5140, 0xf0e8dc], [0xb7bcb3, 0xf1eee3, 0x6a2c26, 0xe2dcd4], [0xd3b47c, 0xefe2c0, 0x4f3322, 0xffffff], [0x9fa784, 0xeee7cd, 0x33452f, 0xffffff], [0xeee9db, 0xfbf8ee, 0x2f4238, 0xe6e0d6], [0xc2a07a, 0xe8d8b8, 0x46301f, 0xf4e8dc], [0xaebcc0, 0xf3f1e8, 0x37454d, 0xdad6d2], [0xd9cfba, 0xf3ecdb, 0x5a4a38, 0xe8e0d8], [0x8f6a4c, 0xe5d2ad, 0x35291f, 0xf0dcc8]];
/** Sign boards: ground, letters. */
const INK = [['#2b3a30', '#efdca6'], ['#f1e8cf', '#7c2418'], ['#571d16', '#f2e2b8'], ['#ece2c4', '#22303a'], ['#1c2936', '#e6cc86'], ['#f4efe0', '#1f1d1a'], ['#3a2a1c', '#e9d3a0']];
const BLANK = { d: 0 }, BARN = { k: 'barn' }, HALL = { k: 'hall' }, ENGINE = { k: 'engine' };

/* One list of buildings for every surveyed footprint. a: [x0, z0, x1, z1], or p: outline from the front left corner, front first. h: height in feet, n: storeys, x: 1 for a shingled roof (the
   others are flat, "composition"). Then one entry per side, f front, r right, k back, l left, m the next one: s shops [from, to, number, name, trade, more], d doors to the flats [at, number],
   b bays [from, to, kind], w windows downstairs, q 1 for a wall without windows. Positions are x on the front and back, z on the sides. */
const SHOPS = {
  // Grove Street, now Martin Luther King Jr. Way
  '-751.29,152.37': [
    { a: [-14.2, -6.9, -.65, 8.4], h: 24, n: 2, f: { s: [[-14.2, -8.45, 5333, 'F. A. VESTAL', 'MEATS'], [-6.4, -.65, 5339]], d: [[-7.95, 5335], [-6.9, 5337]], b: [[-14, -11.4], [-3.3, -.8]] }, r: { q: 1 } },
    { a: [-.45, -9.9, 13.15, 8.4], h: 13, f: { s: [[-.45, 3.96, 5341], [3.96, 8.3, 5343, 'F. KUESSNER', 'BARBER'], [8.3, 13.15, 5345, 'W. J. FIFE', 'DRY GOODS']] } }],
  '-749.61,203.87': [{ a: [-2.7, -7.2, 3.15, 8.9], h: 12, f: { s: [[-2.7, 3.15, 5307, 'J. A. GRAVES', 'BARBER']] }, l: { w: [-4.5, -1] }, r: { w: [-4.5, -1] } }, { a: [-2.7, -9, 3.15, -7.2], h: 9 }],
  '-764.73,47.98': [{ a: [-17.5, -6.4, 17.3, 6.3], h: 13, l: { s: [[-6.4, -.3, 5497], [-.3, 6.3, 5499, 'E. C. PRINDLE', 'DRUGGIST']] }, f: { s: [[-17.5, -11, 0, 'DRUGS', '', BLANK], [0, 4.9, 803, 'A. EDEN', 'SHOEMAKER'], [4.9, 11, 805], [11, 17.3, 807, 'SANTA FE IMPROVEMENT CLUB', '', HALL]], w: [-8, -3.5] } }],
  '-754.27,106.73': [{ a: [-14, -9.7, 13.8, 9.5], h: 14, m: 'brick', f: { s: [[-14, 6.9, 5401, 'E. W. GEESLIN CO.', 'GROCERS'], [6.9, 13.8, 5411, 'SPOTT BROS.', 'PLUMBERS']] }, l: { s: [[4, 9.5, 0, '', '', BLANK]] }, k: { w: [-10, -3, 3.6, 10.5] } }],
  '-709.44,148.26': [
    { a: [-11.3, -10.2, 4.3, 8.3], h: 25, n: 2, f: { s: [[-11.3, -6.2, 5398, 'HARDESTY & LITZ', 'GROCERS'], [-6.2, -1.27, 5396, 'I. BROOKS & CO.', 'DYERS & CLEANERS'], [-1.27, 4.3, 5394, 'S. IKI', 'SHOEMAKER']], b: [[-11.1, -9], [.4, 3.1]] }, l: { s: [[2.6, 8.3, 0, '', '', BLANK]], d: [[-7.4, 793], [-3.2, 795]], b: [[-10, -8.3], [-6.2, -4.2], [2.3, 4.6], [5.8, 8]] } },
    { a: [4.5, -.2, 15.6, 8.3], h: 24, n: 2, f: { s: [[4.5, 10.4, 5390]], d: [[11.5]], w: [13.6] }, l: { q: 1 } }, { a: [11, -2.4, 15.6, -.2], h: 9 }],
  '-718.14,-44.25': [{ a: [-6.8, -8, 9.65, 7.4], h: 12, r: { s: [[-8, -2.96, 5594, 'C. O. PARKHURST', 'DAIRY'], [-2.96, 2, 5596], [2, 7.4, 5598, 'F. F. MACK', 'GROCERIES & MEATS']] }, f: { s: [[4.6, 9.65, 0, '', '', BLANK]], w: [-3, 1.4] } }, { a: [-8.3, -8, -6.8, 7.4], h: 8 }, { a: [-11.4, 1.3, -8.3, 7.2], h: 10 }],
  '-668.57,297.6': [{ p: [[-5.9, 8.6], [-1.65, 6.65], [-1.6, -.9], [-5.9, -1]], h: 14, f: { s: [[-5.9, -1.65, 5208]] } }, { p: [[-1.6, 6.6], [5.35, 3.35], [5.35, -8.1], [-1.6, -8.1]], h: 14, f: { s: [[-1.6, 5.35, 5206]] } }],
  // Shattuck Avenue
  '-298.73,-250.5': [{ a: [-7, -3.85, 8.9, 3.6], h: 22, n: 2, x: 1, r: { s: [[-3.85, 3.6, 5703, 'A. L. JENSEN', 'GROCER']], b: [[-1, 1.7]] }, f: { s: [[4.6, 8.9, 0, '', '', BLANK]], d: [[-1.4, 600]], w: [-4.5], b: [[.5, 4.5]] } }, { a: [-8.7, -3.85, -7, 3.6], h: 19 }],
  '-298.19,-328.79': [{ a: [-8.9, -3.9, 8.8, 3.85], h: 23.3, n: 2, g: 3.36, hd: 3.3, sign: 3.46, sh: .6, c: [0xb9b6a4, 0xf2eee0, 0x3a4c42, 0xe2dcd4], l: { s: [[-2.45, 3.85, 5797, 'A. G. RADKE', 'SHOES', { d: 'r' }]], d: [[-3.2, 5795]], u: [[-2.23, 4.5, 1.2, 1.42], [.83, 5.2, 1.08, .76]], tw: [2.7, 1.3, 1.73] }, f: { s: [[-8.9, -6.6, 0, '', '', BLANK]], w: [-3.4, -.6], d: [[5.6, 609]], u: [[-4.6, 4.5, 1.0, 1.42], [-3.3, 4.5, 1.0, 1.42], [6.3, 4.5, 1.0, 1.42]], b: [[1.1, 4.1]] } }],
  '-294.63,-401.05': [{ p: [[-5.7, 6.9], [6.5, 6.9], [6.5, -1.2], [3.2, -1.2], [3.2, -6.9], [-5.7, -6.9]], h: 22, n: 2, f: { s: [[-5.7, -1.4, 5835, 'A. BETTENCOURT', 'BARBER'], [-1.4, 4.9, 5833, 'J. J. BETTENCOURT', 'SALOON']], d: [[5.75]] } }],
  '-295.4,-577.91': [{ a: [-4.4, -10, 4.3, 11.3], h: 14, x: 1, f: { s: [[-4.4, -.4, 5985, 'J. J. BETTENCOURT', 'CREAMERY'], [-.4, 4.3, 5987]] } }, { a: [-4.4, -11.8, 4.3, -10], h: 9 }],
  '-294.93,-589.93': [{ a: [-11.3, -2.6, 8.7, 2.6], h: 14, x: 1, l: { s: [[-2.6, 2.6, 5991, 'MRS. G. D. SCOTT', 'DRY GOODS']] }, f: { s: [[-11.3, -7.3, 0, '', '', BLANK]], w: [-4, 0, 4, 7], d: [[-5.6, 601]] } }, { a: [8.7, -2.6, 12.1, .2], h: 9 }],
  '-294.01,-650.52': [
    { a: [-2.15, -8.6, 11.8, 11.4], h: 25.3, n: 2, g: 3.2, hd: 2.86, sign: 2.9, sh: .36, c: [0xcfc39d, 0xf3ecd8, 0x6b3b2c, 0xe2dcd4], f: { s: [[-2.15, 2.08, 6013, '', '', { d: 'r' }], [2.08, 5.35, 6015, 'W. W. McCANDLISH', 'GROCER', { d: 'l' }], [6.8, 11.8, 6017]], d: [[6.1]], b: [[-1.85, 1.45, 'hood'], [2.9, 6.2, 'hood'], [7.65, 11.2, 'hood']] } },
    { house: { k: 'B', r: [[-12.6, -11.4, -4.4, 5.96], [-12, 5.96, -9.2, 6.6], [-7.2, 5.96, -4.4, 7.7]] } }],
  '-292.06,-666.32': [{ a: [-3, -8.1, 2.4, 8.8], h: 14, f: { s: [[-3, 2.4, 6095]] } }],
  // Dover Street
  '-559.11,-330.44': [{ a: [-3.4, -7.6, 3.7, 8.4], h: 12, x: 1, f: { s: [[-3.4, 3.7, 5731, 'J. N. GROVE', 'GROCER']] }, l: { w: [-5, -1.5] }, r: { w: [-5, -1.5] } }, { a: [-3.4, -9, 3.1, -7.6], h: 8 }],
  // Telegraph Avenue
  '175.34,-1019.32': [{ p: [[-6.6, 3.75], [3.95, 3.75], [3.95, -3.7], [-5.3, -3.7], [-7.7, 2.7]], h: 12, x: 1, l: { s: [[-3.7, 2.7, 6399, 'C. DONOVAN', 'SALOON', BLANK]] }, m: { s: [[2.7, 3.75, 0, '', '', { k: 'door' }]] }, f: { w: [-3.6, 1.2] } }, { a: [3.95, -3.7, 8.8, -.9], h: 9 }],
  '-100.48,26.74': [{ a: [-3.9, -11, 4.2, 11.7], h: 22, n: 2, x: 1, f: { s: [[-3.9, 2.5, 512]], d: [[3.35, 510]], b: [[-3.75, -.5], [.35, 3.85]] } }, { a: [-3.9, -13.6, .3, -11], h: 19, n: 2 }],
  '-76.12,39.39': [
    { a: [-15, -5.6, -3.2, 5], h: 26, n: 2, f: { s: [[-15, -9.75, 508], [-8.1, -3.2, 504]], d: [[-8.9, 506]], b: [[-14.3, -11.3], [-6.5, -3.45]] } }, { a: [-3.2, -5.6, .2, 1], h: 11 },
    { a: [.2, -2.9, 15.7, 4.85], h: 26, n: 2, r: { s: [[1.6, 4.85, 5501, 'C. H. WIDLUND', 'MEATS'], [-2.9, 1.6, 5503, 'M. J. MOORE', 'GROCER']] }, f: { s: [[9, 15.7, 0, 'C. H. WIDLUND', 'MEATS', BLANK]], d: [[1.6, 500]], w: [4.2, 6.8] } },
    { a: [9.8, -6.5, 15.65, -2.9], h: 12, r: { s: [[-6.5, -2.9, 5505, 'W. W. HARROD', 'REAL ESTATE']] } }],
  '-59.05,-12.89': [{ a: [-8.3, -7.9, 8.4, 7.5], h: 26, n: 2, x: 1, l: { s: [[-.75, 7.5, 5597, 'G. BIGGI & CO.', 'GROCERS'], [-7.9, -2.4, 5593]], d: [[-1.55, 5595]], b: [[-7.7, -6.1], [-3, -1.2], [1, 2.9]], tw: [5.9, .4, 1.2] }, f: { s: [[-8.3, -4.2, 0, '', '', BLANK]], d: [[3.2, 501]], w: [-1.6, .8, 5.8] } }],
  '-110.22,229.68': [{ a: [-5.5, -5.7, 5.6, 5.2], h: 13, f: { s: [[-5.5, .7, 5245, 'SILVA HEATING & PLUMBING CO.', ''], [.7, 5.6, 5247]] } }],
  '-25.74,58.14': [{ a: [-8, -3.8, 7.4, 3.9], h: 22, n: 2, x: 1, l: { s: [[-3.8, 3.9, 5502, 'COWAN & EVANS', 'GROCERS']], b: [[1.3, 3.7]] }, f: { s: [[-8, -3.7, 0, '', '', BLANK]], d: [[4.8, 498]], w: [-1.6, 1.4], b: [[-7.8, -5.4], [-3.1, -.9]] } }, { a: [7.4, -3.8, 8.8, -.2], h: 19 }],
  '-19.3,26.46': [
    { a: [-5.2, -7.9, 2.1, 7.5], h: 22, n: 2, f: { s: [[-5.2, .75, 5530, 'MRS. S. ANDERSON', 'DRY GOODS']], d: [[1.45, 5532]], b: [[-4.4, -1.9], [-1.1, 1.4]] } }, { a: [-4.4, -10.6, 1.7, -7.9], h: 20, n: 2 },
    { a: [2.6, -1.3, 5.9, 7.5], h: 10, f: { s: [[2.6, 5.9, 5526, 'F. ANZALONE', 'BARBER']] } }, { a: [5.9, 3.6, 8.5, 7.5], h: 9, f: { s: [[5.9, 8.5, 5520, 'J. H. CLAYTON', 'SHOEMAKER']] } }],
  '-17.18,40.36': [{ a: [-4.3, -12.3, 3.5, 12.5], h: 24, n: 2, f: { s: [[-4.3, 2.1, 5518, 'MEAT MARKET', '']], d: [[2.8, 5516]], b: [[-3.9, -1.55], [.7, 2.95]] } }],
  '-10.08,-15.12': [{ a: [-1.9, -3.5, 7.5, 4.1], h: 18, n: 1.5, x: 1, r: { s: [[-3.5, 4.1, 5598, 'GUST BRAUSE', 'SALOON']] }, f: { s: [[3.4, 7.5, 0, '', '', BLANK]], w: [.6] } }, { a: [-8.9, -3.1, -1.9, 3.4], h: 12, x: 1, f: { w: [-6.5, -3.8] } }, { a: [.6, -5, 5.6, -3.5], h: 11 }],
  '16.35,-116.66': [{ a: [-4.2, -11, 4.3, 10.3], h: 22, n: 2, x: 1, f: { s: [[-4.2, 2.5, 5634, 'T. J. BOYD', 'GROCER']], d: [[3.4, 5632]], b: [[-3.6, -.85], [1, 3.6]] } }],
  '49.05,-233.75': [{ a: [-6.3, -14.9, 6.2, 14.1], h: 14, m: 'iron', f: { s: [[-6.3, 6.2, 5736, 'ILLUMINATED SIGNS CO.', '', { let: 1 }]] } }],
  '112.85,-559.31': [{ p: [[-6.5, 2.35], [5.7, 2.35], [5.8, -2.8], [-5, -2.8]], h: 12, l: { s: [[-2.8, 2.35, 5950, 'PLUMBING', '']] }, f: { s: [[-6.5, -2.6, 0, '', '', BLANK]], w: [0, 3.4] } }],
  '-97.94,383.34': [
    { p: [[-11.9, 10.2], [-5.6, 9.5], [-5.5, -3], [-11.4, -3]], h: 12, f: { s: [[-11.9, -5.6, 5160, 'W. J. GORDON', 'HOUSEHOLD GOODS']] } },
    { p: [[-5.45, 9.5], [10.1, 7.55], [10.2, -10], [-5, -9.9]], h: 22, n: 2, f: { s: [[-5.45, 1.5, 5102, 'DRUGS', ''], [3.3, 10.1, 5100, 'SALOON', 'WHOLESALE LIQUORS']], d: [[2.4]], b: [[7.1, 9.8]] }, r: { s: [[2.8, 7.55, 0, 'LIQUORS', '', BLANK]], w: [-7, -3, .8], b: [[4.2, 7], [-9.8, -7.2]] } }],
  '-95.08,367.26': [{ p: [[-3, 8.7], [3.4, 7.95], [3.4, -1.65], [-3, -1.65]], h: 12, f: { s: [[-3, 3.4, 5182, 'J. CUNIO', 'SHOES']] } }, { a: [-3, -7.2, 2, -1.65], h: 10 }],
  '-87.01,341.78': [{ p: [[-6.3, 8.6], [6.3, 10.7], [5.8, -9.9], [-6.7, -9.4]], h: 12, f: { s: [[-6.3, 6.3, 5190, 'OAKLAND FREE LIBRARY', 'ALDEN READING ROOM', HALL]] }, l: { w: [-7, -3.5, 0, 3.5, 6.6] }, r: { w: [-7, -3.5, 0, 3.5, 7] } }],
  '-46.83,396.88': [{ a: [-6.4, -12.6, 6.4, 12.4], h: 28, n: 2, m: 'concrete', f: { s: [[-6.4, 6.4, 488, 'OAKLAND FIRE DEPT. No. 8', '', ENGINE]] } }, { a: [-6.5, -12.7, -3.2, -8.7], h: 42, m: 'concrete', tower: 1 }],
  // Canning, Miles, Shafter, Hudson, Claremont
  '229.87,-486.04': [{ a: [-5.7, -4.3, 7, 4.2], h: 24, n: 2, x: 1, r: { s: [[-4.3, 4.2, 5901, 'MANNING & CO.', 'GROCERS']], b: [[-2.4, 1.7]] }, f: { s: [[2.6, 7, 0, '', '', BLANK]], d: [[-3.6, 450]], w: [.4] } }, { a: [-7.9, -4.3, -5.7, 4.2], h: 12 }],
  '226.17,-565.64': [{ a: [-7.3, -3.9, 7.4, 3.5], h: 22, n: 2, x: 1, r: { s: [[-3.9, 3.5, 5959, 'MYRTLE A. STOCK', 'GROCER']], b: [[-3.7, -1.1], [1, 3.4]] }, f: { s: [[3.3, 7.4, 0, '', '', BLANK]], d: [[-4.8, 550]], w: [-2.2, .8], b: [[.3, 3.1]] } }, { a: [-8.6, -.4, -7.3, 3.5], h: 18 }],
  '259.05,-540.96': [{ a: [-3, -3.2, 5.9, 2.7], h: 12, r: { s: [[-3.2, 2.7, 5916]] }, f: { s: [[2, 5.9, 0, '', '', BLANK]], w: [-.8] } }, { a: [-6.5, -1.8, -3, 2.7], h: 10, x: 1 }],
  '223.53,267.7': [{ a: [-3.6, -6, 4.1, 3.8], h: 20, n: 2, x: 1, f: { s: [[-3.6, 4.1, 126, 'W. B. JOHNSON', 'GROCER']] }, r: { s: [[0, 3.8, 0, '', '', BLANK]], w: [-3] } }, { a: [-5.4, -6, -3.6, 3.8], h: 9 }, { roof: [[-3.7, 3.8, 6.3, 5.8], [4.1, 1.7, 6.3, 3.8]] }],
  '208.99,291.41': [{ a: [-8, -4.4, 7.3, 4.2], h: 22, n: 2, x: 1, r: { s: [[-4.4, 4.2, 124]], b: [[-3.9, -1.7], [1.2, 3.9]] }, f: { s: [[3.4, 7.3, 0, '', '', BLANK]], w: [-5, -1] } }],
  '456.16,180.95': [{ a: [-5.4, -4.2, 6.2, 4.1], h: 22, n: 2, x: 1, r: { s: [[-4.2, 4.1, 201]] }, f: { s: [[2.2, 6.2, 0, '', '', BLANK]], d: [[-3.6, 425]], w: [-.6] } }, { a: [-7.1, -1, -5.4, 4.1], h: 10 }],
  '428.82,-141.35': [{ a: [-3, -6.3, 2.1, 6.1], h: 12, x: 1, f: { s: [[-3, 2.1, 485]] }, l: { w: [-4, -1] }, r: { w: [-4, -1] } }, { a: [-3, -7.8, -1.2, -6.3], h: 8 }],
  '369.28,-261.22': [{ a: [-4, -4, 3.6, 3.6], h: 12, f: { s: [[-4, 3.6, '269½', 'PLUMBING', '', BARN]] } }],
  '142.34,236.97': [{ a: [-3.9, -4.9, 3.6, 4], h: 18, n: 1.5, f: { s: [[-3.9, 3.6, 477, 'CARPENTER', '', BARN]] } }],
  '-55.92,301.6': [{ a: [-7.9, -3.9, 7.5, 3.3], h: 22, n: 2, x: 1, f: { s: [[-7.9, 7.5, 20, 'SHARP & MURPHY', 'BLACKSMITHS', BARN]] } }],
  // 56th, 57th and MacCall Streets
  '-377.98,-211.79': [{ a: [-4.7, -8.7, 4.8, 9.7], h: 13, x: 1, f: { s: [[-4.7, 4.8, 657, 'WALNUT GROVE CREAMERY CO.', 'MILK DEPOT', BARN]] }, l: { w: [-5, 0, 5] }, r: { w: [-5, 0, 5] } }, { a: [-4.7, -12, 0, -8.7], h: 10, m: 'iron', stack: [-3.4, -10, 11] }],
  '-418.93,-284.06': [{ a: [-14.6, .1, -.2, 10.2], h: 18, f: { s: [[-14.6, -.2, 5752, 'BLACKSMITH', '', BARN]] } }, { a: [-.2, .1, 9.6, 10.2], h: 20, n: 1.5, f: { s: [[-.2, 9.6, 5750, 'FEED & STABLE', '', BARN]] } }, { a: [0, -14.9, 9.7, .1], h: 16, m: 'plank', x: 1, r: { w: [-11, -7, -3] } }, { a: [9.7, .1, 12.3, 6.4], h: 8, m: 'plank' }, { a: [-14.6, -6, -10.7, .1], h: 8, m: 'plank' }, { a: [0, -19.5, 3.3, -14.9], h: 8, m: 'plank' }],
  '-513.96,-91.43': [{ a: [-11, -4, 10.2, 3.9], h: 26, n: 2, m: 'plaster', x: 1, r: { s: [[-4, 3.9, 639, 'OAKLAND FIRE DEPT.', '', ENGINE]] }, f: { w: [-8, -4, 0, 4], cor: 1 } }, { a: [-10.8, -3.9, -8.5, -1.8], h: 41, m: 'plank', tower: 1 }],
  '242.92,61.86': [
    { a: [-5.6, 7.2, 5.1, 17.6], h: 40, n: 3, f: { s: [[-5.6, 5.1, 491, 'INDEPENDENT BREWING & MALTING CO.', '', BARN]] } }, { a: [-5.5, -5.6, 5.1, 7.2], h: 28, n: 2, l: { w: [-3, 1, 5] }, r: { w: [-3, 1, 5] } }, { a: [-5.4, -12, 5.2, -5.6], h: 42, n: 3 }, { a: [-5.3, -17.7, 5.2, -12], h: 24, n: 1 }],
};
export { SHOPS, INK, along, board, yardDoor };
const outline = u => u.p || [[u.a[0], u.a[3]], [u.a[2], u.a[3]], [u.a[2], u.a[1]], [u.a[0], u.a[1]]], SIDES = 'frklmn';
/** Every shopfront as a line in the world, for the paving in front of it. Smithies, stables and workshops stand on bare ground. */
export const fronts = houses => houses.flatMap(h => { const list = SHOPS[h.x + ',' + h.z]; if (!list) return []; const { a } = frame(h), c = Math.cos(a), s = Math.sin(a), wp = ([X, Z]) => [h.x + X * c - Z * s, h.z + X * s + Z * c]; return list.flatMap(u => u.a || u.p ? outline(u).flatMap((A, i, p) => u[SIDES[i]]?.s?.some(v => v[5]?.k !== 'barn') ? [[wp(A), wp(p[(i + 1) % p.length])]] : []) : []); });

// ---- parts --------------------------------------------------------------------------------------
/** Work on a wall that runs from A to B, left to right as seen from outside: x along it, z out of it. fn(length, t) with t(v): where a plan coordinate falls on it. */
function along(g, A, B, fn) { const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), X = Math.abs(dx) > Math.abs(dz); g.push().move(A[0], 0, A[1]).rotY(Math.atan2(-dz, dx)); fn(l, v => l * (X ? (v - A[0]) / dx : (v - A[1]) / dz)); g.pop(); }
const rest = (l, S) => { const o = []; let x = 0; for (const s of S) { if (s.a > x + .01) o.push([x, s.a]); x = Math.max(x, s.b); } if (x < l - .01) o.push([x, l]); return o; };
const glass = (g, x0, y0, x1, y1, z, seed, glow = 170, col = 0xe8dcc0, uv = [.38, 0, .62, .32]) => { g.mat(L.WINDOW, col); g.glow = glow; g.seed = seed & 255; g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], uv); g.glow = 0; };

/** Sign board lettered by hand: the name large, the trade beside it on a long board and under it on a short one. */
function board(S, w, h, name, trade, c) {
  return S.art(['shop', name, trade, w.toFixed(1), h.toFixed(2)].join('|'), w * 96, h * 96, (g, W, H) => {
    g.fillStyle = c[0]; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${i % 2 ? '255,250,230' : '40,28,16'},${.015 + .035 * ((i * 37) % 11) / 11})`; g.fillRect(0, (i * 53) % H, W, 1 + (i * 7) % 3); }
    g.strokeStyle = c[1]; g.lineWidth = Math.max(1.5, H * .03); g.strokeRect(H * .07, H * .07, W - H * .14, H - H * .14); g.textAlign = 'center'; g.textBaseline = 'middle';
    const line = (t, x0, x1, y, s, wide = 1.5) => { g.font = `${s}px "League Gothic", "Oswald", "Arial Narrow", sans-serif`; const k = clamp((x1 - x0) / g.measureText(t).width, .4, wide); g.save(); g.translate((x0 + x1) / 2, y + s * .045); g.scale(k, 1); g.fillStyle = 'rgba(20,14,8,.45)'; g.fillText(t, s * .04 / k, s * .045); g.fillStyle = c[1]; g.fillText(t, 0, 0); g.restore(); };
    if (!trade) return line(name, H * .35, W - H * .35, H / 2, H * .74, 1.9); if (W / H > 6.4) { const u = name.length / (name.length + trade.length * .8), m = lerp(H * .4, W - H * .4, u); line(name, H * .4, m - H * .22, H / 2, H * .76, 1.7); line(trade, m + H * .22, W - H * .4, H * .53, H * .54, 1.7); g.fillStyle = c[1]; g.beginPath(); g.arc(m, H / 2, H * .055, 0, 7); g.fill(); } else { line(name, H * .3, W - H * .3, H * .36, H * .46); line(trade, H * .3, W - H * .3, H * .75, H * .27, 1.9); } });
}
/** What stands in the window, painted behind the glass: 2.4 m of it, by trade. */
function show(S, kind) {
  return S.art('show|' + kind, 240, 124, (g, W, H) => {
    const r = RNG(kind.length * 13 + kind.charCodeAt(0)), box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, H - y - h, w, h); }, ball = (x, y, q, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, H - y, q, 0, 7); g.fill(); }, C = (...a) => r.pick(a), shelf = (y) => box(0, y - 3, W, 3, '#6a5136');
    if (kind === 'GROC') { for (let k = 0; k < 4; k++) { const x0 = 6 + k * 60, n = 5, col = C('#a8402c', '#c9a045', '#3f6a4c', '#d8cda8', '#5a6f8a'), lab = C('#f0e6c8', '#f4d77a', '#e8c8b0'); if (k % 2) for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) { const x = x0 + (i + j / 2) * 10.4, y = j * 13; box(x, y, 9.4, 12, col); box(x, y + 3, 9.4, 5.5, lab); } else { for (let i = 0; i < 3; i++) box(x0 + i * 17, 0, 15, r.range(24, 46), C('#c8b48c', '#b59a68', '#8f7a56', '#d6c9a6')); for (let i = 0; i < 4; i++) { box(x0 + i * 12, 50, 8, 17, C('#4f6a3a', '#7a3a22', '#c8a040')); box(x0 + i * 12 + 2.5, 67, 3, 5, '#3a2c1c'); } } } }
    else if (kind === 'MEAT') { box(0, H - 8, W, 3, '#8a8880'); for (let i = 0; i < 9; i++) { const x = 14 + i * 26, l = r.range(26, 44); box(x - .8, H - 8 - 8, 1.6, 8, '#8a8880'); g.fillStyle = C('#a8503e', '#b8664e', '#8f3a2e', '#c98a6a'); g.beginPath(); g.ellipse(x, 14 + l / 2, i % 3 === 2 ? 4 : 8.5, l / 2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(246,228,205,.55)'; g.beginPath(); g.ellipse(x - 2.5, 12 + l / 2, 2, l * .36, 0, 0, 7); g.fill(); } box(0, 0, W, 7, '#e8e4d8'); for (let i = 0; i < 10; i++) { box(6 + i * 24, 7, 19, 5, '#f3efe4'); ball(15 + i * 24, 13, 6, C('#a8483a', '#c27a5e', '#93402f')); } }
    else if (kind === 'DRUG') { for (const [x, c] of [[40, '#b3261e'], [120, '#1f7a45'], [200, '#b3261e']]) { box(x - 9, 0, 18, 8, '#c9a75c'); ball(x, 30, 22, c); ball(x - 7, 38, 6, 'rgba(255,255,255,.45)'); box(x - 5, 50, 10, 20, c); box(x - 8, 70, 16, 4, '#e8e0cc'); ball(x, 79, 6, 'rgba(240,240,235,.8)'); } for (let i = 0; i < 14; i++) if (![2, 3, 7, 8, 11, 12].includes(i)) { const x = 4 + i * 17; box(x, 0, 10, r.range(16, 26), C('#7a4a22', '#e8dcc0', '#4a6a72')); } }
    else if (kind === 'SHOE') { for (const y of [0, 40, 80]) { if (y) shelf(y); for (let i = 0; i < 8; i++) { const x = 6 + i * 30, c = C('#1e1a16', '#4a2a18', '#6b4426', '#2a2420', '#e8dcc4'); g.fillStyle = c; g.beginPath(); g.moveTo(x, H - y); g.lineTo(x, H - y - 22); g.lineTo(x + 9, H - y - 22); g.lineTo(x + 10, H - y - 10); g.quadraticCurveTo(x + 22, H - y - 9, x + 23, H - y); g.fill(); } } }
    else if (kind === 'DRY') { for (let i = 0; i < 9; i++) { const x = 4 + i * 26, h = r.range(48, 74), c = C('#a8b6c4', '#c87a72', '#e8dcc0', '#7a8a5e', '#5a4a72', '#c9a867'); g.save(); g.translate(x, H); g.rotate(-.08); g.fillStyle = c; g.fillRect(0, -h, 18, h); g.fillStyle = 'rgba(255,255,255,.3)'; for (let j = 0; j < h; j += 7) g.fillRect(0, -j, 18, 1.6); g.restore(); } for (let i = 0; i < 4; i++) { const x = 32 + i * 58; box(x - 1, 74, 2, 18, '#8a7450'); g.fillStyle = C('#e8dcc4', '#c9a0a0', '#3a3a48'); g.beginPath(); g.ellipse(x, H - 94, 17, 4, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, H - 99, 9, 8, 0, 0, 7); g.fill(); } }
    else if (kind === 'BARBER') { shelf(34); for (let i = 0; i < 16; i++) box(8 + i * 14.5, 34, 7, r.range(12, 22), C('#3f6a8a', '#c8a040', '#8a2f24', '#e8e0cc', '#4f7a52')); g.fillStyle = 'rgba(238,232,214,.92)'; g.fillRect(0, H - 31, W, 31); g.fillStyle = 'rgba(150,140,118,.6)'; for (let i = 0; i < 30; i++) g.fillRect(i * 8, H - 31, 1.6, 31); }
    else if (kind === 'SALOON') { g.fillStyle = '#3c5a44'; g.fillRect(0, H * .42, W, H); g.fillStyle = 'rgba(20,30,20,.35)'; for (let i = 0; i < 24; i++) g.fillRect(i * 10, H * .42, 3.5, H); box(0, H * .58 - 2, W, 3, '#c9a75c'); }
    else if (kind === 'MILK') { for (let i = 0; i < 6; i++) { const x = 8 + i * 39; box(x, 0, 24, 36, '#b9bcb8'); box(x + 5, 36, 14, 8, '#a4a8a4'); box(x + 3, 44, 18, 4, '#c9ccc8'); box(x + 3, 4, 3, 30, 'rgba(255,255,255,.4)'); } }
    else if (kind === 'LAND') { for (let i = 0; i < 7; i++) { const x = 6 + i * 34, y = r.range(26, 60); box(x, y, 26, 34, '#efe8d2'); for (let j = 0; j < 5; j++) box(x + 4, y + 6 + j * 5, r.range(10, 18), 1.6, '#6a6252'); } }
    else { for (let i = 0; i < 9; i++) box(5 + i * 26, 0, r.range(12, 22), r.range(14, 52), C('#b59a68', '#8a8f8a', '#6a7a6a', '#c8b48c', '#7a5a3a')); }
    g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(24,26,30,.62)'); q.addColorStop(1, 'rgba(24,26,30,.3)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; });
}
const SHOW = [[/GROC/, 'GROC', 'GROCERIES'], [/MEAT/, 'MEAT', 'MEATS'], [/DRUG/, 'DRUG', 'DRUGS'], [/SHOE/, 'SHOE', 'SHOES'], [/DRY GOODS/, 'DRY', 'DRY GOODS'], [/BARBER/, 'BARBER', 'SHAVING'], [/SALOON|LIQUOR/, 'SALOON', 'LIQUORS'], [/DAIRY|CREAM/, 'MILK', 'MILK & CREAM'], [/REAL/, 'LAND', 'LOTS'], [/PLUMB|HOUSEHOLD|CLEAN/, 'WARE', '']];
/** Overhead cornice on brackets. e0, e1: run past the ends, to meet the one round the corner. */
function cornice(g, l, y, e0, e1, P, D, k = 1) {
  const z = .46 * k, a = -(e0 ? z : .05), b = l + (e1 ? z : .05); g.mat(L.PAINT, P[1]); if (!D) { g.box(a, y - .1, -.1, b, y + .14, z, 'k'); return; }
  g.box(-.03, y - .42 * k, 0, l + .03, y - .34 * k, .06, 'k'); g.box(-.02, y - .34 * k, 0, l + .02, y - .1, .03, 'k'); g.box(a, y - .1, -.1, b, y + .03, z * .9, 'k'); g.box(a - .03, y + .03, -.1, b + .03, y + .14, z, 'k');
  const n = Math.max(2, Math.round(l / .62)); for (let i = 0; i <= n; i++) { const x = lerp(.08, l - .08, i / n); g.box(x - .05, y - .3 * k, 0, x + .05, y - .1, z * .72, 'kt'); g.box(x - .05, y - .42 * k, 0, x + .05, y - .3 * k, z * .3, 'kt'); }
}
/** Canvas over the window. */
function awning(g, a, b, y, d, drop, col, D) {
  const n = D ? Math.max(2, Math.round((b - a) / .42)) : 1; for (let i = 0; i < n; i++) { const p = lerp(a, b, i / n), q = lerp(a, b, (i + 1) / n), y0 = y - drop; g.mat(L.CANVAS, i % 2 || !D ? col : 0xf0e8d4); g.quad([p, y0, d], [q, y0, d], [q, y, .12], [p, y, .12]); g.ao = .6; g.quad([q, y0, d], [p, y0, d], [p, y, .12], [q, y, .12]); g.ao = 1; g.quad2([p, y0 - .2, d], [q, y0 - .2, d], [q, y0, d], [p, y0, d]); }
  if (D) { g.mat(L.STEEL, 0x6a6a66); for (const x of [a + .04, b - .04]) g.rod([x, y - drop, d], [x, y - .5 - drop * .5, .1], .014, .014, 5, false); }
}
/** The striped pole. */
function pole(g, x, D) {
  const r = .085, y0 = .42, y1 = 1.95; g.push().move(x, 0, .3); g.mat(L.PAINT, 0x2e2a26); g.lathe([[.17, -.2], [.17, .08], [.1, .14], [.09, .34], [.12, .4]], D ? 14 : 6); g.mat(L.GOLD, 0xffffff).sphere(0, y1 + .12, 0, .1, D ? 12 : 6, D ? 8 : 4);
  if (!D) { g.mat(L.PAINT, 0xd9a9a0).rod([0, y0, 0], [0, y1, 0], r, r, 6); g.pop(); return; } const n = 16, m = 22; g.mat(L.PAINT, 0xf4efe4); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = (i + j) % 16, a = 2 * PI * i / n, b = 2 * PI * (i + 1) / n, p = lerp(y0, y1, j / m), t = lerp(y0, y1, (j + 1) / m); g.tint(q < 4 ? 0xa82a20 : q >= 8 && q < 11 ? 0x2c3f6a : 0xf4efe4); g.quad([Math.sin(a) * r, p, Math.cos(a) * r], [Math.sin(b) * r, p, Math.cos(b) * r], [Math.sin(b) * r, t, Math.cos(b) * r], [Math.sin(a) * r, t, Math.cos(a) * r]); } g.pop();
}
/** Hung from an iron over the sidewalk: a boot for the shoemaker, a mortar for the druggist. */
function hung(g, x, y, what) {
  g.mat(L.STEEL, 0x3a3834); g.rod([x, y + .5, 0], [x, y + .5, .86], .018, .018, 6); g.rod([x, y + .12, .02], [x, y + .48, .5], .012, .012, 6); g.push().move(x, y, .56); g.rod([0, .3, 0], [0, .5, 0], .01, .01, 5); g.mat(L.GOLD, 0xffffff);
  if (what === 'boot') { const c = [[[-.12, -.02], [.05, -.02], [.05, .32], [-.13, .32]], [[-.12, -.16], [.05, -.16], [.05, -.02], [-.12, -.02]], [[.05, -.16], [.24, -.16], [.25, -.1], [.19, -.05], [.05, -.02]]]; g.rotY(-PI / 2); for (const p of c) { flat(g, p, null, .045); g.push().rotY(PI); flat(g, p.map(q => [-q[0], q[1]]).reverse(), null, .045); g.pop(); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; g.quad([a[0], a[1], -.045], [b[0], b[1], -.045], [b[0], b[1], .045], [a[0], a[1], .045]); } } g.tint(0x4a3a2a).box(-.13, -.2, -.05, -.04, -.16, .05); }
  else { g.lathe([[.0, -.2], [.12, -.2], [.12, -.16], [.06, -.12], [.07, -.08], [.15, .02], [.17, .16], [.19, .19], [.16, .19], [.13, .06]], 16); g.rod([.02, .02, 0], [.17, .36, 0], .025, .04, 8); }
  g.pop();
}
/** Boxes of fruit and vegetables and a barrel in front of a grocer's window. */
function goods(g, a, b, r) {
  const n = Math.min(4, Math.floor((b - a) / .62)); for (let i = 0; i < n; i++) { const x = a + .06 + i * .62, c = r.pick([0xd98a2e, 0xa83a26, 0x8f9a48, 0xb89a62, 0x6f8a44, 0xd8b84a]); g.push().move(x, .32, .42); g.mat(L.PLANK, 0xc4a87e); for (const [q, h] of [[.2, .22], [-.2, .42]]) g.beam([0, -.3, q], [0, h - .3, q], .05, .05); for (const [q, h] of [[.2, .22], [-.2, .42]]) g.beam([.54, -.3, q], [.54, h - .3, q], .05, .05);
    const P = (X, Y, Z) => [X, Y + .1 - Z * .5, Z]; for (const [z0, z1] of [[.24, .26], [-.26, -.24]]) g.quad2(P(0, -.12, z1), P(.54, -.12, z1), P(.54, .1, z1), P(0, .1, z1)); for (const X of [0, .54]) g.quad2(P(X, -.12, -.26), P(X, -.12, .26), P(X, .1, .26), P(X, .1, -.26)); g.quad(P(0, -.02, .26), P(.54, -.02, .26), P(.54, -.02, -.26), P(0, -.02, -.26)); g.mat(L.PAINT, c); for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) { const [X, Y, Z] = P(.075 + j * .13, .02 + r() * .03, -.19 + k * .125); g.tint([((c >> 16) & 255) * r.range(.82, 1.08), ((c >> 8) & 255) * r.range(.82, 1.08), (c & 255) * r.range(.82, 1.08)].map(v => Math.min(255, v))); g.sphere(X, Y, Z, .066, 7, 5); } g.pop(); }
  if (b - a - n * .62 > .5) { const x = b - .32; g.push().move(x, 0, .38); g.mat(L.PLANK, 0xb0906a).lathe([[.22, 0], [.265, .2], [.275, .36], [.265, .52], [.22, .72]], 14); g.mat(L.STEEL, 0x57524a); for (const [y, q] of [[.1, .252], [.26, .278], [.47, .278], [.62, .252]]) g.lathe([[q, y - .02], [q + .004, y + .02]], 14); g.mat(L.PLANK, 0xcab08a).prism(Array.from({ length: 12 }, (_, i) => [Math.cos(i * PI / 6) * .2, Math.sin(i * PI / 6) * .2]), .6, .68, { sides: false }); g.pop(); }
}

/** Shopfront between a and b, head at hd: show windows on a panelled base, small lights above, the door set back between slanting panes. */
function front(g, s, hd, P, D, S, r2) {
  const { a, b, d = 'c', trade = '', name = '' } = s, sw = s.name && !s.let ? SHOW.find(v => v[0].test(trade + ' ' + name)) : null, C = P[2], y0 = .52, y1 = hd - Math.min(.72, hd * .21), tr = y1 + .07, top = hd - .06, z = D ? -.03 : .03, bar = /SALOON/.test(trade + name); let sd = Math.round(s.a * 37 + hd * 91 + (s.no | 0)) & 255, said = 0;
  g.mat(L.PAINT, P[1]); for (const [x, u, v] of [[a, s.a0 ? .012 : 0, 0], [b - .17, 0, s.b1 ? .012 : 0]]) g.box(x - u, -.6, -.06, x + .17 + v, hd, .09, 'kb'); if (D) g.box(a - .01, hd - .06, -.06, b + .01, hd + .03, .13, 'k');
  const x0 = a + .17, x1 = b - .17, N = x1 - x0 > 9 ? Math.round((x1 - x0) / 5.2) : 1, w = (x1 - x0) / N;
  for (let i = 0; i < N; i++) {
    const p = x0 + i * w, q = p + w, has = d !== 0 && i === N >> 1, dw = w > 4.6 ? 1.5 : .95, rb = dw / 2 + .14, rf = rb + .32, ed = .85, k = d === 'c' && w < 2 * rf + 1.7 ? 'r' : d, c = k === 'l' ? p + rf + .06 : k === 'r' ? q - rf - .06 : (p + q) / 2; if (i) { g.mat(L.PAINT, P[1]).box(p - .07, -.6, -.06, p + .07, hd, .08, 'kb'); }
    const pane = (A, B) => {
      if (B - A < .28) { if (B - A > .01) { g.mat(L.PAINT, C); rect(g, A, -.6, B, y1, D ? .01 : .03); } return; }
      g.mat(L.PAINT, C); rect(g, A, -.6, B, y0, D ? .02 : .03); glass(g, A, y0, B, y1, z, sd += 53);
      if (S && sw && B - A > .7) { const u = show(S, sw[1]), W = B - A - .1, f = Math.min(1, W / 2.4), o = ((sd * 7) % 10) / 10 * (1 - f), n = Math.ceil(W / 2.4 - .01), h = Math.min(1.24, y1 - y0 - .1); for (let j = 0; j < n; j++) { const X0 = A + .05 + W * j / n, q = n > 1 ? (j % 2 ? [1, 0] : [0, 1]) : [o, o + f]; S.on(g, [lerp(u[0], u[2], Math.min(...q)), u[1], lerp(u[0], u[2], Math.max(...q)), u[3]], X0, sw[1] === 'MEAT' ? y1 - h - .03 : y0 + .05, W / n, h, .036, .9); } if (sw[2] && B - A > 1.25 && !said) { said = 1; const w = Math.min(B - A - .4, sw[2].length * .2 + .3); S.on(g, S.text(sw[2], 1.6, .26, { fg: '#e9c978', shade: '#1c1610', px: 40 }), (A + B) / 2 - w / 2, sw[1] === 'MEAT' ? y0 + .62 : y1 - .42, w, .26, .039, .3); } }
      if (!D) return; g.mat(L.PAINT, C); const m = B - A > 2.7 ? 2 : 1; g.box(A, y0 - .02, -.06, B, y0 + .06, .07, 'k'); for (let j = 0; j <= m; j++) { const X = clamp(lerp(A, B, j / m), A + .03, B - .03); g.box(X - .03, y0 + .06, -.06, X + .03, y1, .046, 'kbt'); }
      const n = Math.max(1, Math.round((B - A) / .8)); g.tint(P[1]); for (let j = 0; j < n; j++) { const X0 = lerp(A, B, j / n) + .08, X1 = lerp(A, B, (j + 1) / n) - .08; for (const [e, f, h, t] of [[X0, .1, X1, .14], [X0, y0 - .14, X1, y0 - .1], [X0, .1, X0 + .04, y0 - .1], [X1 - .04, .1, X1, y0 - .1]]) g.box(e, f, .02, h, t, .034, 'k'); }
    };
    glass(g, p, tr, q, top, z, sd += 53, 200, 0xf4e6c4, [.4, 0, .6, .3]); g.mat(L.PAINT, C); if (D) { g.box(p, y1, -.06, q, tr, .05, 'k'); const n = Math.max(2, Math.round(w / .42)); for (let j = 0; j <= n; j++) { const X = lerp(p + .02, q - .02, j / n); g.box(X - .016, tr, -.05, X + .016, top, .02, 'kbt'); } } else rect(g, p, y1, q, tr, .035);
    if (!has) { pane(p, q); continue; }
    const dy = .1, dh = Math.min(2.15, y1 - dy - .3), dt = clamp(y1 - dy - dh - .17, 0, .6), PD = [P[0], P[1], C]; if (!D) { pane(p, c - rb); pane(c + rb, q); if (bar) glass(g, c - dw / 2, dy, c + dw / 2, y1, .03, sd += 9, 120, 0xc8a878); else door(g, c, dy, PD, false, { w: dw, h: dh, transom: dt }); continue; }
    pane(p, c - rf); pane(c + rf, q); for (const e of [-1, 1]) along(g, e < 0 ? [c - rf, 0] : [c + rb, -ed], e < 0 ? [c - rb, -ed] : [c + rf, 0], (l) => { g.mat(L.PAINT, C); rect(g, 0, -.3, l, y0, 0, [.5, .5, .8, .8]); glass(g, 0, y0, l, y1, 0, sd += 31); g.mat(L.PAINT, C); g.box(0, y0 - .02, 0, l, y0 + .05, .03, 'k'); for (const X of [.02, l - .02]) g.box(X - .03, y0, 0, X + .03, y1, .03, 'kbt'); });
    g.mat(L.CONC, 0xcfc6b6); g.quad([c - rf, dy, .05], [c + rf, dy, .05], [c + rb, dy, -ed], [c - rb, dy, -ed]); g.quad([c - rf, -.6, .05], [c + rf, -.6, .05], [c + rf, dy, .05], [c - rf, dy, .05]); g.mat(L.VGROOVE, 0xe0d8c4); g.ao = .5; g.quad([c - rb, y1 + .004, -ed], [c + rb, y1 + .004, -ed], [c + rf, y1 + .004, 0], [c - rf, y1 + .004, 0]); g.ao = 1;
    g.push().move(0, 0, -ed); g.mat(L.PAINT, C); rect(g, c - rb, dy, c + rb, y1, -.01, [.7, .7, .6, .6]); if (bar) { glass(g, c - dw / 2, dy, c + dw / 2, y1 - .06, .004, sd += 9, 130, 0xc8a878); g.mat(L.PAINT, 0x5a3620); for (const e of [-1, 1]) { const A = e < 0 ? c - dw / 2 : c + .012, B = A + dw / 2 - .012; g.box(A, .5, .02, A + .06, 1.62, .055); g.box(B - .06, .5, .02, B, 1.62, .055); for (const Y of [.5, 1.02, 1.54]) g.box(A + .06, Y, .02, B - .06, Y + .08, .055); for (let j = 0; j < 7; j++) for (const Y of [.6, 1.12]) g.box(A + .06, Y + j * .06, .024, B - .06, Y + j * .06 + .035, .05, 'k'); } } else if (dw > 1.2) for (const e of [-1, 1]) door(g, c + e * dw / 4, dy, PD, D, { w: dw / 2 - .01, h: dh, transom: dt }); else door(g, c, dy, PD, D, { w: dw, h: dh, transom: dt }); g.pop();
  }
  if (D && /GROC/.test(trade)) { const e = d === 'l' ? [x0 + 1.75, x1] : [x0, d === 'r' ? x1 - 1.75 : (x0 + x1) / 2 - 1.1]; if (e[1] - e[0] > .6) goods(g, e[0], e[1], r2); }
  if (/BARBER/.test(trade)) pole(g, d === 'c' && b - a > 3.9 ? (a + b) / 2 - 1.05 : a + .3, D); if (D && /SHOE/.test(trade)) hung(g, a + .3, Math.min(hd - .55, 2.75), 'boot'); if (D && /DRUG/.test(trade + name) && d !== 0) hung(g, a + .3, Math.min(hd - .55, 2.75), 'mortar');
  if (S && s.no) S.on(g, S.text(String(s.no), .42, .15, { fg: '#f2dca0', shade: '#1c1610', px: 40 }), (N > 1 ? x0 + (N >> 1) * w + w / 2 : d === 'l' ? x0 + .98 : d === 'r' ? x1 - .98 : b - a < 5 && b - a - .34 < 2 * .935 + 1.7 ? x1 - .7 : (a + b) / 2) - .21, tr + .14, .42, .15, .045);
  if (S && s.let) S.on(g, S.text('TO LET', .8, .4, { bg: '#f1ead6', fg: '#8a2a1c', px: 44 }), a + 1.4, 1.35, .8, .4, .06);
}
/** Wide doors of boards for smiths, stables and workshops, with a window on each side; or the red doors of an engine house. */
function yardDoor(g, s, hd, P, D, S) {
  const { a, b, k } = s, eng = k === 'engine', w = b - a, dw = eng ? 3 : Math.min(3.2, w * .5), dh = Math.min(eng ? 3.2 : 2.9, hd - .1), c = eng ? a + w * .42 : (a + b) / 2, col = eng ? 0x7a2018 : P[2], n = 2; g.mat(eng ? L.PAINT : L.VGROOVE, col); rect(g, c - dw / 2, .03, c + dw / 2, dh, .03); g.mat(L.PAINT, P[1]);
  if (D) { g.box(c - dw / 2 - .14, -.1, 0, c - dw / 2, dh + .14, .08, 'k'); g.box(c + dw / 2, -.1, 0, c + dw / 2 + .14, dh + .14, .08, 'k'); g.box(c - dw / 2 - .18, dh, 0, c + dw / 2 + .18, dh + .16, .1, 'k'); for (let i = 0; i < n; i++) { const x0 = c - dw / 2 + i * dw / n + .02, x1 = x0 + dw / n - .04; g.mat(L.PAINT, eng ? 0x8c2a20 : P[1]); for (const [A, B, E, F] of [[x0, .05, x0 + .12, dh - .02], [x1 - .12, .05, x1, dh - .02], [x0, .05, x1, .19], [x0, dh * .52, x1, dh * .52 + .12], [x0, dh - .16, x1, dh - .02]]) g.box(A, B, .03, E, F, .065, 'k'); if (eng) glass(g, x0 + .16, dh * .52 + .16, x1 - .16, dh - .2, .045, i * 90 + 20, 130); else g.beam([i ? x0 + .1 : x1 - .1, .2, .05], [i ? x1 - .1 : x0 + .1, dh * .52, .05], .11, .03, [0, 0, 1], false); } }
  const W = [P[0], P[1], P[2]]; for (const [A, B] of [[a, c - dw / 2 - .2], [c + dw / 2 + .2, b]]) if (eng && A > c) { door(g, (A + B) / 2, .06, W, D, { w: .95, h: 2.15, transom: .5 }); } else for (let i = 0, m = Math.floor((B - A) / 1.7); i < m; i++) win(g, lerp(A, B, (i + .5) / m), 1.05, 1.0, Math.min(1.35, hd - 1.35), W, D, { mun: 3, rows: 2, lit: 40 });
  if (S && s.no) S.on(g, S.text(String(s.no), .42, .15, { fg: '#ecd394', shade: '#1c1610', px: 40 }), c - .21, Math.min(dh + .2, hd - .16), .42, .15, .12);
}
/** A room for readers or a club: a plain door and plain windows. */
function hall(g, s, hd, P, D, S) { const { a, b } = s, c = (a + b) / 2, m = Math.max(1, Math.floor((b - a - 1.6) / 3.4)); door(g, c, .1, P, D, { w: 1.5, h: 2.1, transom: Math.min(.5, hd - 2.5) }); g.mat(L.CONC, 0xcfc6b6).box(c - 1, -.6, 0, c + 1, .1, .5, 'k'); for (const [A, B] of [[a, c - .95], [c + .95, b]]) for (let i = 0; i < m; i++) win(g, lerp(A, B, (i + .5) / m), .8, Math.min(1.5, (B - A) / m - .5), hd - 1.05, P, D, { mun: 3, rows: 2 }); if (S && s.no) S.on(g, S.text(String(s.no), .42, .15, { fg: '#ecd394', shade: '#1c1610', px: 40 }), c - .21, 2.36, .42, .15, .1); }

/** A bay on the upper floor from a to b, d deep. 'hood': square, under its own little roof, as at 6013-6017 Shattuck; otherwise with slanting sides. */
function oriel(g, a, b, d, y0, y1, kind, W, P, D) {
  const sq = kind === 'hood', c = sq ? 0 : Math.min(d * .9, (b - a) * .26), Q = [[a, 0], [a + c, d], [b - c, d], [b, 0]]; for (let i = 0; i < 3; i++) along(g, Q[i], Q[i + 1], (l) => {
    g.mat(W[0], W[1]); rect(g, 0, y0, l, y1, 0, [.92, .92, .72, .72]); const sill = y0 + (sq ? 1.12 : .8), h = Math.min(1.62, y1 - sill - .38); if (i === 1 && l > 2) { const w = Math.min(1.1, (l - .9) / 2); for (const e of [-1, 1]) win(g, l / 2 + e * (w / 2 + .1), sill, w, h, P, D); } else if (i === 1 ? l > .8 : l > .62) win(g, l / 2, sill, i === 1 ? Math.min(1.05, l - .4) : Math.min(.72, l - .3), h, P, D);
    if (!D) return; g.mat(L.PAINT, P[1]); g.box(0, y0, 0, l, y0 + .13, .05, 'k'); g.box(0, sill - .36, 0, l, sill - .3, .03, 'k'); g.box(0, y1 - .2, 0, l, y1, .04, 'k'); for (const x of [.03, l - .03]) g.box(x - .04, y0 + .13, 0, x + .04, y1 - .2, .025, 'kbt'); });
  g.mat(L.PAINT, P[1]); g.ao = .55; g.quad([a, y0, 0], [b, y0, 0], [b - c, y0, d], [a + c, y0, d]); g.ao = 1; if (D && !sq) { const e = .16; for (const [m, n] of [[0, 1], [1, 2], [2, 3]]) { const A = Q[m], B = Q[n], t = q => [lerp(q[0], (a + b) / 2, e), q[1] * .55]; g.quad([t(A)[0], y0 - .2, t(A)[1]], [t(B)[0], y0 - .2, t(B)[1]], [B[0], y0, B[1]], [A[0], y0, A[1]]); } }
  const o = sq ? .38 : .15, th = sq ? .1 : .14, up = sq ? .42 : .2, E = [[a - o, 0], [a + c - o * (sq ? 1 : .6), d + o], [b - c + o * (sq ? 1 : .6), d + o], [b + o, 0]]; g.mat(L.PAINT, P[1]); for (let i = 0; i < 3; i++) g.quad([E[i][0], y1, E[i][1]], [E[i + 1][0], y1, E[i + 1][1]], [E[i + 1][0], y1 + th, E[i + 1][1]], [E[i][0], y1 + th, E[i][1]]); g.ao = .6; g.quad([a - o, y1, 0], [b + o, y1, 0], [E[2][0], y1, d + o], [E[1][0], y1, d + o]); g.ao = 1;
  g.mat(L.ROOF, P[3]); const in_ = sq ? d + o : .1, R = [[a - o + in_ * .8, y1 + th + up, .01], [b + o - in_ * .8, y1 + th + up, .01]]; g.quad([E[1][0], y1 + th, E[1][1]], [E[2][0], y1 + th, E[2][1]], R[1], R[0]); g.tri([E[0][0], y1 + th, 0], [E[1][0], y1 + th, E[1][1]], R[0]); g.tri([E[2][0], y1 + th, E[2][1]], [E[3][0], y1 + th, 0], R[1]);
}
/** Round bay on the corner at the left end of the front (local frame of the building). i: its axis inside both walls, R: radius. */
function turret(g, X, Z, i, R, y0, y1, W, P, D) {
  const f = Math.acos(clamp(i / R, 0, 1)), t0 = -PI / 2 - f, t1 = f, w = .92 / R, gap = (t1 - t0 - 3 * w) / 4, at = t => [Math.sin(t) * R, Math.cos(t) * R], parts = []; let t = t0; for (let k = 0; k < 4; k++) { const m = Math.max(1, Math.round(gap / .28)); for (let j = 0; j < m; j++) parts.push([t + gap * j / m, t + gap * (j + 1) / m, 0]); t += gap; if (k < 3) { parts.push([t, t + w, 1]); t += w; } }
  g.push().move(X + i, 0, Z - i); for (const [a, b, o] of parts) along(g, at(a), at(b), (l) => { g.mat(W[0], W[1]); rect(g, 0, y0, l, y1, 0, [.92, .92, .72, .72]); if (o) win(g, l / 2, y0 + 1.12, l - .24, Math.min(1.45, y1 - y0 - 1.5), P, D); if (D) { g.mat(L.PAINT, P[1]); g.box(0, y0, 0, l, y0 + .12, .04, 'k'); g.box(0, y1 - .22, 0, l, y1, .035, 'k'); } });
  const n = D ? 32 : 14; g.mat(L.PAINT, P[1]); g.lathe([[R - .4, y0 - .12], [R, y0]], n); g.lathe([[R + .02, y1 - .02], [R + .1, y1 + .02], [R + .2, y1 + .14], [R + .32, y1 + .2], [R + .34, y1 + .3], [R * .5, y1 + .46]], n); g.pop();
}

/** Paving from the wall out to the public sidewalk, for the few inches or feet by which a store stands back from its lot line. */
export function apron(g, A, B, { gy, wp, T, base }) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], o = [-u[1], u[0]], at = (t, d) => [A[0] + u[0] * t + o[0] * d, A[1] + u[1] * t + o[1] * d], far = t => { let d = 0; while (d < 3.4 && T.W.blockAt(...wp(...at(t, d)))) d += .1; return d; }, n = Math.max(1, Math.ceil(l / 2.5)), D = Array.from({ length: n + 1 }, (_, i) => far(clamp(l * i / n, .1, l - .1))); if (Math.max(...D) > 3.3) return;
  g.mat(L.CONC, 0xe4ddd0); for (let i = 0; i < n; i++) { const p = (t, d) => { const [x, z] = at(t, d); return [x, gy(x, z) + .02 - base, z]; }, a = l * i / n, b = l * (i + 1) / n; g.quad(p(a, D[i] + .12), p(b, D[i + 1] + .12), p(b, -.05), p(a, -.05)); }
}
/** One side of a building: ground floor, floors above, cornice. */
function side(g, u, q, A, B, last, next, D, S, X) {
  const { H, G, n, P, W, r, r2, hd } = X; if (q.s || q.d) apron(g, A, B, X); along(g, A, B, (l, t) => {
    const s = (q.s || []).map(([a, b, no, name, trade, more]) => { const v = [t(a), t(b)].sort((m, n) => m - n), o = more?.over; return { a: Math.max(0, v[0]), b: Math.min(l, v[1]), a0: v[0] < .02, b1: v[1] > l - .02, no, name, trade, ...more, ...(o && { over: [t(o[0]), t(o[1])] }) }; }).sort((m, n) => m.a - n.a), shop = s.length > 0, pf = shop && n === 1 && !u.tower ? .42 : 0, top = H + pf, cor = shop || q.cor, ao = [.8, .8, 1, 1];
    const tw = X.tw, J = tw && (q === u.l || q === u.f) ? tw[1] + Math.sqrt(Math.max(0, tw[2] ** 2 - tw[1] ** 2)) : 0, cut = J > 0, cx = q === u.l ? [0, l - J] : [J, l];
    g.mat(W[0], W[1]); if (cut) { rect(g, 0, hd, l, X.ty[0]); rect(g, cx[0], X.ty[0], cx[1], X.ty[1]); rect(g, 0, X.ty[1], l, top); if (!D) rect(g, 0, -1, l, hd, 0, ao); } else if (!D) rect(g, 0, -1, l, top, 0, ao); if (D) { const open = s.filter(v => !v.k); for (const [a, b] of rest(l, open)) rect(g, a, -1, b, hd, 0, ao); if (!cut) rect(g, 0, hd, l, top); if (pf) { g.push().move(l, 0, -.16).rotY(PI); rect(g, 0, H - .1, l, top); g.pop(); } } if (pf) g.mat(L.PAINT, P[1]).box(0, top - .02, -.2, l, top + .02, 0);
    if (D && !u.tower) { g.mat(L.PAINT, P[1]); if (W[0] === L.CLAP) for (const [x0, x1] of [[-.02, .1], [l - .1, l + .02]]) if (!cut || (x0 < 0) !== (q === u.f)) g.box(x0, shop && s.some(v => !v.k && v.a < x1 && v.b > x0) ? hd : -.6, 0, x1, top - (cor ? .4 : 0), .025, 'kbt'); if (!cor) g.box(-.02, H - .2, 0, l + .02, H, .04, 'k'); }
    const ink = r.int(0, INK.length - 1), aw = r(), ac = r.pick([0x8c3a2c, 0x3f5a46, 0xb08a4a, 0x4a5a70, 0x7a6248]); s.forEach((v, i) => {
      if (v.k === 'barn' || v.k === 'engine') yardDoor(g, v, hd, P, D, S); else if (v.k === 'hall') hall(g, v, hd, P, D, S); else if (v.k === 'door') { door(g, (v.a + v.b) / 2, .1, P, D, { w: Math.min(1, v.b - v.a - .3), h: 2.1, transom: Math.max(0, hd - 2.4) }); g.mat(L.CONC, 0xcfc6b6).box(v.a + .1, -.6, 0, v.b - .1, .1, .35, 'k'); } else front(g, v, hd, P, D, S, r2);
      const y = u.sign ?? hd + .06, sh = u.sh ?? Math.min(.66, n > 1 ? G - hd - .1 : top - hd - .5), c = INK[(ink + i * 2) % INK.length], long = v.trade ? v.name.length + v.trade.length * .8 : (v.name || '').length; if (v.k === 'door') return; const [oa, ob] = v.over || [v.a, v.b], w = v.name ? Math.min(ob - oa - .24, Math.max(2.4, long * sh * .62 + .6)) : ob - oa - .5, x = (oa + ob) / 2 - w / 2;
      if (v.name) { if (D) { g.mat(L.PAINT, P[1]); g.box(x - .05, y - .05, 0, x + w + .05, y + sh + .05, .1, 'k'); } if (S) S.on(g, board(S, w, sh, v.name, v.trade || '', c), x, y, w, sh, .115); } else if (D && !v.k && n === 1) { g.mat(L.PAINT, P[1]); for (const [a, b, e, f] of [[x, y, x + w, y + .04], [x, y + sh - .04, x + w, y + sh], [x, y, x + .04, y + sh], [x + w - .04, y, x + w, y + sh]]) g.box(a, b, 0, e, f, .035, 'k'); }
      if (!v.k && /GROC|MEAT|DRY|DAIRY|CREAM|DRUG|SHOES/.test((v.trade || '') + v.name) && hd > 2.6 && (aw * 7 + i * .37) % 1 < .62) { const drop = Math.min(.8, hd - 2.42); if (drop > .1) awning(g, v.a + .1, v.b - .1, hd - .02, drop < .4 ? 1.15 : 1.5, drop, ac, D); }
    });
    for (const [at, no] of q.d || []) { const x = t(at), dh = Math.min(2.12, hd - .6); door(g, x, .1, P, D, { w: .9, h: dh, transom: Math.min(.55, hd - dh - .3) }); g.mat(L.CONC, 0xcfc6b6).box(x - .6, -.6, 0, x + .6, .1, .3, 'k'); if (S && no) S.on(g, S.text(String(no), .36, .13, { fg: '#ecd394', shade: '#1c1610', px: 40 }), x - .18, dh + .2, .36, .13, .1); }
    for (const v of q.w || []) win(g, t(v), .95, .95, Math.min(1.6, hd - 1.25), P, D);
    // upstairs
    const F = Math.ceil(n) - 1, fh = F ? (H - G) / F : 0; for (let f = 0; f < F; f++) { const y = G + f * fh, bays = (q.b || []).map(([a, b, k]) => { const v = [t(a), t(b)].sort((m, n) => m - n); return { a: v[0], b: v[1], k }; }).sort((m, n) => m.a - n.a);
      for (const v of bays) oriel(g, Math.max(.06, v.a), Math.min(l - .06, v.b), v.k === 'hood' ? .6 : .72, v.k === 'hood' ? 3.2 : y + .1, v.k === 'hood' ? 6.3 : y + fh - .46, v.k, W, P, D);
      if (n === 1.5) { const m = Math.max(1, Math.round(l / 3)); if (!q.q) for (let i = 0; i < m; i++) win(g, l * (i + .5) / m, y + .5, .8, .85, P, D); continue; } if (q.u) { for (const [at, sill, w, h] of q.u) win(g, t(at), sill, w, h, P, D); continue; } if (q.q) continue;
      const free = rest(l, [...bays.map(v => ({ a: v.a - .3, b: v.b + .3 })), ...(q.tw ? [{ a: Math.min(t(q.tw[0]), l), b: l }] : [])].sort((m, n) => m.a - n.a)); for (const [a, b] of free) { const m = shop ? Math.floor((b - a + .9) / 2.5) : Math.floor((b - a) / 3.3); for (let i = 0; i < m; i++) win(g, lerp(a, b, (i + .5) / m), y + .85, 1, Math.min(1.7, fh - 1.35), P, D); } }
    if (cor && !u.tower) cornice(g, l, top + (n > 1 ? .02 : -.04), last, next, P, D, n > 1 ? 1 : .72); if (D && F && shop) { g.mat(L.PAINT, P[1]); g.box(-.02, G - .02, 0, l + .02, G + .08, .07, 'k'); }
  });
}

/** The buildings on one surveyed footprint. */
export function stores(g, h, D, S, { T, gy, wp }) {
  const list = SHOPS[h.x + ',' + h.z], r = RNG(h.x * 9.1 + h.z * 3.3), r2 = RNG(h.x + h.z * 7), P0 = r.pick(PAINT), solid = []; let first = null, k = 0;
  for (const u of list) {
    if (u.house) { building(g, { x: h.x, z: h.z - 8, f: 3, a: 0, s: 9.4, ...u.house }, D, gy); solid.push(...u.house.r); continue; }
    if (u.roof) { const b = first; g.push().move(0, b, 0); for (const [x0, z0, x1, z1] of u.roof) { g.mat(L.PLANK, 0xc8bba4).box(x0, 3.02, z0, x1, 3.1, z1); g.mat(L.PAINT, 0x57524a); g.quad([x0, 3.12, z1], [x1, 3.12, z1], [x1, 3.14, z0], [x0, 3.14, z0]); } g.mat(L.PAINT, 0xf1eee3); for (const [x, z] of [[-3.55, 5.66], [-.3, 5.66], [3, 5.66], [6.16, 5.66], [6.16, 1.85]]) g.cbox(x, -.4, z, .13, 3.44, .13, 'bt'); g.box(-3.7, 2.86, 5.6, 6.3, 3.02, 5.72); g.box(6.1, 2.86, 1.7, 6.22, 3.02, 5.7); g.pop(); continue; }
    const p = outline(u), H = u.h * FT, n = u.n || 1, m = u.m, P = u.c || (k && list[0].c ? list[0].c : k && !u.f && !u.r && !u.l ? P0 : k++ ? r.pick(PAINT) : P0), G = n > 1 ? u.g ?? Math.min(4.1, H - 3.2 * (Math.ceil(n) - 1) + (n === 1.5 ? 1.2 : 0)) : H, hd = u.hd ?? (n > 1 ? G - .78 : Math.max(2.15, H - .74));
    const W = m === 'brick' ? [L.BRICK, 0xf6e6dc] : m === 'iron' ? [L.CORR, 0xc9c8c0] : m === 'concrete' ? [L.CONC, 0xd9d3c4] : m === 'plaster' ? [L.STUCCO, 0xd8cdb4] : m === 'plank' ? [L.PLANK, 0xb8a88e] : [L.CLAP, P[0]], K = SIDES; k ||= 1;
    const i0 = p.findIndex((_, i) => u[K[i]]?.s), e = i0 < 0 ? 0 : i0, a = p[e], b = p[(e + 1) % p.length], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, nl = Math.hypot(b[0] - a[0], b[1] - a[1]), out = [-(b[1] - a[1]) / nl, (b[0] - a[0]) / nl], base = i0 < 0 && first !== null ? first : gy(mx + out[0] * .6, mz + out[1] * .6); first ??= base;
    g.push().move(0, base, 0); const tw = u.l?.tw, ty = [G + .06, Math.min(H - .72, G + 2.94)], X = { H, G, n, P, W, r, r2, hd, T, gy, wp, base, tw, ty: [ty[0], ty[1] + .3] }, cor = i => { const q = u[K[(i + p.length) % p.length]]; return !!(q && (q.s || q.cor)); }; p.forEach((A, i) => side(g, u, u[K[i]] || {}, A, p[(i + 1) % p.length], cor(i - 1), cor(i + 1), D, S, X)); if (tw) turret(g, p[0][0], p[0][1], tw[1], tw[2], ty[0], ty[1], W, P, D);
    const xs = p.map(q => q[0]), zs = p.map(q => q[1]), bb = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; if (u.x && p.length === 4 || u.x && p.length === 5) { const q = p.length === 5 ? [-5.6, bb[1], bb[2], bb[3]] : bb; hip(g, q[0], q[1], q[2], q[3], H + .02, .34, m === 'plank' ? .4 : .16, P, D); if (p.length === 5) { g.mat(L.TARROOF, 0xffffff).prism(p, H - .06, H - .02, { sides: false }); } } else if (u.tower) { hip(g, bb[0], bb[1], bb[2], bb[3], H, .8, .3, P, D); } else g.mat(L.TARROOF, 0xffffff).prism(p, H - .06, H - .03, { sides: false });
    if (u.tower) { g.mat(L.LATTICE, P[1]); for (let i = 0; i < 4; i++) along(g, p[i], p[(i + 1) % 4], (l) => { g.mat(L.PLANK, 0x6a5f50); rect(g, .35, H - 2.1, l - .35, H - .5, .02); if (D) { g.mat(L.PAINT, P[1]); for (let y = H - 2.05; y < H - .55; y += .19) g.box(.35, y, 0, l - .35, y + .05, .07, 'k'); g.box(.25, H - 2.2, 0, .35, H - .4, .08, 'k'); g.box(l - .35, H - 2.2, 0, l - .25, H - .4, .08, 'k'); } }); }
    if (u.stack) { const [x, z, t] = u.stack; g.mat(L.STEEL, 0x4a4640).rod([x, H - .3, z], [x, t, z], .24, .22, D ? 14 : 7); if (D) g.rod([x, t - .1, z], [x, t + .05, z], .27, .27, 14); }
    g.pop(); if (!u.p) solid.push(u.a); else { const N = 5; for (let i = 0; i < N; i++) { const x0 = lerp(bb[0], bb[2], i / N), x1 = lerp(bb[0], bb[2], (i + 1) / N), x = (x0 + x1) / 2; let lo = 1e9, hi = -1e9; p.forEach((A, j) => { const B = p[(j + 1) % p.length]; if ((A[0] - x) * (B[0] - x) <= 0 && Math.abs(A[0] - B[0]) > 1e-6) { const z = lerp(A[1], B[1], (x - A[0]) / (B[0] - A[0])); lo = Math.min(lo, z); hi = Math.max(hi, z); } }); if (hi > lo) solid.push([x0, lo, x1, hi]); } }
  }
  return { P: P0, st: 'shop', base: 0, ridge: 8, solid };
}
