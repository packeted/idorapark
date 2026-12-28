// Who speaks. Every voice is one of Kokoro's or a blend of two, so that a park full of people does not sound like six.
// up: made higher afterwards, the way a child's shorter throat does it; pace: how fast.
export const VOICES = {
  // men
  michael: { v: { am_michael: 1 } }, fenrir: { v: { am_fenrir: 1 } }, puck: { v: { am_puck: 1 } },
  gus: { v: { am_fenrir: .5, am_onyx: .5 } }, ned: { v: { am_puck: .6, am_liam: .4 } }, art: { v: { am_fenrir: .6, am_eric: .4 } },
  joe: { v: { am_michael: .5, am_echo: .5 } }, roy: { v: { am_puck: .5, am_fenrir: .5 } }, george: { v: { bm_george: .5, am_michael: .5 } },
  carl: { v: { am_onyx: .5, am_michael: .5 } }, lewis: { v: { bm_lewis: .5, am_michael: .5 }, pace: .94 }, frank: { v: { bm_fable: .4, am_puck: .6 } },
  // women
  heart: { v: { af_heart: 1 } }, bella: { v: { af_bella: 1 } }, sarah: { v: { af_sarah: 1 } }, kore: { v: { af_kore: 1 } }, aoede: { v: { af_aoede: 1 } },
  nora: { v: { af_nova: .5, af_heart: .5 } }, emma: { v: { bf_emma: .6, af_sarah: .4 } }, alma: { v: { af_alloy: .5, af_bella: .5 } }, rose: { v: { af_kore: .5, af_heart: .5 } },
  iris: { v: { bf_isabella: .5, af_heart: .5 } }, june: { v: { af_aoede: .5, af_bella: .5 } }, ruth: { v: { af_river: .5, af_sarah: .5 } }, jess: { v: { af_jessica: .5, af_heart: .5 } },
  // boys and girls
  tim: { v: { af_sarah: 1 }, up: 1.2 }, bud: { v: { af_kore: 1 }, up: 1.3 }, lou: { v: { af_aoede: .5, af_nova: .5 }, up: 1.24 }, hal: { v: { af_jessica: .5, af_sarah: .5 }, up: 1.16 },
  dot: { v: { af_heart: 1 }, up: 1.2 }, may: { v: { af_bella: .5, af_jessica: .5 }, up: 1.22 }, ivy: { v: { af_sky: .5, af_heart: .5 }, up: 1.26 },
};

