// What people in the park and on the street say to each other. The conversations are invented, every one of them.
// The news they talk about is not: most of it is in the San Francisco Call of Wednesday, July 17, 1912, the day of the visit.
// The notes give the story. cdnc: https://cdnc.ucr.edu/?a=d&d= and then the number.
//
// A line begins with its speaker: m M two men, w W two women, b B two boys, g G two girls.
// at: the places of the guide where it may be heard, otherwise anywhere. h: from what hour to what hour.
export const TALKS = {
  // ---- in the papers that week ------------------------------------------------------------------
  // The Oaks beat the Seals 2 to 1 in the ninth: SFC19120717.2.93.1
  ninth: { l: [
    'm Did you hear how the Oaks came out yesterday?',
    'M Two to one, over the Seals. In the ninth!',
    'm Go on. They hadn’t scored all day.',
    'M Bases full, and Sharpe sends himself up to bat. The manager! And him hurt.',
    'm And he struck out.',
    'M He tied it up. Then a long fly, and Christian trots in with the winner.',
    'm And I stayed at the office.'] },
  stairs: { l: [
    'w I thought you said the Seals had it won.',
    'm They did. One to nothing, in the ninth. So we left.',
    'w And?',
    'm And the Oaks won it.',
    'w After you’d gone.',
    'm We were on the stairs. We could hear the hollering.',
    'w What did you tell Walter?',
    'm That he should have seen the finish.'] },
  // Dancing teachers at Chicago condemn the turkey trot, the bunny hug and the Texas Tommy: SFC19120717.2.62.19
  trot: { l: [
    'w The dancing teachers met in Chicago and put a stop to the turkey trot.',
    'W How do you stop a turkey trot?',
    'w They voted. No trot, no bunny hug, no Texas Tommy.',
    'W Then what are we to do all evening?',
    'w The waltz. With variations.',
    'W I’ve seen the variations. That’s the turkey trot.'] },
  blame: { l: [
    'm They’re blaming it all on California, you know. The ragtime dancing.',
    'w Who is?',
    'm Some dancing teachers, back in Chicago. It’s in the paper.',
    'w Then we owe it to the state to keep in practice.'] },
  // The house meeting that day at Mrs. Williamson's, 5302 Telegraph Avenue, against the recall of Mayor Mott: SFC19120717.2.64.1
  meeting: { at: ['gate', 'mall', 'telegraph', 'corner55', 'druggist', 'fountain', 'library', 'coal'], h: [9, 18], l: [
    'w Are you coming to Mrs. Williamson’s? It’s only down Telegraph, by Fifty-third.',
    'W What is it, whist?',
    'w Politics. It’s to keep Mayor Mott in.',
    'W I haven’t decided that I want him in.',
    'w There’s sure to be cake.',
    'W Then I’ll come and hear both sides.'] },
  // Mott puts the cost of the election at 25,000 dollars, in the same story. Women had the vote in California since October 1911.
  ballot: { l: [
    'm Twenty-five thousand dollars, this recall’s going to cost us.',
    'w So the mayor says.',
    'm So I figure we’ll vote against it.',
    'w You vote how you like, Albert. I’ll do the same.',
    'm You might tell me how.',
    'w It’s a secret ballot. That’s what I like about it.'] },
  // From early 1912 voters swore only that they were over 21, but the clerk took down their height: the Comstock House history, 2015
  height: { l: [
    'w When you signed up to vote, did they ask your age?',
    'W Only if I was past twenty-one.',
    'w And that’s all?',
    'W And how tall I was. So I told them, with my hat on.',
    'w How tall does that make you?',
    'W Six foot one.'] },
  // Wyoming, Utah, Colorado, Idaho, Washington and California let women vote in 1912. New York followed in 1917.
  newyork: { l: [
    'g When I’m big, can I vote?',
    'w If you stay in California.',
    'g What if I go and live in New York?',
    'w Then you’ll have to wait for New York.'] },
  // The new city hall, well over 300 feet high, was under construction from 1911 to 1914.
  cityhall: { l: [
    'm Over three hundred feet, the new city hall’s going to be.',
    'M What does a mayor want with a skyscraper?',
    'm So he can see who’s coming to recall him.'] },
  // The eight-hour law for women in shops, laundries, hotels and restaurants, 1911: Miller v. Wilson, 236 U.S. 373
  eight: { h: [17, 23], l: [
    'w Two summers ago I’d still have been behind the counter at this hour.',
    'W What time do they let you go?',
    'w Soon as I’ve done my eight hours. It’s the law now, for women.',
    'W And the men?',
    'w They were sweeping up when I left.'] },
  // The strike in the shops of the Harriman railroads, the Southern Pacific among them, began at the end of September 1911.
  strike: { l: [
    'm You fellows still out, down at the railroad shops?',
    'M Since September.',
    'm The company says the strike’s over.',
    'M Then I wish they’d tell the grocer.'] },
  // Titanic, April 15, 1912
  lifeboats: { l: [
    'w Harold counts the boats now, every time we cross to the city.',
    'W The ferries?',
    'w The lifeboats. Ever since the Titanic.',
    'W But it isn’t half an hour across!',
    'w I told him so. Now I count them too.'] },
  // A pole of Douglas fir from Astoria, 246 feet long, a foot more than the Ferry tower: SFC19120717.2.116
  pole: { l: [
    'm They’ve floated a flagpole down from Oregon for the fair. One tree! Two hundred and forty-six feet.',
    'M That’s taller than the Ferry tower.',
    'm By a foot.',
    'M Not after they plant it.'] },
  // Seventy-one acres filled at Harbor View since April 12, for the fair of 1915: the same page
  harbor: { l: [
    'm You know Harbor View, where they’ll hold the fair? In April you could sail over it.',
    'w And now?',
    'm Seventy-one acres. They pump it up off the bottom.',
    'w I’ll let somebody else stand on it first.',
    'm You’ve got till nineteen-fifteen.'] },
  // Jennie Crocker married Malcolm Whitman in San Mateo on July 16: SFC19120717.2.2
  crocker: { l: [
    'w Nine minutes! Jennie Crocker was married in nine minutes.',
    'W With all San Francisco looking on, I suppose.',
    'w Three hundred in the church, and a crowd outside climbing on her automobile.',
    'W Mine took an hour. Fred couldn’t find the ring.',
    'w I expect hers was easier to see.'] },
  // The hen of Memphis: SFC19120717.2.5
  hen: { l: [
    'g Is it true about the hen and the puppies?',
    'w It was in the paper. A hen in Memphis left her eggs to look after four puppies.',
    'g What if they try to lay eggs?',
    'w What if she tries to bark?'] },
  // The fire chief of Spokane and the poodle: SFC19120717.2.8
  poodle: { l: [
    'm There was a house afire up in Spokane, and the fire chief caught a child from the window.',
    'b Gee!',
    'm Only it wasn’t a child. It was a poodle.',
    'b What did the poodle do?',
    'm Bit him.'] },
  // Fined 25 dollars for driving too fast and 10 for driving too slow: SFC19120717.2.7
  slow: { l: [
    'm A chauffeur in Chicago was fined twenty-five dollars for driving too fast.',
    'M Good.',
    'm So he slowed down. Now they’ve fined him ten for driving too slow.',
    'M What’s he going to do?',
    'm Take the streetcar, I guess.'] },
  // A mind reader arrested in San Mateo: SFC19120717.2.85
  seer: { at: ['arcade', 'midway', 'sideshow', 'monkeys', 'tickler'], l: [
    'w There’s a machine in there tells your fortune for a penny.',
    'W After what happened in San Mateo? No, thank you.',
    'w What happened in San Mateo?',
    'W A mind reader. He gave two sisters such a fright they ran out in the street. He’s been arrested.',
    'w You’d think he’d have seen it coming.'] },
  // Five hundred newsboys saw Rainey's African pictures free at the Cort Theatre on July 16: SFC19120717.2.122
  newsies: { l: [
    'b Were you at the Cort yesterday, for the newsies’ show?',
    'B Was I! Lions, right up close. And ostriches.',
    'b Aw, go on.',
    'B Honest! And it never cost a cent.',
    'b And me home with the mumps.'] },
  // Kolehmainen of Finland sought out Jim Thorpe at Stockholm to shake his hand: SFC19120717.2.94.2
  thorpe: { l: [
    'b Is Jim Thorpe the best there is?',
    'm The fellow who won the long races went looking for him, just to shake his hand.',
    'b Could I run like that?',
    'm You ran pretty well when the bear looked at you.'] },
  // Taft was nominated in June, Wilson on July 2 after 46 ballots, and Roosevelt was gathering a new party: SFC19120717.2.20
  teddy: { l: [
    'm Taft, and Wilson, and now Teddy with a party all his own. Who’s your man?',
    'M My wife’s for Teddy.',
    'm I asked about you.',
    'M I’m for peace in the home.'] },
  lodge: { l: [
    'm Forty-six ballots, it took the Democrats to pick Wilson.',
    'M Our lodge took longer than that to pick a place for the picnic.',
    'm Where’d you settle on?',
    'M Here.'] },
  // Over a hundred at Fresno and Red Bluff the day before, and fog in the afternoon by the bay: SFC19120717.2.106.8
  fog: { h: [13, 20], l: [
    'w My sister writes it’s over a hundred in Fresno.',
    'W And here I am with my coat on, in July.',
    'w That’s the fog coming in.',
    'W I’d like to put some up in jars and send it to her.'] },

  // ---- the times ----------------------------------------------------------------------------------
  // The refugee camp of 1906 in this park held as many as 2,500 people.
  tent: { at: ['mall', 'fountain', 'amph', 'band', 'theatre', 'swing', 'play', 'race'], l: [
    'w It was about here. Our tent.',
    'm Nearer the trees, I thought.',
    'w Here. I cooked on three bricks and a stove lid.',
    'm Six years. And now a fellow’s selling ice cream on it.',
    'w I’d have given my good shoes for an ice cream.'] },
  // Cadillac's electric starter was new in the cars of 1912.
  cadillac: { l: [
    'm My brother-in-law’s new Cadillac starts from the seat. No crank!',
    'M What does he do, whistle?',
    'm It’s electric. He presses something with his foot, and off she goes.',
    'M Then what does he do for exercise?',
    'm Changes tires.'] },
  phone: { l: [
    'w I couldn’t tell you over the telephone. Central listens.',
    'W She does not.',
    'w She does. She told me I was wrong about Mabel.'] },
  hens: { l: [
    'w What are you paying for eggs?',
    'W Nothing. We keep hens now.',
    'w In the yard? Don’t the neighbors mind?',
    'W They keep a rooster.'] },
  // Halley's comet, May 1910
  comet: { h: [19.4, 24], l: [
    'w Two years ago you had me up on the roof, looking for that comet.',
    'm You said it was romantic.',
    'w I said it was cold.',
    'm Well, the world didn’t end.',
    'w No. But I was a week in bed.'] },
  // Broncho Billy Anderson had begun making pictures at Niles, down the line from Oakland, that April.
  broncho: { l: [
    'b I saw Broncho Billy. Close as you are!',
    'B In the pictures?',
    'b In Niles! Crossing the street.',
    'B On his horse?',
    'b No. With a sandwich.'] },
  movies: { at: ['pictures', 'midway', 'restaurant', 'amph', 'theatre'], l: [
    'm They say the pictures will put the theatres out of business.',
    'w Who’d pay to look at people who can’t talk?',
    'm Everybody, it seems like.'] },
  genoa: { l: [
    'm My father says he’s going back to Genoa.',
    'M For good?',
    'm For a visit. He wants them all to see his hat.'] },
  lights: { h: [19.6, 24], l: [
    'w Look at it, all lit up!',
    'm Think what the bill must be.',
    'w Walter. For once in your life.',
    'm It’s very pretty. It must be hundreds.'] },
  bedtime: { h: [19.5, 24], l: [
    'b I’m not tired.',
    'w You fell asleep on the Scenic Railway.',
    'b I was resting my eyes.'] },
  lastcar: { h: [20.5, 24], l: [
    'w What time’s the last car?',
    'm Oh, there’s always another one.',
    'w That’s what you said in Alameda.'] },
  dime: { l: [
    'b How much have you got?',
    'B A dime. How much have you got?',
    'b Nothing.',
    'B Then we’ve got a nickel each.'] },

  // ---- around the park ------------------------------------------------------------------------------
  // The Realty Syndicate owned the park and the streetcars.
  syndicate: { at: ['gate', 'shattuckgate', 'mall', 'shattuck', 'telegraph'], l: [
    'm A nickel for the streetcar and a dime at the gate.',
    'w That isn’t so much.',
    'm It’s the same company, Nell! They get you coming and they get you going.',
    'w Then they ought to thank us at both ends.'] },
  fence: { at: ['gate', 'mall', 'fig8', 'scenic', 'mgr', 'swing', 'rapids', 'play', 'race'], l: [
    'b Did you pay?',
    'B There’s a board loose, on the Fifty-eighth Street side.',
    'b Does your mother know?',
    'B She held it for me.'] },
  lanterns: { at: ['mall', 'gate', 'theatre'], l: [
    'g Who lights all the lanterns?',
    'w A man throws a switch.',
    'g One man?',
    'w Just one.',
    'g I want to be him.'] },
  // "Mary's Lamb", Hartman's play that week: Leander Lamb is afraid of his wife Mary.
  lamb: { at: ['amph', 'theatre', 'mall', 'band', 'gate', 'marzella'], h: [11, 21], l: [
    'w What’s it about, this “Mary’s Lamb”?',
    'm A man named Lamb, who’s scared of his wife.',
    'w And what’s her name?',
    'm Mary.',
    'w And does he do as he’s told?',
    'm I expect that’s the comedy.'] },
  // Three thousand seats, free with the ten-cent admission, and a new piece every week since June
  free: { at: ['amph', 'theatre', 'mall', 'band', 'gate', 'marzella'], l: [
    'w A whole musical comedy, and nothing more to pay?',
    'W Not a cent. It goes with the gate.',
    'w And a new one every week!',
    'W I’ve seen three. That’s thirty cents, and I cried at two of them.'] },
  // Irving Berlin, 1911
  ragtime: { at: ['band', 'amph', 'marzella', 'restaurant'], l: [
    'w I wish they’d play “Alexander’s Ragtime Band.”',
    'm That isn’t band music.',
    'w It says “band” right in it.'] },
  dinner: { at: ['restaurant', 'amph', 'pictures', 'band'], l: [
    'w Seventy-five cents for a dinner!',
    'm That’s seven times what it cost to get in.',
    'w I packed sandwiches.',
    'm I knew there was a reason I married you.'] },
  brakeman: { at: ['scenic', 'mgr'], l: [
    'w Is it safe?',
    'm There’s a brakeman rides on every train.',
    'w What for?',
    'm To slow it down.',
    'w And if he doesn’t?',
    'm Then we get our money’s worth.'] },
  hatpins: { at: ['scenic', 'fig8', 'swing', 'whirl', 'rapids'], l: [
    'w Hold my hat, will you, Frank?',
    'm What’s wrong with the pins?',
    'w Not a thing. It’s the man in front I’m thinking of.'] },
  hands: { at: ['fig8', 'scenic', 'bears'], l: [
    'b I put my hands up last time. The whole way.',
    'B You had your eyes shut!',
    'b That’s harder.'] },
  steady: { at: ['race', 'sideshow', 'flying'], l: [
    'm Better let me drive. It wants a steady hand.',
    'w It was your steady hand that put us in the fence.',
    'm That was the other fellow.',
    'w There wasn’t any other fellow.'] },
  // "Adults 10 cts., children 5 cts.", on the photograph of 1912
  drive: { at: ['race', 'sideshow', 'slide', 'flying'], l: [
    'b Can I drive it? All by myself?',
    'w How much is it?',
    'b A nickel for me and a dime for you.',
    'w I’ve never driven anything in my life!',
    'b It only goes round and round, Mama. You can’t get lost.'] },
  // Fireworks from the mountain on Saturday nights
  volcano: { at: ['slide', 'sideshow', 'race', 'play'], l: [
    'b When does the mountain blow up?',
    'm Saturday night.',
    'b What’s today?',
    'm Wednesday.',
    'b Can we wait?'] },
  canvas: { at: ['slide', 'sideshow', 'race'], l: [
    'm That’s all canvas and laths, you know. The whole mountain.',
    'M Don’t tell my boy.',
    'm Where is he?',
    'M At the top. He’s claiming it for Oakland.'] },
  // Hobble skirts
  skirt: { at: ['whirl', 'midway', 'sideshow'], l: [
    'w I can’t sit on that floor in this skirt.',
    'W You can’t get up a streetcar step in that skirt.',
    'w It’s what they’re wearing.',
    'W It’s what they’re tripping over.'] },
  cone: { at: ['whirl', 'mall', 'midway', 'fig8', 'bears', 'monkeys', 'mgr', 'fountain'], l: [
    'g Can I have another ice cream?',
    'w What became of the last one?',
    'g I took it on the Whirl.',
    'w And where is it now?',
    'g On a lady.'] },
  wet: { at: ['rapids', 'tickler', 'monkeys'], l: [
    'w Will we get wet?',
    'm The man says not.',
    'w Look at the man.'] },
  tub: { at: ['tickler', 'rapids', 'arcade'], l: [
    'm They put you in a tub with strangers and roll you down a hill.',
    'w Whatever for?',
    'm So you’ll get acquainted.',
    'w I could get acquainted sitting still.'] },
  outside: { at: ['mgr', 'swing', 'fountain'], l: [
    'g I want one on the outside. They go faster.',
    'w They all go round together, dear.',
    'g The outside ones have farther to go.',
    'w Who told you that?',
    'g The horse.'] },
  sister: { at: ['mgr', 'swing', 'fountain', 'scenic'], l: [
    'w Where’s your sister?',
    'b On the merry-go-round.',
    'w Still?',
    'b She says she’s not getting off till it plays something else.'] },
  edward: { at: ['swing', 'flying', 'mgr'], l: [
    'w Which one’s Edward in?',
    'W The one that’s screaming.',
    'w Edward doesn’t scream.',
    'W Then he’s singing.'] },
  cable: { at: ['balloon', 'flying', 'schooner', 'shattuckgate'], l: [
    'm Three hundred feet up! You can see clear to the Golden Gate.',
    'w And what keeps it from going on to China?',
    'm That cable.',
    'w Just the one?'] },
  // Baldwin's airship flew from the park on August 3, 1904; the flying meet at Emeryville was in February 1912.
  airship: { at: ['balloon', 'race', 'schooner', 'flying', 'mall', 'shattuckgate'], l: [
    'm I was here when Baldwin’s airship went up. Eight years ago next month.',
    'M That must have been something.',
    'm Nobody said a word. We just stood there with our mouths open.',
    'M I took my boy to see the flying at Emeryville. He asked when we were going home.'] },
  schooner: { at: ['schooner', 'shattuckgate', 'play'], l: [
    'g Did Grandma really come out in a wagon like that?',
    'm All the way from Missouri. Five months.',
    'g Was it fun?',
    'm She had to leave her piano in Nevada.',
    'g Can we go and get it?'] },
  // The bear on the state flag, 1911
  bear: { at: ['bears', 'monkeys', 'fig8'], l: [
    'g Is that the bear on the flag?',
    'm His cousin, maybe.',
    'g Where are all the others?',
    'm There aren’t any others. Hardly a one left.',
    'g Does he know?'] },
  otto: { at: ['monkeys', 'rapids', 'bears'], l: [
    'b That one looks like Uncle Otto.',
    'w Hush. He’ll hear you.',
    'b Uncle Otto?',
    'w The monkey.'] },
  // The banner promises that Prince Randion shaves himself and threads a needle.
  shave: { at: ['sideshow', 'whirl', 'midway'], l: [
    'm No arms and no legs, and he shaves himself, it says.',
    'M So do you, and nobody pays a dime to watch.',
    'm He threads a needle, too.',
    'M There he’s got you beat.'] },
  china: { at: ['midway', 'sideshow', 'whirl'], l: [
    'w That’s forty cents you’ve spent to win a china dog.',
    'm I haven’t won it yet.',
    'w I’ll sell you mine for a quarter.'] },
  portrait: { at: ['midway', 'sideshow', 'pictures', 'whirl'], l: [
    'w Let’s have our picture taken. Mother’s never seen you.',
    'm What have you told her?',
    'w That you’re tall.',
    'm Then let’s have one sitting down.'] },
  crazy: { at: ['midway', 'pictures', 'whirl'], l: [
    'w What do you suppose they’ve got in the Crazy House?',
    'm Crooked floors, and a stair that shakes.',
    'w I can have that at home for nothing.'] },
  boxing: { at: ['arcade', 'tickler', 'monkeys'], l: [
    'b What’s in that one?',
    'B A boxing match. Round six.',
    'b Who wins?',
    'B I don’t know. My penny ran out.'] },
  skate: { at: ['rink', 'mall', 'fountain', 'play', 'theatre'], l: [
    'w You told me you could skate.',
    'm I can skate. What I can’t do is stop.',
    'w Then what do you do?',
    'm I look around for somebody I know.'] },
  pavilion: { at: ['fountain', 'mgr', 'rink'], l: [
    'm I said I’d meet you at the pavilion.',
    'w I’ve been standing at it for an hour.',
    'm So have I! On the other side.'] },

  // ---- in the streets -------------------------------------------------------------------------------
  // Bungalows and flats were going up along the car lines.
  houses: { at: ['shattuckgate', 'shattuck', 'house', 'mccandlish', 'radke', 'farm', 'key'], l: [
    'm They’re putting up houses all along Shattuck. We could look at one.',
    'w With the streetcar at the front door?',
    'm And the park across the street!',
    'w I’d never see you.',
    'm You’d only have to call out the window.'] },
  // Minnie Jackson designed and built the church at 24, and it was dedicated in January 1908.
  church: { at: ['church'], r: 45, l: [
    'w A girl of twenty-four built that church, you know. Minnie Jackson.',
    'W Built it?',
    'w Drew the plans, and bossed the carpenters.',
    'W I’d have paid a dime to hear that.'] },
  school: { at: ['school', 'mccandlish'], r: 60, l: [
    'b What are you doing here? It’s vacation.',
    'B Looking at the school.',
    'b What for?',
    'B To make sure it’s shut.'] },
  // Rose Poirier divided the farm into lots in 1905 and died in May 1912.
  farm: { at: ['farm', 'oldfarm', 'mccandlish'], r: 45, l: [
    'm This was all one farm, you know. A hundred and sixty acres.',
    'M What became of it?',
    'm You’re standing in it. She sold it off for lots.',
    'M Who did?',
    'm Old Mrs. Poirier. We lost her in May.'] },
  horses: { at: ['temporary', 'firehouse', 'grove', 'radke', 'shattuck', 'telegraph'], r: 45, l: [
    'b Did you see them hitch up? The horses run out by themselves when the bell goes!',
    'B Who taught them that?',
    'b Nobody. They just don’t want to miss it.'] },
  coal: { at: ['coal', 'corner55', 'library'], r: 45, l: [
    'm You’re laying in coal? In July?',
    'M My wife says it’s cheaper in July.',
    'm Is it?',
    'M I don’t know. But it’s cheaper than arguing.'] },
  books: { at: ['library', 'coal', 'firehouse'], r: 45, l: [
    'g How many books can I take?',
    'w How many can you carry?',
    'g Is that the rule?',
    'w It’s my rule.'] },
  soupbone: { at: ['corner55', 'grove', 'mccandlish', 'telegraph', 'druggist', 'library'], r: 45, l: [
    'w I only came out for a soup bone.',
    'W And you’ve been gone an hour.',
    'w Well, who was it stopped me?',
    'W I suppose you don’t want to hear about Mabel, then.'] },
  shoes: { at: ['radke', 'grove', 'shattuck', 'key'], r: 45, l: [
    'w You might look at a new pair, while we’re here.',
    'm What’s wrong with these?',
    'w I can hear them coming from the kitchen.'] },
  soda: { at: ['druggist', 'grove', 'gate', 'telegraph'], r: 40, l: [
    'm I only went in for headache powders.',
    'w And?',
    'm And he mixed me a chocolate soda.',
    'w Did it help?',
    'm I’d need another one to be sure.'] },
  // ---- in the cars ----------------------------------------------------------------------------------
  bellcord: { at: ['car'], l: [
    'b Dare you to pull the bell cord.',
    'B The conductor’s looking.',
    'b He’s always looking.',
    'B That’s because of you.'] },
  hills: { at: ['car'], l: [
    'w I like the right-hand side. You get the hills.',
    'm I like the left. You get the breeze.',
    'w Then how is it we’re sitting here?',
    'm You got on first.'] },
  late: { at: ['car'], l: [
    'w Is this the one that goes past the park?',
    'W It goes past everything. That’s why I’m late.'] },
};

