// What the machines of the Penny Arcade hand out for a cent: twelve picture cards of the park, twelve love letters from nobody, a horoscope for every
// sign, and fortunes. The words are made up for this place. The fortunes are true: what they foretell has happened since.
import { snapshot, print } from './snap.js';
import { clamp, lerp, store } from './util.js';

/** The twelve picture cards: title, hour, where the camera stands and what it looks at (metres, heights above the ground), and the lens. */
export const VIEWS12 = [
  ['The Main Gate', 11.2, [-15.57, 1.94, -155.81], [-8, 3.4, -174.2], 40],
  ['The Theatre', 11.7, [-40, 3.0, -184.4], [-83, 5.6, -195], 40],
  ['Mountain Slide', 14.1, [-122, 8.5, -225], [-164, 7, -235], 44],
  ['Social Whirl', 14.6, [-118, 4.2, -257], [-110.5, 1.0, -251], 62],
  ['Figure 8 Toboggan', 14.4, [-66, 12, -222], [-96, 3, -262], 58],
  ['Circle Swing', 15.9, [-76, 2.6, -128], [-86, 8.4, -105], 62],
  ['Shoot the Rapids', 15.0, [-27, 4.0, -256], [-10, 3.2, -262], 54],
  ['The Merry-Go-Round', 16.4, [-61, 2.4, -117], [-51.2, 2.8, -110.2], 56],
  ['Scenic Railway', 17.0, [-62, 3.0, -90], [-76, 6.5, -73], 52],
  ['Afternoon Concert', 15.1, [-86, 5.4, -286], [-72.8, 3.6, -306], 52],
  ['From the Balloon', 14.2, [-226, 80, -268], [-96, 0, -196], 48],
  ['Idora Park by Night', 21.2, [-64, 26, -140], [-122, 0, -232], 50],
];
/** A lady at a long table tinted these by hand, dot by dot, and was paid by the hundred. */
const tint = (r, g, b) => { const l = r * .3 + g * .58 + b * .12, k = clamp(l * 1.10 - .02), s = 1.55; return [clamp(lerp(.16, 1.0, k) + (r - l) * s), clamp(lerp(.12, .965, k) + (g - l) * s * .92), clamp(lerp(.13, .88, k) + (b - l) * s * .80)]; };
const mine = () => store.get('cards') || [];
export const picture = (app, i) => {
  const [title, hour, a, b, fov] = VIEWS12[i], y = (p) => [p[0], app.W.terr(p[0], p[2]) + p[1], p[2]], have = mine(), old = have.includes(i); if (!old) store.set('cards', [...have, i]); const n = old ? have.length : have.length + 1;
  return { kind: 'view', title: title + ', Idora Park, Oakland, Cal.', img: print(snapshot(app, { eye: y(a), to: y(b), fov, hour }, 660, 420), tint), note: 'The picture was taken in this model. ' + (n === 12 ? 'That makes all twelve.' : old ? 'You have this one already. ' + n + ' of 12 so far.' : n + ' of 12 so far.') };
};

export const SIGNS = [
  ['Aries', 'March 21 to April 19', 'You will be the first in line for the Scenic Railway and the first to ask when it stops.'],
  ['Taurus', 'April 20 to May 20', 'Patience will bring you a bench in the shade. Hold on to it. Others are looking.'],
  ['Gemini', 'May 21 to June 20', 'You will be in two minds at the candy stand. Listen to both of them.'],
  ['Cancer', 'June 21 to July 22', 'Home calls you at five o’clock. There is another car at six. Let it call.'],
  ['Leo', 'July 23 to August 22', 'A crowd will gather around you on the Social Whirl. Try to land with grace.'],
  ['Virgo', 'August 23 to September 22', 'You alone will hear that the second cornet came in late. Say nothing.'],
  ['Libra', 'September 23 to October 22', 'Popcorn or ice cream? The stars decline to be drawn into this.'],
  ['Scorpio', 'October 23 to November 21', 'Dark eyes will follow you from a cave. Do not feed them. It says so on the sign.'],
  ['Sagittarius', 'November 22 to December 21', 'Your aim is true today. The ducks in the shooting gallery have been told.'],
  ['Capricorn', 'December 22 to January 19', 'You will rise very high. It is a balloon, and there is a rope on it.'],
  ['Aquarius', 'January 20 to February 18', 'Water is coming your way. On the Rapids, take a seat at the back.'],
  ['Pisces', 'February 19 to March 20', 'You will drift from one thing to the next and miss nothing at all.'],
];