/** Who speaks in each conversation, in the order in which they first open their mouths. */
export const CAST = {
  ninth: ['michael', 'fenrir'], stairs: ['heart', 'puck'], trot: ['bella', 'sarah'], blame: ['gus', 'kore'], meeting: ['aoede', 'nora'], ballot: ['ned', 'heart'], age: ['emma', 'alma'],
  newyork: ['dot', 'june'], cityhall: ['art', 'joe'], eight: ['rose', 'ruth'], strike: ['roy', 'george'], lifeboats: ['iris', 'bella'], pole: ['carl', 'frank'], harbor: ['lewis', 'jess'],
  crocker: ['sarah', 'kore'], hen: ['may', 'aoede'], poodle: ['michael', 'tim'], slow: ['fenrir', 'puck'], newsies: ['bud', 'lou'], thorpe: ['hal', 'gus'], teddy: ['ned', 'art'], club: ['joe', 'roy'],
  coat: ['heart', 'emma'], tent: ['nora', 'george'], cadillac: ['carl', 'frank'], phone: ['alma', 'rose'], hens: ['iris', 'june'], comet: ['ruth', 'lewis'], broncho: ['tim', 'bud'],
  movies: ['michael', 'jess'], genoa: ['fenrir', 'puck'], lights: ['bella', 'gus'], bedtime: ['lou', 'sarah'], lastcar: ['kore', 'ned'], dime: ['hal', 'bud'], dog: ['aoede', 'art'], step: ['heart', 'joe'],
  raise: ['roy', 'nora'], bluedress: ['emma', 'george'], iron: ['alma', 'carl'], typing: ['rose', 'june'], feathers: ['iris', 'ruth'], frog: ['jess', 'tim'], motorman: ['lou', 'lewis'],
  cannery: ['ivy', 'frank'], nextdoor: ['dot', 'may'], twins: ['ivy', 'hal'], dollar: ['tim', 'dot'], syndicate: ['michael', 'bella'], fence: ['bud', 'lou'], lanterns: ['may', 'sarah'],
  lamb: ['kore', 'fenrir'], free: ['aoede', 'heart'], opera: ['nora', 'puck'], oldstand: ['emma', 'gus'], ragtime: ['alma', 'ned'], drum: ['art', 'joe'], tuba: ['ivy', 'roy'], sitdown: ['rose', 'june'],
  dinner: ['iris', 'george'], redhot: ['dot', 'ruth'], moving: ['may', 'sarah'], brakeman: ['jess', 'carl'], hatpins: ['bella', 'lewis'], hands: ['hal', 'bud'], chain: ['frank', 'michael'],
  view: ['fenrir', 'kore'], steady: ['puck', 'aoede'], drive: ['tim', 'heart'], volcano: ['lou', 'gus'], canvas: ['ned', 'art'], mat: ['nora', 'joe'], skirt: ['emma', 'alma'], spin: ['rose', 'roy'],
  cone: ['ivy', 'june'], bell: ['iris', 'george'], wet: ['ruth', 'carl'], cigar: ['lewis', 'frank'], tub: ['michael', 'jess'], outside: ['hal', 'fenrir'], organ: ['puck', 'bella'], tooold: ['gus', 'sarah'],
  edward: ['kore', 'aoede'], boats: ['tim', 'ned'], aviator: ['art', 'heart'], cable: ['joe', 'nora'], airship: ['roy', 'george'], schooner: ['dot', 'emma'], plains: ['alma', 'carl'], bear: ['rose', 'lewis'],
  lunch: ['bud', 'lou'], otto: ['may', 'iris'], supper: ['june', 'frank'], canary: ['ruth', 'michael'], shave: ['fenrir', 'puck'], serpentina: ['jess', 'gus'], prize: ['bella', 'ned'],
  portrait: ['sarah', 'art'], crazy: ['kore', 'joe'], crooked: ['roy', 'george'], pinboy: ['carl', 'frank'], seer: ['aoede', 'heart'], skate: ['nora', 'lewis'], bigrink: ['michael', 'fenrir'],
  pavilion: ['puck', 'emma'], oneswing: ['gus', 'alma'], houses: ['ned', 'rose'], church: ['iris', 'june'], chapel: ['ruth', 'art'], school: ['hal', 'bud'], farm: ['joe', 'roy'], window: ['ivy', 'bella'],
  horses: ['tim', 'lou'], coal: ['george', 'frank'], books: ['dot', 'sarah'], soupbone: ['jess', 'kore'], shoes: ['aoede', 'carl'], soda: ['lewis', 'heart'], bellcord: ['hal', 'nora'],
  newcar: ['emma', 'michael'], late: ['alma', 'rose'], fender: ['may', 'fenrir'], boxing: ['tim', 'bud'], punch: ['puck', 'iris'], fortune: ['june', 'ruth'],
  // a few words in passing
  'by-first': ['gus', 'jess'], 'by-hungry': ['ned', 'bella'], 'by-slower': ['sarah', 'art'], 'by-fine': ['joe', 'kore'], 'by-stay': ['aoede', 'roy'], 'by-money': ['george', 'heart'],
  'by-again': ['nora', 'carl'], 'by-fall': ['lewis', 'emma'], 'by-sunday': ['alma', 'frank'], 'by-smell': ['michael', 'rose'], 'by-hand': ['fenrir', 'iris'], 'by-lastride': ['june', 'puck'],
  'by-hurry': ['ruth', 'gus'], 'by-door': ['ned', 'jess'], 'by-letter': ['bella', 'art'], 'by-laugh': ['sarah', 'kore'], 'by-lemonade': ['aoede', 'heart'], 'by-quiet': ['nora', 'emma'],
  'by-baby': ['alma', 'rose'], 'by-dress': ['iris', 'june'], 'by-george': ['joe', 'roy'], 'by-bench': ['george', 'frank'], 'by-match': ['carl', 'fenrir'], 'by-shade': ['lewis', 'puck'],
  'by-coaster': ['lou', 'hal'], 'by-nickel': ['tim', 'bud'], 'by-scared': ['ivy', 'may'], 'by-small': ['lou', 'dot'], 'by-thirsty': ['ivy', 'ruth'], 'by-home': ['dot', 'bella'], 'by-popcorn': ['hal', 'kore'],
  'by-sight': ['jess', 'tim'], 'by-swings': ['may', 'michael'], 'by-front': ['bud', 'gus'],
};
/** Who calls out: the attendants are men; whoever stands at a counter may be either, so those are there twice. */
export const CALLERS = {
  talker: ['fenrir'], fig8: ['puck'], scenic: ['roy'], race: ['ned'], rapids: ['frank'], mgr: ['art'], whirl: ['gus'], slide: ['joe'], tickler: ['michael'], schooner: ['carl'], balloon: ['fenrir'], swing: ['puck'], flying: ['roy'],
  boxball: ['fenrir', 'alma'], pictures: ['art', 'june'], photos: ['michael', 'iris'], lunch: ['puck', 'kore'], shooting: ['gus', 'june'], soda: ['frank', 'aoede'], cones: ['ned', 'jess'], popcorn: ['joe', 'sarah'], candy: ['art', 'bella'], tickets: ['roy', 'rose'], change: ['george'], keepsakes: ['emma'], cats: ['art'],
};
export const CONDUCTOR = 'gus';
/** The company on the Social Whirl, by its letters: see lines.js. */
export const COMPANY = { J: 'roy', W: 'ned', P: 'carl', G: 'heart', M: 'jess', F: 'alma', E: 'tim', S: 'bud', R: 'dot', L: 'may', D: 'ivy', N: 'emma', B: 'gus' };