/**
 * The company on the Social Whirl. Its members keep their voices, so a line begins with a letter that stands for one of them:
 * J a sailor on leave, W Walter and G Grace, who are courting, P a father and D his small daughter Dolly, M Mae and F Flo from the
 * telephone exchange, E Eddie and S Sam, R Ruth and L Ellen, N their mother on the bench, B the attendant. whirl.js has the rounds.
 */
export const WHIRL = {
  // ---- before it starts
  gale: ['J There’s nothing to it, miss. I’ve stood watch in a gale.', 'M And did you stay on?', 'J I’m here, aren’t I?', 'F Make the most of it, sailor.'],
  middle: ['G Is this a good place?', 'W The best. It hardly moves in the middle.', 'G You said that about the rowboat.'],
  gum: ['E You have to lick your hands. Then they stick.', 'S I put gum on my shoes.', 'E That’s cheating!', 'S That’s science.'],
  skirts: ['M My good skirt, on a public floor!', 'F We’re polishing it for them. That’s why it’s so slippery.', 'M Then they ought to be paying us.'],
  hand: ['D What do I do, Papa?', 'P Hold on to my hand, and sit still.', 'D And what do you do?', 'P I hold on to my hat.'],
  chain: ['R You hold on to me, and I’ll hold on to you.', 'L That’s how we both went off last time.', 'R Then hold on to that boy.', 'L I’d sooner go off.'],
  // ---- against the padding, while it still turns
  rail: ['M What became of the gale?', 'J The ship had a rail.'],
  moved: ['G It hardly moves, you said.', 'W It didn’t move. We did.'],
  science: ['E How’s the science?', 'S It wants more gum.'],
  hat: ['M How’s my hat?', 'F It’s on.', 'M Is it straight?', 'F It’s my hat.'],
  red: ['D Papa, your face is all red.', 'P That’s the exercise.', 'D You only sat there.'],
  wave: ['L You let go!', 'R I had to wave to Mama.', 'L What did Mama do?', 'R She shut her eyes.'],
  // ---- when it has stopped
  still: ['G Is it still turning?', 'W No. It’s stopped.', 'G Then it’s me.'],
  trees: ['D Can we go again, Papa?', 'P Ask me when the trees stop.', 'D They have stopped.', 'P Not mine.'],
  button: ['E Have you got another nickel?', 'S I’ve got a nickel and a button.', 'E Let’s see the button.'],
  flour: ['W Did you see me? I never moved an inch.', 'G Neither does a sack of flour, Walter.'],
  legs: ['F Can you stand up?', 'M I could if the floor would.'],
  first: ['J I’ll go again if you will, miss.', 'M Oh, you’ll go. You’ll go first.'],
  // ---- to a visitor who sits down between the sailor and Mae
  me1: ['J First time? Sit close, and don’t grab hold of me. You’d only come along.'],
  me2: ['M Sit here, won’t you? Before that sailor does.'],
  me3: ['J You again? They’ll be charging you rent.'],
  sea: ['J Well, now you’ve been to sea.'],
  trunk: ['M You went off like a feather. I went off like a trunk.'],
};
/** In the Penny Arcade. These belong to the people at the machines (pennies.js); nobody else says them. */
export const PENNY = {
  punch: { l: [
    'm Watch the needle.',
    'w I’m watching it. Is it going to move?',
    'm The spring’s worn out. Anybody can see that.',
    'w Stand back.',
    'm I loosened it for you.'] },
  fortune: { l: [
    'w What does it say?',
    'W “You will cross water and meet a tall stranger.”',
    'w You crossed on the ferry this morning.',
    'W And the man who took my ticket was very tall.',
    'w He took mine too. I want my penny back.'] },
};
/** What they shout while it turns. All in one recording. */
export const CRIES = {
  set: 'B All set? Here she goes!', fast: 'B You want it faster? Here’s faster!', easy: 'B Easy getting up, folks! The floor has stopped. It’s you that’s turning!',
  lady: 'B Give the lady a hand, folks! She stayed on!', man: 'B Give the gentleman a hand, folks! He stayed on!', girl: 'B Give the little girl a hand, folks! She stayed on!', none: 'B Everybody off! The floor wins, folks!',
  going: 'D It’s going! Papa, it’s going!', here: 'E Here we go!', my: 'M Oh! Oh, my!', steady: 'J Steady as she goes!', tight: 'N Ruth! Ellen! Hold on tight!',
  faster: 'E Faster, mister! Faster!', dare: 'G Don’t you dare let go of me!', got: 'W I’ve got you! I’ve got you!', brake: 'P Where do they keep the brake?', who: 'F Who’s pushing?', hands: 'S Look! No hands!', slip: 'L I’m slipping! Ruth, I’m slipping!', whoa: 'P Whoa! Whoa, there!',
  over: 'J Man overboard!', there: 'R There I go!', wait: 'L Wait for me!', solong: 'E So long, Sam!', come: 'S Hey! Come back here!', catch: 'M Catch me, Flo!', again: 'F Oh, not again!', hat: 'W My hat! My hat!', walter: 'G Walter! Walter!', below: 'P Look out below!', fly: 'D Papa! I’m flying!',
  seat: 'J Is this seat taken?', pardon: 'W I beg your pardon, ma’am.', foot: 'F That’s my foot!', look: 'N I can’t look!', well: 'N Are you all right, girls?', right: 'R We’re all right, Mama!', more: 'S Let’s do that again!',
  hang: 'E Hang on! Hang on!', letgo: 'S Let go, mister! Let go!', her: 'F Look at her! She’s still on!', him: 'F Look at him! He’s still on!', papa: 'D Don’t let go, Papa!', grace: 'W That’s the way, Grace!',
  mine: 'G Look at me, Walter! I’m still on!', won: 'D I won! Papa, I won!', weight: 'P It’s all in the weight, folks!', told: 'W What did I tell you? The middle!',
};

