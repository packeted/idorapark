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
  ninth: ['michael', 'puck'], stairs: ['sarah', 'ned'], trot: ['iris', 'rose'], blame: ['roy', 'bella'], meeting: ['emma', 'alma'], ballot: ['gus', 'kore'], height: ['jess', 'heart'],
  newyork: ['dot', 'nora'], cityhall: ['joe', 'frank'], eight: ['aoede', 'ruth'], strike: ['fenrir', 'carl'], lifeboats: ['june', 'emma'], pole: ['art', 'michael'], harbor: ['puck', 'iris'],
  crocker: ['bella', 'nora'], hen: ['ivy', 'rose'], poodle: ['george', 'bud'], slow: ['ned', 'lewis'], seer: ['kore', 'june'], newsies: ['lou', 'tim'], thorpe: ['hal', 'fenrir'], teddy: ['lewis', 'roy'],
  lodge: ['frank', 'gus'], fog: ['alma', 'jess'], tent: ['ruth', 'joe'], cadillac: ['fenrir', 'george'], phone: ['heart', 'sarah'], hens: ['rose', 'emma'], comet: ['nora', 'carl'], broncho: ['tim', 'bud'],
  movies: ['michael', 'aoede'], genoa: ['puck', 'joe'], lights: ['heart', 'lewis'], bedtime: ['lou', 'june'], lastcar: ['jess', 'roy'], dime: ['bud', 'hal'], syndicate: ['gus', 'heart'], fence: ['hal', 'lou'],
  lanterns: ['may', 'sarah'], lamb: ['iris', 'michael'], free: ['ruth', 'bella'], ragtime: ['aoede', 'george'], dinner: ['alma', 'puck'], brakeman: ['june', 'frank'], hatpins: ['kore', 'fenrir'], hands: ['bud', 'tim'],
  steady: ['art', 'nora'], drive: ['tim', 'iris'], volcano: ['lou', 'ned'], canvas: ['carl', 'michael'], skirt: ['jess', 'kore'], cone: ['dot', 'alma'], wet: ['bella', 'gus'], tub: ['roy', 'rose'], outside: ['ivy', 'heart'],
  sister: ['sarah', 'bud'], edward: ['nora', 'iris'], cable: ['george', 'june'], airship: ['lewis', 'ned'], schooner: ['may', 'carl'], bear: ['ivy', 'joe'], otto: ['hal', 'ruth'], shave: ['puck', 'gus'], china: ['heart', 'art'],
  portrait: ['rose', 'michael'], crazy: ['kore', 'frank'], boxing: ['tim', 'lou'], skate: ['aoede', 'puck'], pavilion: ['ned', 'bella'], houses: ['joe', 'sarah'], church: ['emma', 'june'], school: ['lou', 'bud'],
  farm: ['lewis', 'fenrir'], horses: ['tim', 'hal'], coal: ['michael', 'carl'], books: ['dot', 'emma'], soupbone: ['bella', 'ruth'], shoes: ['alma', 'roy'], soda: ['frank', 'heart'], bellcord: ['hal', 'bud'], hills: ['iris', 'gus'], late: ['rose', 'nora'],
  punch: ['puck', 'kore'], fortune: ['aoede', 'iris'],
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
  'I asked about you.': 'I ˈæskt əbˌWt jˈu.', 'It’s my rule.': 'ɪts mˈI ɹˌul.', 'And me home with the mumps.': 'ænd mˈi hˈOm wɪð ðə mˈʌmps.', 'I’ve seen the variations. That’s the turkey trot.': 'Iv sˈin ðə vˌɛɹiˈAʃənz. ðˈæts ðə tˈɜɹki tɹˌɑt.',
  'You vote how you like, Albert. I’ll do the same.': 'ju vˈOt hˌW jˈu lˌIk, ˈælbəɹt. ˈIl dˌu ðə sˈAm.', 'So do you, and nobody pays a dime to watch.': 'sˌO dˌu jˈu, ænd nˈObɑdi pˈAz ə dˈIm tə wˈɑʧ.', 'I want to be him.': 'I wˈɔnt tə bi hˈɪm.', 'That’s because of you.': 'ðæts bɪkˈʌz əv jˈu.',
  'Then it’s me.': 'ðˈɛn ɪts mˈi.', 'It didn’t move. We did.': 'ɪt dˈɪdᵊnt mˈuv. wˈi dɪd.', 'It’s my hat.': 'ɪts mˈI hˌæt.', 'And what do you do?': 'ænd wʌt dˌu jˈu dˌu?', 'I could if the floor would.': 'I kˈʊd ɪf ðə flˈɔɹ wʊd.', 'Not mine.': 'nˈɑt mˈIn.',
  'Easy getting up, folks! The floor has stopped. It’s you that’s turning!': 'ˈizi ɡˌɛTɪŋ ˈʌp, fˈOks! ðə flˈɔɹ həz stˈɑpt. ɪts jˈu ðæts tˈɜɹnɪŋ!',
  'What is it, whist?': 'wˌʌt ˈɪz ɪt, wˈɪst?', 'That he should have seen the finish.': 'ðæt hi ʃˈʊd əv sˈin ðə fˈɪnɪʃ.', 'I expect hers was easier to see.': 'I ɛkspˈɛkt hˈɜɹz wʌz ˈiziəɹ tə sˈi.',
};