/** The speller's alphabet turned into the one the voices learned from. */
const LETTERS = [['ʔn', 'tᵊn'], ['ʔ', 't'], ['aɪ', 'I'], ['aʊ', 'W'], ['dʒ', 'ʤ'], ['eɪ', 'A'], ['tʃ', 'ʧ'], ['ɔɪ', 'Y'], ['əl', 'ᵊl'], ['ɚ', 'əɹ'], ['r', 'ɹ'], ['ɐ', 'ə'], ['ɬ', 'l'], ['zn̩t', 'zᵊnt'], ['dnt', 'dᵊnt'], ['oʊ', 'O'], ['ɜːɹ', 'ɜɹ'], ['ɜː', 'ɜɹ'], ['ɪə', 'iə'], ['ː', ''], ['ɾ', 'T'], ['ɹɹ', 'ɹ']];
/** Little words it runs together. */
const APART = ['ɪn ðə', 'ɔn ðə', 'ɔn ðɪ', 'wɪð ðə', 'fəɹ ðə', 'fəɹ ə', 'fəɹ ən', 'fɹʌm ðə', 'ʌv ðə', 'əv ə', 'wʌz ə', 'wʌz ðɪ', 'ðæt ðə', 'tə bi', 'hˌæd ɪt', 'hæd tə', 'hæv bɪn', 'ðɛɹ wˌʌz', 'ðɛɹ ˈɪz', 'ðˈæt wˌʌn', 'I əm', 'dʌz nˈɑt', 'mˈʌst əv', 'ʃˌʊd əv', 'ˌWT əv'].map(s => [s.replace(' ', ''), s]);
/** Names and words it gets wrong. */
const WORDS = [['əlˈAmdə', 'ˌæləmˈidə'], ['ʤɛnˈOə', 'ʤˈɛnOə'], ['nˈuzwIz', 'nˈuziz'], ['pwˈɑɹiəɹ', 'pwˈɑɹiˌA'], ['ˈIdɔɹə', 'Idˈɔɹə'], ['kˈi ɹˈWt', 'kˈi ɹˌut'], ['ʃˈæTʌk', 'ʃˈæTək'], ['wˈIfz', 'wˈIfs'], ['ɡɹˈændmɑ', 'ɡɹˈænmɑ'], ['ðAəɹ', 'ðɛɹ'], ['nˈɑk ˈɛm', 'nˈɑk əm'], ['ɡɛt ˈɛm', 'ɡˈɛt əm'], ['ˈæTɪt', 'ˈæt ɪt'], ['nˌɑTə ', 'nˌɑt ə '], ['æTə ', 'æt ə '], ['ˌWT əv', 'ˌWt əv']];
export const sounds = (s) => { for (const [a, b] of [...LETTERS, ...APART, ...WORDS]) s = s.replaceAll(a, b); return s.replace(/o(?![a-zʊ])/g, 'ɔ'); };
/** Lines where the sense hangs on one word, spelled out so that it is the one that is stressed. */
export const SAY = {
  'And what do you do?': 'ænd wʌt dˌu jˈu dˌu?',
  'Easy getting up, folks! The floor has stopped. It’s you that’s turning!': 'ˈizi ɡˌɛTɪŋ ˈʌp, fˈOks! ðə flˈɔɹ həz stˈɑpt. ɪts jˈu ðæts tˈɜɹnɪŋ!',
};