/** What the attendants, the talker and the sellers call out, by their post. */
export const CALLS = {
  talker: ['Step up, step up! Prince Randion, ladies and gentlemen! He shaves, he cuts hair, he threads a needle, and he’ll play you a tune!', 'Serpentina! See Serpentina! She’s here, she’s alive, and she’s on the inside!', 'One thin dime, folks, the tenth part of a dollar!'],
  fig8: ['Keep your seats till she stops, and hold on to your hats!', 'Room for two more! Who’s next for the Figure Eight?'],
  scenic: ['All aboard for the mountains! Ladies, mind your hatpins!', 'Watch your step, please, and sit well back!'],
  race: ['Adults ten cents, children five! Drive it yourself, folks!', 'Four cars on the line and no speed limit! Who’s for the next race?'],
  rapids: ['Step lively, please, and keep your hands inside the boat!', 'Next boat! Plenty of room in the front seat!'],
  mgr: ['Hold on to the little ones! Round she goes!', 'Pick your horse, folks, pick your horse!'],
  whirl: ['Sit close to the middle, folks! Last one on is the winner!'],
  slide: ['Take a mat, sit down, and don’t try to steer!', 'Up the inside and down the outside! Mind your skirts, ladies!'],
  tickler: ['Who’s next for the tub? Step right in and get acquainted!'],
  schooner: ['All aboard for the Golden West! No crossing the plains without a ticket!'],
  balloon: ['Three hundred feet up, and home in time for supper!'],
  swing: ['Two more in this boat! Two more!'],
  flying: ['Hats in your laps, gentlemen! Up she goes!'],
  boxball: ['Three balls for a nickel! Knock ’em all down!'],
  photos: ['Your picture while you wait! Take one home to Mother!'],
  lunch: ['Red hots! Red hots! Get ’em while they’re hot!', 'Hot coffee and sandwiches! Step right in!'],
  shooting: ['Ring the bell and pick your prize! Who’s a marksman?'],
  soda: ['Ice-cold lemonade! Root beer! Sarsaparilla!'],
  cones: ['Ice cream! Ice cream cones, a nickel!'],
  popcorn: ['Popcorn! Fresh hot popcorn!'],
  candy: ['Taffy! Salt-water taffy! Peanut brittle!'],
  tickets: ['Tickets for the Social Whirl! Have your money ready, please!'],
  pictures: ['Moving pictures! Continuous show, one nickel! Come in any time!'],
  change: ['Change! Get your pennies here!'],
  keepsakes: ['Picture cards! Send one to the folks back home!'],
  cats: ['Three balls, five cents! And every cat that falls wins you a prize!'],
};

/** What the conductor calls a little before each stop. */
export const STREETS = {
  'Alcatraz Avenue': 'Alcatraz Avenue!',
  '63rd Street': 'Sixty-third Street!',
  '62nd Street': 'Sixty-second Street!',
  '61st Street': 'Sixty-first Street!',
  '60th Street': 'Sixtieth Street!',
  '59th Street': 'Fifty-ninth Street!',
  '58th Street': 'Fifty-eighth Street!',
  '57th Street': 'Fifty-seventh Street!',
  'Idora Park': 'Idora Park! All out for Idora Park!',
  '56th Street': 'Fifty-sixth Street!',
  '55th Street, Key Route crossing': 'Fifty-fifth Street! Change here for the Key Route and the city!',
  '54th Street': 'Fifty-fourth Street!',
  '53rd Street': 'Fifty-third Street!',
  '52nd Street': 'Fifty-second Street!',
  '51st Street': 'Fifty-first Street!',
  '49th Street': 'Forty-ninth Street!',
  '47th Street': 'Forty-seventh Street!',
  'Claremont Avenue': 'Claremont Avenue!',
};