export const LETTERS = [
  ['My dear one,', 'I waited under the willows until the lamps were lit. A gentleman was waiting there too, and his girl did not come either. We are to be married in June.', 'No longer yours, Florence'],
  ['Dearest,', 'Since I met you I cannot eat, I cannot sleep, and I cannot pay the rent.', 'With love and some urgency, Herbert'],
  ['Sweetheart,', 'Your eyes are like the lamps on Telegraph Avenue. There are two of them, and I see them from the car. I am better at bookkeeping.', 'Yours, Walter'],
  ['Dear friend,', 'Mother says that you may call on Sunday. Father says that you may also leave on Sunday.', 'Your Ada'],
  ['My own,', 'I rode the merry-go-round eleven times to go past you. You waved every time. I must know: was it me or the horse?', 'Dizzily, Edgar'],
  ['Darling,', 'I have told you everything in verse. The newspaper sent it back. I enclose the editor’s reply.', 'Undaunted, Percy'],
  ['Dear sir,', 'You returned my glove but kept my fan. I take it that you mean to call again.', 'Miss L.'],
  ['Beloved,', 'I would cross the bay for you in any weather, provided that the boat is running.', 'Faithfully, Otto'],
  ['My angel,', 'I have taken up the cornet, so that you will always know where I am. So will your neighbors.', 'Your Clarence'],
  ['Dear heart,', 'You said that you would love me when I learned to skate. I can stand up now. Be ready.', 'Your Fred'],
  ['Dearest,', 'I carved our names into a bench at Idora Park. The watchman has mine. He is asking for yours.', 'In haste, Tom'],
  ['To the lady in the blue hat', 'on the Telegraph Avenue car last Tuesday: that was my foot. I did not mind.', 'A Stranger'],
];

export const FORTUNES = [
  ['Before the year is out, a President will be chosen, and women in this state will have helped to choose him.', 'November 5, 1912: California’s women voted for President for the first time.'],
  ['In three years a city of towers will stand across the bay. In five it will be gone.', '1915: San Francisco’s Panama-Pacific fair. Nearly all of it was pulled down afterwards.'],
  ['You will speak with a man in New York and hear him cough.', 'January 25, 1915: the first telephone line from coast to coast was opened.'],
  ['The people in the moving pictures will open their mouths, and you will hear them.', '1927: “The Jazz Singer”. Within a few years the piano players were out of work.'],
  ['Where you are standing, somebody will hang out the wash.', 'The park closed around the end of 1928. Houses were built in its place.'],
  ['You will cross the bay with dry feet and never see a boat.', 'November 12, 1936: the Bay Bridge was opened.'],
  ['The trains to the pier will run for many years. Then one night they will not.', 'April 20, 1958: the last trains of the Key System.'],
  ['The comet will come back for you. Wait up.', 'Halley’s Comet had passed in 1910. It returned in 1986.'],
  ['A man will walk about on the very thing that everybody is singing about.', 'July 20, 1969: the moon. The songs of 1912 were full of it.'],
  ['Trains will run under Broadway and under the bay.', 'BART: under Oakland from 1972, under the bay from 1974.'],
  ['One day you will carry this whole park in your pocket.', 'Perhaps you are doing it now.'],
  ['You will be let in for nothing where others paid a dime.', 'Admission to Idora Park was ten cents.'],
];
