// What people in the park and on the street say to each other. The conversations are invented, every one of them.
// The news they talk about is not: most of it is in the San Francisco Call of Wednesday, July 17, 1912, the day of the visit.
// The notes give the story. cdnc: https://cdnc.ucr.edu/?a=d&d= and then the number.
//
// They are overheard once, in passing, by somebody who has never heard of any of it. So the first line says what it is about,
// every line answers the one before, a name comes with who it is, and the end needs no explaining. What they point at has to be in sight.
//
// A line begins with its speaker: m M two men, w W two women, b B two boys, g G two girls.
// at: near these places of the guide, or near a point [x, z]; r: how near, in metres (16 if nothing is said).
// in: p in the park, s on the streets, c in a streetcar. With at as well: there, or anywhere in these. With neither: everywhere.
// h: from what hour to what hour. k: only for people who w walk, t go along the street, s sit, n stand.
export const TALKS = {
  // ---- in the papers that week ------------------------------------------------------------------
  // The Oaks beat the Seals 2 to 1 in the ninth: SFC19120717.2.93.1
  ninth: { l: [
    'm Did you go to the ball game yesterday?',
    'M I did. Oakland beat San Francisco, two to one!',
    'm I heard that we were losing.',
    'M We were, right up to the last inning. Then we scored twice and won it.',
    'm And I was stuck at the office all afternoon.',
    'M Next time, tell them you have a toothache.'] },
  stairs: { l: [
    'w Did you enjoy the ball game yesterday?',
    'm Well, we left early. Oakland was losing, and we wanted to beat the crowd to the streetcar.',
    'w But Oakland won! It’s in the paper.',
    'm They won it after we left. We could hear the cheering from down the street.',
    'w Oh, you poor thing.',
    'm Don’t tell my brother. He thinks I saw the whole game.'] },
  // Dancing teachers at Chicago condemn the turkey trot, the bunny hug and the Texas Tommy: SFC19120717.2.62.19
  trot: { l: [
    'w Have you heard? The dancing teachers want to put a stop to the turkey trot.',
    'W How can they put a stop to a dance?',
    'w They had a meeting in Chicago. No turkey trot, and no bunny hug. They say it isn’t decent.',
    'W What are we supposed to dance, then?',
    'w The waltz.',
    'W When my grandmother was young, they said the waltz wasn’t decent!'] },
  blame: { l: [
    'm It says in the paper that all these new ragtime dances started right here in California.',
    'w Is that a compliment?',
    'm No, it’s a complaint. Some dancing teachers back in Chicago want them stopped.',
    'w Well, I like them. When are you going to take me dancing?',
    'm On Saturday. I’ve been practicing at home, with a chair.',
    'w With a chair? Then I’d better wear my strong shoes.'] },
  // The house meeting that day at Mrs. Williamson's, 5302 Telegraph Avenue, against the recall of Mayor Mott: SFC19120717.2.64.1
  meeting: { at: ['gate', 'mall', 'telegraph', 'corner55', 'druggist', 'fountain', 'library', 'coal'], r: 30, h: [9, 18], l: [
    'w Are you coming to the meeting at Mrs. Williamson’s house? It’s just down Telegraph Avenue.',
    'W What’s the meeting about?',
    'w Some people want to vote Mayor Mott out of office. We want to keep him.',
    'W I haven’t made up my mind about the mayor.',
    'w Then come and listen. And there’ll be cake.',
    'W Why didn’t you say so in the first place?'] },
  // Mott puts the cost of the election at 25,000 dollars, in the same story. Women had the vote in California since October 1911.
  ballot: { l: [
    'm This special election about the mayor is going to cost the city twenty-five thousand dollars.',
    'w That’s what the mayor says, anyway.',
    'm So I think that we should both vote to keep him.',
    'w I’ll decide that for myself. Women can vote now, you know.',
    'm Will you tell me how you voted?',
    'w No, dear. That’s why it’s called a secret ballot.'] },
  // From early 1912 voters swore only that they were over 21, but the clerk took down their height: the Comstock House history, 2015
  height: { l: [
    'w I signed up to vote last week, for the first time in my life.',
    'W Good for you! Did they ask how old you are?',
    'w Only if I was over twenty-one. But they wrote down how tall I am.',
    'W How tall are you?',
    'w Five foot two. But I kept my hat on, so now it says five foot ten.',
    'W Then you’d better wear that hat when you go to vote.'] },
  // Wyoming, Utah, Colorado, Idaho, Washington and California let women vote in 1912. New York followed in 1917.
  newyork: { l: [
    'g Will I be allowed to vote when I grow up?',
    'w Yes, you will. Women in California got the vote last October.',
    'g Does Aunt Clara vote, too?',
    'w No, dear. Aunt Clara lives in New York. They don’t let women vote there yet.',
    'g Then why doesn’t she move here?',
    'w That’s just what I asked her in my last letter.'] },
  // The new city hall, well over 300 feet high, was under construction from 1911 to 1914; the jail is on the twelfth floor: https://en.wikipedia.org/wiki/Oakland_City_Hall
  cityhall: { l: [
    'm Oakland’s new city hall is going to be more than three hundred feet high!',
    'M What do they want to put in a building that tall?',
    'm Offices, mostly. And the city jail, up near the top.',
    'M The jail? Then the crooks will have the best view in town!',
    'm Don’t tell them that. They’ll all want to be arrested.'] },
  // The eight-hour law for women in shops, laundries, hotels and restaurants, 1911: Miller v. Wilson, 236 U.S. 373
  eight: { h: [17, 23], l: [
    'w Two years ago I’d still have been working in the store at this time of day.',
    'W When do they let you go home now?',
    'w After eight hours. That’s the new law for women: eight hours a day, and no more.',
    'W What about the men?',
    'w The law doesn’t cover the men. They were still working when I left.',
    'W Well! For once it pays to be a woman.'] },
  // The strike in the shops of the Harriman railroads, the Southern Pacific among them, began at the end of September 1911.
  strike: { l: [
    'm Are you still on strike, over at the railroad shops?',
    'M Since last September. It’s almost ten months now.',
    'm The railroad says that the strike is over.',
    'M They can say what they like. I haven’t gone back.',
    'm How do you pay the grocer?',
    'M My wife takes in sewing, and I paint houses.',
    'm Is that so? My house needs painting. Come and see me tomorrow.'] },
  // Titanic, April 15, 1912
  lifeboats: { l: [
    'w My husband counts the lifeboats now, every time we take the ferry to San Francisco.',
    'W Is that because of the Titanic?',
    'w Yes. He hasn’t trusted a boat since April.',
    'W But it’s only half an hour across the bay!',
    'w That’s what I told him. And now I’ve started counting them, too.'] },
  // A pole of Douglas fir from Astoria, 246 feet long, a foot more than the Ferry tower: SFC19120717.2.116
  pole: { l: [
    'm Did you read about the giant flagpole for the world’s fair in San Francisco?',
    'M No. How big is it?',
    'm Two hundred and forty-six feet, and all of it from one single tree.',
    'M That’s as tall as the tower on the Ferry Building!',
    'm It’s one foot taller. They floated it down here from Oregon.',
    'M I’d like to see the flag that goes on top.'] },
  // Seventy-one acres filled at Harbor View since April 12, for the fair of 1915: the same page
  harbor: { l: [
    'm San Francisco is making new land for the world’s fair, right out in the bay.',
    'w How can anybody make land?',
    'm They pump up sand from the bottom. It’s seventy acres so far.',
    'w And then they want to put buildings on it?',
    'm Whole palaces! The fair opens in three years.',
    'w Well, you walk on it first. Then I’ll come.'] },
  // Jennie Crocker married Malcolm Whitman in San Mateo on July 16: SFC19120717.2.2
  crocker: { l: [
    'w Did you read about the big wedding in San Mateo yesterday? Jennie Crocker, the heiress?',
    'W Yes! Three hundred guests, and a crowd outside that climbed on her automobile to see her.',
    'w And do you know how long the wedding took? Nine minutes!',
    'W Nine minutes? Mine took an hour.',
    'w Why did yours take so long?',
    'W My husband had lost the ring.'] },
  // The hen of Memphis: SFC19120717.2.5
  hen: { l: [
    'g Mama, is it true that there’s a hen who takes care of puppies?',
    'w Yes, it was in the paper. She left her eggs to look after four little puppies.',
    'g Doesn’t she know that they’re dogs?',
    'w I don’t think she minds.',
    'g But what will she do when they start to bark?',
    'w She’ll think that they’re very clever chickens.'] },
  // The fire chief of Spokane and the poodle: SFC19120717.2.8
  poodle: { l: [
    'm There was a house on fire up in Spokane, and the fire chief saw somebody small at the window.',
    'b Was it a little boy?',
    'm That’s what he thought. So he held out his arms and caught him.',
    'b And who was it?',
    'm It was a poodle!',
    'b Was the poodle glad?',
    'm No. It bit him.'] },
  // Fined 25 dollars for driving too fast and 10 for driving too slow: SFC19120717.2.7
  slow: { l: [
    'm A man in Chicago was fined twenty-five dollars for driving his automobile too fast.',
    'M It serves him right.',
    'm So then he drove slowly. And they fined him ten dollars for driving too slow!',
    'M What’s he going to do now?',
    'm Sell the automobile, I expect, and take the streetcar like everybody else.'] },
  // Five hundred newsboys saw Rainey's African pictures free at the Cort Theatre on July 16: SFC19120717.2.122
  newsies: { l: [
    'b Where were you yesterday? We needed you for baseball.',
    'B I was at the picture show in San Francisco. They let all the newsboys in for free!',
    'b What was it about?',
    'B Wild animals in Africa. There were lions, and they came right up close!',
    'b Weren’t you scared?',
    'B Not me. But the boy next to me hid under his seat.'] },
  // Kolehmainen of Finland sought out Jim Thorpe at Stockholm to shake his hand: SFC19120717.2.94.2
  thorpe: { l: [
    'b Who’s the best athlete in the whole world?',
    'm Jim Thorpe. He just won two gold medals at the Olympic Games in Sweden.',
    'b Can he run faster than you?',
    'm He could carry a piano on his back and still beat me.',
    'b Can he run faster than a horse?',
    'm I don’t know. But I’d feel sorry for the horse.'] },
  // Taft was nominated in June, Wilson on July 2 after 46 ballots, and Roosevelt was gathering a new party: SFC19120717.2.20
  teddy: { l: [
    'm Who are you going to vote for in November? Taft, Wilson, or Teddy Roosevelt?',
    'M I haven’t made up my mind. But my wife is for Roosevelt.',
    'm What does that have to do with you?',
    'M She can vote now, too. And she talks about him at breakfast, dinner and supper.',
    'm Then you’d better vote for Roosevelt.',
    'M That’s what she said this morning.'] },
  lodge: { l: [
    'm The Democrats had to vote forty-six times before they could agree on Woodrow Wilson!',
    'M How long did that take them?',
    'm The whole convention took a week.',
    'M That’s nothing. My lodge has been arguing since March about where to have our picnic.',
    'm And where are you going to have it?',
    'M We couldn’t agree. We’re having two picnics.'] },
  // Over a hundred at Fresno and Red Bluff the day before, and fog in the afternoon by the bay: SFC19120717.2.106.8
  fog: { h: [16.5, 21], l: [
    'w It’s the middle of July, and I’m glad that I brought my coat!',
    'W That’s the fog. It comes in from the ocean every evening.',
    'w My sister lives in Fresno. She writes that it’s over a hundred degrees there.',
    'W A hundred degrees! She should come and stay with you.',
    'w She’s coming on Friday, with all five children.',
    'W Oh, my. Then you’d better go home and rest.'] },

  // ---- the times ----------------------------------------------------------------------------------
  // The refugee camp of 1906 in this park held as many as 2,500 people.
  tent: { at: ['mall', 'fountain', 'amph', 'band', 'theatre', 'swing', 'mgr', 'stand', 'play'], r: 24, l: [
    'w After the earthquake, our tent stood right about here.',
    'm That was six years ago. There were tents all over this park.',
    'w I cooked our supper on three bricks and the lid of a stove.',
    'm And now there’s a merry-go-round, and ice cream.',
    'w I used to lie awake at night and dream about ice cream.',
    'm Then I’m going to buy you one right now.'] },
  // Cadillac's electric starter was new in the cars of 1912. A pedal set it going.
  cadillac: { l: [
    'm My brother-in-law’s new Cadillac starts all by itself. You don’t have to crank it!',
    'M Then how does he get it going?',
    'm He steps on a pedal, and an electric motor does the work.',
    'M I’d like that. I almost broke my arm with a crank last winter.',
    'm There’s only one trouble. My sister can start it now, too.',
    'M Why is that a trouble?',
    'm She takes the Cadillac, and he takes the streetcar.'] },
  phone: { l: [
    'w I didn’t want to tell you this over the telephone. The operator always listens in.',
    'W Oh, she does not!',
    'w She does! Last week I told my mother that I’d lost my recipe for plum cake.',
    'W What does that prove?',
    'w The operator gave me hers.'] },
  hens: { l: [
    'w What do you pay for eggs these days?',
    'W Nothing at all. We keep chickens in the backyard.',
    'w Don’t the neighbors complain about the noise?',
    'W They can’t complain. They have a rooster!'] },
  // Halley's comet, May 1910
  comet: { h: [19.8, 24], in: 'ps', l: [
    'w Do you remember when we sat on the roof to look for Halley’s Comet?',
    'm That was two years ago. People said that the world was going to end!',
    'w And all that happened was that I caught a cold.',
    'm I gave you my coat!',
    'w Yes, you did. After I sneezed.'] },
  // Broncho Billy Anderson had begun making pictures at Niles, down the line from Oakland, that April.
  broncho: { l: [
    'b You’ll never guess who I saw in Niles on Sunday. Broncho Billy!',
    'B The cowboy from the moving pictures?',
    'b The real one! That’s where they make his pictures now. He was as close as you are.',
    'B Did he have his horse with him?',
    'b No. He had a sandwich.',
    'B I guess that cowboys have to eat, too.'] },
  movies: { h: [9, 17.5], l: [
    'm They say that moving pictures are going to put the real theatres out of business.',
    'w I don’t believe it. You can’t even hear the actors talk!',
    'm But it only costs a nickel.',
    'w I like to hear somebody sing.',
    'm Then let’s do both. Moving pictures first, and a real show tonight.'] },
  genoa: { l: [
    'm My father is sailing back to Italy in September.',
    'M For good?',
    'm No, just for a visit. He hasn’t seen his village in thirty years.',
    'M What does he want to do there?',
    'm Walk down the main street in his new suit, so that everybody can see how well he’s done.',
    'M After thirty years of work, he’s earned it.'] },
  lights: { h: [19.8, 24], in: 'p', l: [
    'w Look at all these lights! I’ve never seen anything so pretty.',
    'm Just think what they must pay for the electricity.',
    'w We’re out together on a summer night, and you’re thinking about the electric bill?',
    'm You’re right. It’s beautiful.',
    'w Thank you.',
    'm But it must be hundreds of dollars.'] },
  bedtime: { h: [19.5, 24], l: [
    'b I don’t want to go home yet. I’m not tired!',
    'w You fell asleep on the merry-go-round.',
    'b I was only resting my eyes.',
    'w You were snoring, dear.',
    'b Can we come back tomorrow?'] },
  lastcar: { h: [20.5, 24], in: 'ps', l: [
    'w What time does the last streetcar leave?',
    'm Don’t worry. There’s always another one.',
    'w That’s what you said last summer, and we had to walk home!',
    'm But it was a nice walk.',
    'w It was four miles, and I was wearing new shoes.',
    'm All right. I’ll go and ask the conductor.'] },
  dime: { in: 'p', l: [
    'b How much money do you have left?',
    'B A dime. How much do you have?',
    'b Nothing.',
    'B Then we’ve got a nickel each.',
    'b Gee, thanks! What should we ride first?'] },
  // ---- at home -------------------------------------------------------------------------------------
  dog: { l: [
    'w I sent you out for a pound of butter, and you came home with a dog!',
    'm He followed me.',
    'w All the way from the grocery store?',
    'm Well, I gave him a little of the butter.',
    'w And what are we going to call him?',
    'm I was thinking of Butter.'] },
  step: { l: [
    'w Your mother is coming to supper on Sunday.',
    'm That’s nice. What are we having?',
    'w Roast chicken. And before she comes, you’re going to fix the front step.',
    'm It’s only a little loose.',
    'w That’s what you said before the minister fell on it.'] },
  raise: { in: 'ps', l: [
    'm I’ve got good news. They made me head clerk today!',
    'w Oh, Frank, that’s wonderful! Do you get more money?',
    'm Three dollars more a week.',
    'w What are you going to do with it all?',
    'm I thought that I might ask somebody to marry me.',
    'w Did you? Is it anybody I know?'] },
  bluedress: { in: 'p', l: [
    'w Do you remember the first time that you brought me to this park?',
    'm You wore a blue dress, and you wouldn’t go on any of the rides.',
    'w I was afraid that I’d lose my hat.',
    'm And now you want to ride everything twice!',
    'w Now I have a better hatpin.'] },
  iron: { l: [
    'w Mrs. Keller next door has an electric iron. She just plugs it into the lamp.',
    'm What’s wrong with the iron that we have?',
    'w I have to heat it on the stove. In July! The kitchen is like an oven.',
    'm Are they expensive, those electric ones?',
    'w Not as expensive as sending out your shirts.',
    'm Then we’ll go and look at one on Saturday.'] },
  typing: { l: [
    'w My daughter wants to learn typewriting and work in an office.',
    'W What does your husband say?',
    'w He says that a girl should stay at home until she’s married.',
    'W And what do you say?',
    'w I paid for her lessons this morning.'] },
  feathers: { l: [
    'w That was a lovely hat you wore to church on Sunday.',
    'W Thank you! I made it myself. The feathers are from our own rooster.',
    'w Didn’t he mind?',
    'W He never said a word. We’d had him for dinner.'] },
  frog: { l: [
    'w What do you have in your pocket? It’s moving!',
    'b It’s only a frog. His name is Teddy.',
    'w Where did you get a frog?',
    'b From the creek. He wanted to see the park.',
    'w Well, now he’s seen it. And tonight he goes back to the creek.',
    'b Yes, Mama. But he wants to ride the merry-go-round first.'] },
  motorman: { l: [
    'b When I grow up, I’m going to drive a streetcar.',
    'm That’s a good job. You’d get to ring the bell.',
    'b And I’d go as fast as I can, and never stop!',
    'm Then how would people get on?',
    'b They’d have to jump.',
    'm I think you’d better learn how to stop, too.'] },
  cannery: { h: [9, 18], l: [
    'g Papa, why don’t you have to work today?',
    'm The big machine at the cannery broke down, so they sent us all home.',
    'g I hope it breaks down tomorrow, too.',
    'm So do I. But don’t tell Mama that. We need the money.'] },
  nextdoor: { l: [
    'g When we grow up, let’s live next door to each other.',
    'G And have a gate in the fence, so that we can visit.',
    'g And I’ll have a dog.',
    'G I’ll have a dog, too. Then they can visit each other.',
    'g And nobody will tell us when to go to bed.'] },
  twins: { in: 'p', l: [
    'g Mama said that you have to hold my hand.',
    'b I’m not going to hold your hand. Somebody might see me.',
    'g Then I’ll tell her that you lost me.',
    'b But you’re not lost. You’re right here!',
    'g I could get lost.',
    'b All right, all right. Give me your hand.'] },
  dollar: { in: 'p', l: [
    'b What would you do if you had a whole dollar?',
    'g I’d buy a pony.',
    'b A pony costs a lot more than a dollar.',
    'g Then I’d ride the merry-go-round until I was all grown up. What would you do?',
    'b I’d eat ice cream until I was sick.'] },

  // ---- around the park ------------------------------------------------------------------------------
  // The Realty Syndicate owned the park and the streetcars.
  syndicate: { at: ['gate', 'mall', 'telegraph'], r: 24, l: [
    'm Five cents for the streetcar, and then ten cents to get into the park.',
    'w That isn’t so much, for a whole day.',
    'm But it’s the same company! They own the streetcars, and they own the park.',
    'w Really? So they get our money twice.',
    'm Three times. We still have to go home.'] },
  fence: { in: 'p', l: [
    'b How did you get into the park? I didn’t see you at the gate.',
    'B There’s a loose board in the fence, over on Fifty-eighth Street.',
    'b You didn’t pay? What if your mother finds out?',
    'B She knows about it. She held the board for me.'] },
  lanterns: { at: ['mall'], r: 20, l: [
    'g Mama, who lights all these paper lanterns at night?',
    'w They’re electric. One man turns a switch, and they all light up.',
    'g All of them at once?',
    'w Every single one.',
    'g When I grow up, I want to be the man with the switch.'] },
  // "Mary's Lamb", Hartman's play that week: Leander Lamb is afraid of his wife Mary.
  lamb: { in: 'p', h: [11, 21], l: [
    'w What are they playing at the amphitheatre this week?',
    'm It’s a musical comedy. It’s called “Mary’s Lamb.”',
    'w Is it about a little girl and her lamb?',
    'm No, it’s about a man named Lamb, and he’s afraid of his wife.',
    'w And I suppose that his wife is called Mary.',
    'm You’ve guessed it. Shall we go and see it?'] },
  // Three thousand seats, free with the ten-cent admission, and a new piece every week since June
  free: { in: 'p', h: [11, 21], l: [
    'w How much does it cost to see the show in the amphitheatre?',
    'W Nothing! It’s free, once you’ve paid at the gate.',
    'w A whole musical comedy, for nothing?',
    'W And there’s a new one every week. I’ve seen three this summer.',
    'w Which one did you like best?',
    'W The first one. I laughed until I cried.'] },
  opera: { at: ['theatre'], r: 20, l: [
    'w Do you remember the operas in this theatre, after the earthquake?',
    'm I do. The theatres in San Francisco had burned down, so the singers came over here to us.',
    'w I’d never heard anybody sing like that. I cried.',
    'm Everybody cried. Half the people there had lost their homes.',
    'w And then the funny man came on, and we all laughed. It felt so good to laugh again.'] },
  oldstand: { at: ['stand'], r: 14, l: [
    'w Why doesn’t the band play up there any more?',
    'm They have a bigger band stand now, over by the amphitheatre.',
    'w That’s a pity. I liked to listen here, under the trees.',
    'm I know. This is where I saw you for the first time.',
    'w You were looking at me? I thought that you were looking at the drummer!'] },
  // Irving Berlin, 1911
  ragtime: { at: ['band'], r: 22, h: [10.5, 22.5], l: [
    'w I wish that the band would play some ragtime.',
    'm They don’t play ragtime. They play marches.',
    'w They could play “Alexander’s Ragtime Band.” Everybody’s singing it!',
    'm That isn’t music for a brass band.',
    'w But it says “band” right in the name!'] },
  cornet: { at: ['band'], r: 22, h: [10.5, 22.5], l: [
    'm I used to play the cornet in a band like that one.',
    'M Why did you give it up?',
    'm I got married. My wife can’t stand it in the house.',
    'M You could practice in the cellar.',
    'm I tried that. The neighbors can’t stand it, either.'] },
  tuba: { at: ['band'], r: 22, h: [10.5, 22.5], l: [
    'g Papa, what’s that great big horn over there?',
    'm That’s a tuba. It plays the lowest notes.',
    'g Is it hard to play?',
    'm You need an awful lot of breath.',
    'g I have a lot of breath. Mama says that I never stop talking.',
    'm Then you’d be very good at the tuba.'] },
  sitdown: { at: ['band', 'amph', 'mall'], r: 30, k: 's', l: [
    'w Oh, it’s good to sit down. I’ve been on my feet since five o’clock this morning.',
    'W What were you doing at five o’clock?',
    'w The ironing. I wanted to get it done, so that we could come to the park.',
    'W Then you’ve earned a rest.',
    'w I’m going to sit right here until somebody carries me home.'] },
  dinner: { at: ['restaurant'], r: 15, l: [
    'w They want seventy-five cents for a dinner in there!',
    'm We only paid ten cents to get into the park.',
    'w It’s a good thing that I packed sandwiches.',
    'm What kind of sandwiches?',
    'w Roast beef, with mustard.',
    'm I knew there was a reason I married you.'] },
  redhot: { at: ['restaurant', [-136, -260.1]], r: 14, l: [
    'g Mama, what’s a red hot? They keep calling it out.',
    'w It’s a hot sausage in a roll.',
    'g Can I have one?',
    'w Yes, you may.',
    'g Can I have two?',
    'w Eat the first one, and then we’ll see.'] },
  moving: { at: ['pictures'], r: 15, l: [
    'g Mama, how do they make the pictures move?',
    'w They’re only photographs. They show you hundreds of them, one after the other, very fast.',
    'g So the train wasn’t really coming at us?',
    'w No, dear.',
    'g Then why did you scream?',
    'w Well, it looked very real to me.'] },
  // Every train carried a man for the brake, as on Thompson's other railways.
  brakeman: { at: ['scenic'], r: 18, l: [
    'w Is this ride safe? It looks awfully steep.',
    'm It’s perfectly safe. There’s a man on every train who works the brake.',
    'w What if he falls asleep?',
    'm Nobody could fall asleep on that thing!',
    'w All right, I’ll go. But if I scream, you mustn’t laugh.',
    'm If you scream, I’ll scream, too.'] },
  hatpins: { at: ['scenic', 'fig8'], r: 15, l: [
    'w Would you hold my hat while I go on the ride?',
    'm Can’t you pin it on?',
    'w I could. But these hatpins are eight inches long, and sometimes they fly out.',
    'm Couldn’t that hurt somebody?',
    'w Whoever is sitting behind me.',
    'm Give me the hat.'] },
  hands: { at: ['fig8', 'scenic'], r: 16, l: [
    'b Last time I kept both hands up in the air, all the way down!',
    'B You never held on at all?',
    'b Not once.',
    'B But your eyes were shut. I saw you!',
    'b That makes it even harder.'] },
  chain: { at: ['fig8'], r: 16, l: [
    'm What makes those cars go? I don’t see an engine.',
    'M There’s a chain that pulls them up to the top. After that, they just roll down.',
    'm All the way around, without a motor?',
    'M All the way. From there on, everything is downhill.',
    'm I wish that my job was like that.'] },
  view: { at: ['fig8', 'scenic'], r: 16, l: [
    'm You kept your eyes shut the whole time! You missed the view.',
    'w I don’t care about the view.',
    'm Then why did you want to go on the ride?',
    'w So that I could hold on to you.',
    'm We could go again, if you like.'] },
  steady: { at: ['race'], r: 14, l: [
    'm Let me drive this time. A racing car needs a steady hand.',
    'w Last time, your steady hand drove us right into the fence!',
    'm That was because another car pushed us.',
    'w There wasn’t any other car on the track.',
    'm All right. You drive, and I’ll hold on to my hat.'] },
  // "Adults 10 cts., children 5 cts.", on the photograph of 1912
  drive: { at: ['race'], r: 14, l: [
    'b Mama, can we drive the little racing cars? Please?',
    'w How much does it cost?',
    'b Five cents for me, and ten cents for you.',
    'w But I’ve never driven an automobile in my life!',
    'b You can’t get lost. It only goes around in a circle.',
    'w All right. But you’ll have to show me how it works.'] },
  // Fireworks from the mountain on Saturday nights
  volcano: { at: ['slide'], r: 18, l: [
    'b Is it true that this mountain turns into a volcano?',
    'm Every Saturday night. They shoot off fireworks from the top.',
    'b What day is it today?',
    'm Wednesday.',
    'b Can we wait?',
    'm For three days? Your mother would miss us.'] },
  canvas: { at: ['slide'], r: 16, l: [
    'm You know that this mountain isn’t real, don’t you? It’s made of wood and canvas.',
    'M Don’t tell my boy. He thinks that he’s climbing the Matterhorn.',
    'm Where is he now?',
    'M Up at the top. He wants to plant a flag on it.',
    'm Then we’d better stay here and cheer for him.'] },
  mat: { at: ['slide'], r: 16, l: [
    'w How do you get down from the top of that mountain?',
    'm You sit on a mat, and you slide all the way around it.',
    'w In a long skirt?',
    'm Ladies do it all day long.',
    'w All right, I’ll try it. But you go first.',
    'm Why me?',
    'w So that I’ll have something soft to land on.'] },
  // Hobble skirts
  skirt: { at: ['whirl'], r: 14, l: [
    'w I’m glad that I didn’t wear my new skirt today. You have to sit on the floor in there!',
    'W Your new skirt is so narrow that you can hardly walk in it.',
    'w It’s the latest fashion. They’re all wearing them in Paris.',
    'W But how do you get up the steps of a streetcar?',
    'w The conductor has to lift me.'] },
  spin: { at: ['whirl'], r: 14, l: [
    'w Why are all those people sitting on the floor in there?',
    'm It’s a game. The floor spins faster and faster, until everybody slides off.',
    'w And who wins?',
    'm Whoever stays on the longest. The best place is right in the middle.',
    'w It doesn’t look very dignified.',
    'm No, it isn’t. That’s what makes it fun.'] },
  cone: { in: 'p', l: [
    'g Mama, can I have another ice cream cone?',
    'w You just had one! What happened to it?',
    'g I took it on the ride that spins around, and it flew away.',
    'w Oh, dear. Where did it land?',
    'g On a lady’s hat.'] },
  // The high striker, TRY YOUR STRENGTH
  bell: { at: [[-132.9, -248.3]], r: 13, l: [
    'b Papa, can you hit it so hard that the bell rings?',
    'm When I was younger, I rang it every time.',
    'b Then do it now!',
    'm I’m a little out of practice.',
    'b Mama says that you can’t do it.',
    'm Does she? Hold my coat.'] },
  wet: { at: ['rapids'], r: 15, l: [
    'w Do we get wet in those boats?',
    'm Only if you sit in the front.',
    'w Then you sit in the front.',
    'm But I’m wearing my good suit!',
    'w And I’m wearing my good hat.',
    'm Let’s go and look for the merry-go-round.'] },
  hatwater: { at: ['rapids'], r: 15, l: [
    'm They pump the water up to the top, and then it runs down again. It’s the same water all day.',
    'M How do you know that it’s the same water?',
    'm I dropped my hat in it an hour ago.',
    'M What does that have to do with it?',
    'm It’s come past here four times.'] },
  tub: { at: ['tickler'], r: 15, l: [
    'm You sit in a round tub with strangers, and it bumps and spins all the way down the hill.',
    'w Why would anybody want to do that?',
    'm It’s a good way to meet people. You all fall on top of each other!',
    'w I can meet people sitting still.',
    'm Come on. Just once.',
    'w All right. But I’m only going to fall on you.'] },
  outside: { at: ['mgr'], r: 15, l: [
    'g I want a horse on the outside. Those go faster.',
    'w They all go around together, dear.',
    'g But the outside ones have farther to go, so they have to go faster.',
    'w Did you learn that in school?',
    'g No. I’ve tried them all.'] },
  // The organ plays two songs.
  sister: { at: ['mgr'], r: 15, l: [
    'w Where’s your sister?',
    'b She’s still on the merry-go-round.',
    'w Still? I only gave her one nickel!',
    'b She won’t get off until the organ plays a different song.',
    'w But it only knows two songs.',
    'b I told her that. She says she can wait.'] },
  tooold: { at: ['mgr'], r: 15, l: [
    'm I’m too old to ride on a merry-go-round.',
    'w Nobody is too old for a merry-go-round.',
    'm What if somebody from the office sees me?',
    'w Then you can ask him what he’s doing here on a Wednesday.'] },
  edward: { at: ['swing'], r: 16, l: [
    'w Which one of those boats is your Edward in?',
    'W The one with all the screaming.',
    'w Is he frightened?',
    'W No, he’s having a wonderful time. He screamed just like that at his birthday party.',
    'w How old is he?',
    'W Thirty-four.'] },
  berkeley: { at: ['swing'], r: 16, l: [
    'b Papa, why do the boats swing out when it goes around?',
    'm Because they’re going so fast. They want to fly away, but the cables hold them.',
    'b What if a cable broke?',
    'm It won’t. It’s made of steel.',
    'b But what if it did?',
    'm Then you’d be in Berkeley in time for supper.'] },
  aviator: { at: ['flying', 'balloon'], r: 24, l: [
    'b When I grow up, I’m going to have my own flying machine.',
    'w Good heavens! What’s wrong with the streetcar?',
    'b You can’t see the whole world from a streetcar.',
    'w You’ll break your neck!',
    'b I’ll wave to you every time I fly over our house.',
    'w Then I’ll hang out the big tablecloth, so that you can find it.'] },
  cable: { at: ['balloon'], r: 34, l: [
    'm That balloon goes up three hundred feet. They say you can see all the way to the Golden Gate!',
    'w What keeps it from flying away?',
    'm It’s tied to the ground with a steel cable.',
    'w Just one?',
    'm One is enough.',
    'w Then you go up, and I’ll stay here and watch the cable.'] },
  // Baldwin's airship flew from the park on August 3, 1904; the flying meet at Emeryville was in February 1912.
  airship: { at: ['balloon', 'flying', 'race'], r: 30, l: [
    'm I was here when Captain Baldwin’s airship flew. It went up right from this park!',
    'M When was that?',
    'm Eight years ago. We all just stood there with our mouths open.',
    'M I saw the flying machines at Emeryville last winter. They were a good deal faster.',
    'm What will they think of next?'] },
  schooner: { at: ['schooner'], r: 20, l: [
    'g Did Grandma really come to California in a covered wagon?',
    'm She did, all the way from Missouri. It took her five months.',
    'g Was it fun?',
    'm Not very much. The wagon was too heavy, so she had to leave her piano in the desert.',
    'g Is it still there?',
    'm I suppose it is.',
    'g Then let’s go and get it for her!'] },
  plains: { at: ['schooner'], r: 20, l: [
    'w My mother crossed the plains in a wagon like that one, when she was six years old.',
    'm And now people pay to do it for fun.',
    'w Mother is in there right now. It’s her third time.',
    'm What does she say about it?',
    'w She says that the real one was slower, and nobody sold lemonade.'] },
  // The bear on the state flag, 1911
  bear: { at: ['bears'], r: 13, l: [
    'g Is that the same bear that’s on the California flag?',
    'm It’s the same kind. That’s a grizzly bear.',
    'g Where are all the other ones?',
    'm There are hardly any left. People hunted them.',
    'g Then he must be lonely.',
    'm I think he is. Let’s stay with him for a while.'] },
  lunch: { at: ['bears'], r: 13, l: [
    'b Would that bear eat a boy?',
    'B Not if he’s already had his lunch.',
    'b Has he had his lunch?',
    'B I don’t know. Go and ask him.',
    'b You ask him. I’m staying behind you.'] },
  otto: { at: ['monkeys'], r: 12, l: [
    'b That monkey looks just like Uncle Otto!',
    'w Hush! That isn’t a nice thing to say.',
    'b But look at his eyebrows!',
    'w Well, perhaps a little, around the eyebrows.',
    'b Can we bring Uncle Otto here, so that he can see?',
    'w No, we cannot.'] },
  supper: { at: ['monkeys'], r: 12, l: [
    'w I could watch these monkeys all day long.',
    'm What do you like so much about them?',
    'w They never ask me what’s for supper.',
    'm What is for supper?'] },
  canary: { at: ['marzella'], r: 12, l: [
    'g How does the lady make her birds do what she says?',
    'w With a lot of patience, I suppose. And a lot of sunflower seeds.',
    'g Could we teach our canary to do tricks like that?',
    'w Our canary won’t even sing.',
    'g Maybe that’s because he doesn’t have a stage.'] },
  // The banner promises that Prince Randion shaves himself and threads a needle.
  shave: { at: ['sideshow'], r: 13, l: [
    'm The sign says that Prince Randion has no arms and no legs, and that he shaves himself.',
    'M How does he do that?',
    'm I don’t know. It says that he can thread a needle, too.',
    'M I can’t thread a needle with two good hands!',
    'm Then let’s go in and see how he does it. It’s only a dime.'] },
  serpentina: { at: ['sideshow'], r: 13, l: [
    'w Who is this Serpentina? Is she supposed to be a snake?',
    'm There’s only one way to find out. It costs a dime.',
    'w What if it’s only a girl in a costume?',
    'm Then I hope that it’s a good costume.',
    'w All right. But you go in first.'] },
  china: { at: [[-20.8, -288]], r: 13, l: [
    'w How much money have you spent on this ball game?',
    'm Forty cents. But I’m going to win you that china dog!',
    'w You could buy me a china dog in any store for a quarter.',
    'm That isn’t the same as winning one.',
    'w No, I suppose it isn’t. All right, one more try.'] },
  portrait: { at: [[-134.1, -266.6]], r: 12, l: [
    'w Let’s have our picture taken together. I want to send one to my mother.',
    'm She’s never met me. What did you tell her about me?',
    'w That you’re kind, and handsome, and tall.',
    'm But I’m not tall!',
    'w I know. That’s why we’re both going to sit down.'] },
  crazy: { at: [[-131, -278]], r: 12, l: [
    'w What’s inside the Crazy House?',
    'm The floors are crooked, and the stairs shake when you walk on them.',
    'w We have stairs like that at home.',
    'm Yes, but here you’re supposed to laugh about it.'] },
  crooked: { at: [[-137.3, -254.5]], r: 12, l: [
    'm I can’t hit anything in this shooting gallery. I think the guns are crooked!',
    'M They are. You have to aim a little to the left.',
    'm How do you know that?',
    'M I’ve been coming here all summer. It cost me six dollars to find out.'] },
  // Box ball needed no pin boy.
  pinboy: { at: [[-132.4, -275]], r: 12, l: [
    'm This is a new kind of bowling. The pins stand up again all by themselves!',
    'M Nobody has to set them up?',
    'm Nobody. You just pull a handle.',
    'M When I was a boy, that was my job. I set up pins until midnight.',
    'm Then it’s a good thing that you learned to fix pipes.'] },
  seer: { at: ['arcade'], r: 13, l: [
    'w Let’s go into the Penny Arcade. There’s a machine that tells your fortune!',
    'W No, thank you. I read what happened in San Mateo.',
    'w Why, what happened in San Mateo?',
    'W A man said that he could read minds. He scared two sisters so badly that they ran out into the street.',
    'w And then what?',
    'W They arrested him.',
    'w If he can read minds, he should have seen that coming.'] },
  boxing: { at: ['arcade'], r: 13, l: [
    'b What can you see in there?',
    'B It’s a boxing match! They’re in the last round.',
    'b Who’s winning?',
    'B The big one. No, wait. Oh! It stopped!',
    'b Put in another penny!',
    'B I don’t have another penny. Do you?'] },
  skate: { at: ['rink'], r: 15, l: [
    'w You told me that you knew how to skate!',
    'm I do know how to skate. I just don’t know how to stop.',
    'w Then how did you stop last time?',
    'm I grabbed hold of the first man I came to.',
    'w Was he angry?',
    'm Not until we both fell down.'] },
  acre: { at: ['rink'], r: 15, l: [
    'm They say that this is the biggest skating rink in California.',
    'M How big is it?',
    'm More than half an acre, all under one roof.',
    'M My father grew potatoes on a smaller piece of land than that.'] },
  pavilion: { at: ['fountain'], r: 10, l: [
    'm There you are! I’ve been waiting at this pavilion for half an hour.',
    'w So have I! Where were you?',
    'm I was standing on the other side.',
    'w Why didn’t you walk around and look for me?',
    'm Because you told me to wait right there.'] },
  oneswing: { at: ['play'], r: 18, l: [
    'm When I was a boy, we had one swing, and eleven children waiting for it.',
    'w And now they have a whole playground.',
    'm Children don’t know how lucky they are today.',
    'w You sound just like your father.'] },

  // ---- in the streets -------------------------------------------------------------------------------
  // Bungalows and flats were going up along the car lines.
  houses: { at: ['shattuckgate', 'shattuck', 'house', 'mccandlish', 'radke', 'farm'], r: 40, l: [
    'm They’re building houses all along Shattuck Avenue. We could buy one.',
    'w With the streetcars going past the front door all day long?',
    'm But think of it! We could walk to the park.',
    'w You’d be in the park every night, and I’d never see you.',
    'm You could come with me.'] },
  // Minnie Jackson designed and built the church at 24, and it was dedicated in January 1908.
  church: { at: ['church'], r: 40, l: [
    'w Did you know that a woman built this church? Minnie Jackson. She was twenty-four years old!',
    'W Do you mean that she drew the plans?',
    'w She drew the plans, and then she told the carpenters what to do.',
    'W And did they listen to her?',
    'w Well, look at it. It’s standing, isn’t it?'] },
  chapel: { at: ['chapel'], r: 36, l: [
    'w Do you remember when we had our church services in an empty store?',
    'm I do. Once a man walked in during the sermon and asked for a pound of nails.',
    'w And now we have this pretty little chapel.',
    'm It’s much nicer. But the sermons are just as long.'] },
  school: { at: ['school'], r: 40, l: [
    'b What are you doing here at the school? It’s summer vacation!',
    'B I just came to look at it.',
    'b What for?',
    'B I wanted to make sure that it’s still closed.'] },
  // Rose Poirier divided the farm into lots in 1905 and died in May 1912.
  farm: { at: ['farm', 'oldfarm'], r: 30, l: [
    'm All the land around here used to be one big farm.',
    'M What happened to it?',
    'm Old Mrs. Poirier divided it up and sold it for houses. That was seven years ago.',
    'M Does she still live here?',
    'm She did, until she died this May. Her children are still in the house.',
    'M So I’m living in the middle of her farm. I never knew that.'] },
  // The first house of 1852: one room of redwood slabs without a window
  window: { at: ['oldfarm'], r: 24, l: [
    'g Why doesn’t that little old house have any windows?',
    'w Mr. Poirier built it sixty years ago, all by himself. I suppose that he couldn’t buy any glass out here.',
    'g Wasn’t it dark inside?',
    'w I suppose that he just left the door open.'] },
  horses: { at: ['temporary', 'firehouse'], r: 40, in: 's', l: [
    'b When the fire bell rings, the horses come out of their stalls all by themselves!',
    'B Who tells them to?',
    'b Nobody. They know the bell. They run and stand in front of the fire engine.',
    'B And then what?',
    'b The harness drops down on them from the ceiling, and off they go!',
    'B I wish that I could get ready for school that fast.'] },
  coal: { at: ['coal'], r: 36, l: [
    'm What are you buying coal for? It’s the middle of July!',
    'M My wife says that it’s cheaper in the summer.',
    'm Is that true?',
    'M I don’t know. But it’s easier to buy coal than to argue with her.'] },
  books: { at: ['library'], r: 36, l: [
    'g How many books can I take home from the library?',
    'w As many as you can carry.',
    'g Is that the rule?',
    'w It’s my rule. Last week I had to carry them all myself.'] },
  soupbone: { in: 's', l: [
    'w I only came out to buy a soup bone, and that was an hour ago!',
    'W What kept you?',
    'w First I met Mrs. Olson, and then I met Mrs. Keller, and now I’ve met you.',
    'W Then I won’t keep you. I only wanted to tell you what happened to Mabel.',
    'w What happened to Mabel? The soup can wait!'] },
  shoes: { at: ['radke'], r: 30, l: [
    'w Here’s the shoe store. Let’s get you a new pair.',
    'm What’s wrong with the shoes that I have on?',
    'w They squeak. When you come home late, they wake up the whole house.',
    'm I could take them off at the door.',
    'w Or you could come home earlier.'] },
  soda: { in: 'ps', l: [
    'm I went to the drugstore this morning to get something for my headache.',
    'w What did the druggist give you?',
    'm A chocolate soda.',
    'w A chocolate soda isn’t medicine!',
    'm I know. But the headache is gone.'] },
  // ---- in the cars ----------------------------------------------------------------------------------
  bellcord: { in: 'c', l: [
    'b I dare you to pull the cord and ring the bell.',
    'B The conductor is looking right at us.',
    'b He always looks at us.',
    'B That’s because you rang it last week.'] },
  newcar: { in: 'c', l: [
    'w Is this one of the new streetcars? It rides so smoothly.',
    'm It came from the factory last year, all the way from St. Louis.',
    'w How do you know that?',
    'm I asked the motorman.',
    'w Of course you did. You always ask the motorman.'] },
  late: { in: 'c', h: [6, 17], l: [
    'w I’m going to be late for work again. This streetcar stops at every corner!',
    'W You could take the one before it.',
    'w Then I’d have to get up ten minutes earlier!',
    'W I know. I can’t do it, either.'] },
  fender: { in: 'c', l: [
    'g Papa, why does the streetcar have a net on the front?',
    'm That’s in case somebody falls down on the tracks. The net picks him up.',
    'g Did it ever pick anybody up?',
    'm Once it picked up a dog. He rode all the way to Berkeley.',
    'g Did he have to pay?'] },
};

/** A few words from people whom the visitor walks past: two lines, and that is all there is to it. The same fields as above. */
export const PASSING = {
  first: { in: 'p', k: 'w', l: ['m Where would you like to go first?', 'w Anywhere that I can sit down.'] },
  hungry: { in: 'ps', k: 'wtn', l: ['m Are you hungry?', 'w Not yet. Let’s go on something first.'] },
  slower: { in: 'ps', k: 'wt', l: ['w Don’t walk so fast! I can’t keep up in these shoes.', 'm I’m sorry. Take my arm.'] },
  fine: { h: [8, 18.5], l: ['m Isn’t this a beautiful day?', 'w It’s perfect. I’m so glad that we came.'], in: 'p' },
  stay: { in: 'p', l: ['w How long can we stay?', 'm Until they turn out the lights.'] },
  money: { in: 'p', l: ['m How much money do we have left?', 'w Enough for supper, if you stop playing games.'] },
  again: { in: 'p', k: 'wn', l: ['w That was wonderful! Can we do it again?', 'm Let me catch my breath first.'] },
  lastride: { in: 'ps', h: [20.5, 24], l: ['w It’s getting late. We really should go home.', 'm Just one more ride. Then we’ll go.'] },
  laugh: { in: 'p', l: ['w I haven’t laughed so hard in years!', 'W Neither have I. My sides hurt.'] },
  lemonade: { in: 'p', h: [9, 21], l: ['w I’d love a glass of cold lemonade.', 'W So would I. Let’s find some.'] },
  baby: { in: 'sc', l: ['w Hello, Mrs. Keller! How’s the baby?', 'W Fast asleep, thank goodness.'] },
  dress: { l: ['w That color looks lovely on you.', 'W Thank you! I made it myself.'] },
  george: { l: ['m Hello, George! How’s business?', 'M I can’t complain. How’s the family?'] },
  bench: { in: 'p', k: 'w', l: ['m My feet hurt. Let’s find a bench.', 'M There are some over by the band.'] },
  match: { k: 'wtsn', l: ['m Do you have a match?', 'M No, sorry. I don’t smoke.'] },
  shade: { in: 'p', h: [10, 17], l: ['m It’s warm today, isn’t it?', 'M It is. I’m going to look for some shade.'] },
  coaster: { in: 'p', l: ['b What do you want to ride next?', 'B The roller coaster! And then the roller coaster again!'] },
  nickel: { in: 'p', l: ['b I’ve still got a nickel.', 'B Let’s buy some popcorn!'] },
  scared: { in: 'p', l: ['g I was so scared!', 'G So was I. Let’s do it again!'] },
  small: { in: 'p', l: ['b You’re too small for the big slide.', 'g I am not! I’m almost seven.'] },
  thirsty: { l: ['g Mama, I’m thirsty.', 'w I’ll get you something to drink in a minute, dear.'], in: 'ps' },
  home: { in: 'p', l: ['g Do we have to go home now?', 'w Not yet, dear. There’s still so much to see.'] },
  popcorn: { in: 'p', l: ['b Can I have some popcorn? Please?', 'w All right. Here’s a nickel.'] },
  sight: { in: 'ps', k: 'wtn', l: ['w Stay where I can see you!', 'b Yes, Mama.'] },
  dizzy: { in: 'p', l: ['g Can we go again, Papa?', 'm In a minute. I’m still dizzy.'] },
  front: { in: 'p', l: ['b Papa, can we sit in the front this time?', 'm We can, if you hold on tight.'] },
};

/**
 * The company on the Social Whirl. Its members keep their voices, so a line begins with a letter that stands for one of them:
 * J a sailor on leave, W Walter and G Grace, who are courting, P a father and D his small daughter Dolly, M Mae and F Flo from the
 * telephone exchange, E Eddie and S Sam, R Ruth and L Ellen, N their mother on the bench, B the attendant. whirl.js has the rounds.
 * Whoever comes along may hear only one of these, so each has to make sense without the others.
 */
export const WHIRL = {
  // ---- before it starts
  gale: ['J This is nothing, miss. I’ve stood on the deck of a ship in a storm.', 'M And you never fell down?', 'J Never once.', 'F Then let’s see how long you can stay on this floor.'],
  middle: ['G Is this a good place to sit?', 'W The best! Here in the middle, it hardly moves.', 'G That’s what you said about the rowboat, and we fell in.'],
  gum: ['E You have to lick your hands. Then they stick to the floor.', 'S I put chewing gum on my shoes.', 'E That’s cheating!', 'S No, it’s science.'],
  skirts: ['M I’m sitting on the floor in my best skirt!', 'F So is everybody else. That’s why the floor is so shiny.', 'M Then they ought to pay us for polishing it.'],
  hand: ['D What do I have to do, Papa?', 'P Just sit still, and hold on to my hand.', 'D And what do you do?', 'P I hold on to my hat.'],
  chain: ['R You hold on to me, and I’ll hold on to you.', 'L That’s what we did last time, and we both slid off.', 'R Then hold on to that boy over there.', 'L I’d rather slide off.'],
  // ---- against the padding, while it still turns
  rail: ['M I thought that a sailor never falls down!', 'J On a ship, there’s a railing to hold on to.'],
  moved: ['G You told me that it hardly moves in the middle!', 'W The middle didn’t move. We did.'],
  science: ['E Did the chewing gum on your shoes help?', 'S No. Next time I need more gum.'],
  hat: ['M Is my hat still on?', 'F Yes, but it’s on backwards.', 'M Oh, no! How does it look?', 'F Better than before.'],
  red: ['D Papa, your face is all red.', 'P That’s from the exercise.', 'D But you were only sitting down!'],
  wave: ['L Why did you let go of me?', 'R I had to wave to Mama.', 'L Did she wave back?', 'R No. She had her eyes shut.'],
  // ---- when it has stopped
  still: ['G Is the floor still turning?', 'W No, it’s stopped.', 'G Then it must be my head.'],
  trees: ['D Can we go again, Papa?', 'P As soon as everything stops going around.', 'D But it’s stopped, Papa.', 'P Not for me.'],
  button: ['E Let’s go again! Do you have another nickel?', 'S All that I have left is a button.', 'E Maybe the man won’t notice.'],
  flour: ['W Did you see how long I stayed on? I never moved!', 'G A sack of flour doesn’t move, either.'],
  legs: ['F Can you stand up?', 'M I could, if the floor would stand still.'],
  first: ['J I’ll go again if you will, miss.', 'M All right. But this time I get to sit in the middle.'],
  // ---- to a visitor who sits down between the sailor and Mae
  me1: ['J Is this your first time? Sit close to the middle, and don’t grab hold of me, or we’ll both slide off.'],
  me2: ['M Come and sit here, next to me. Then that sailor can’t.'],
  me3: ['J Back again? You must like it as much as I do.'],
  sea: ['J There! Now you know what it’s like to be at sea.'],
  trunk: ['M You slid off like a feather. I went down like a piano.'],
};
/** In the Penny Arcade. These belong to the people at the machines (pennies.js); nobody else says them. */
export const PENNY = {
  punch: { l: [
    'm Watch this! I’m going to make that needle go all the way up.',
    'w It hardly moved.',
    'm This machine is broken. Nobody could do it.',
    'w Let me try.',
    'm Well, I loosened it up for you.',
    'w Of course you did, dear.'] },
  fortune: { l: [
    'w What does your fortune say?',
    'W “You will cross the water and meet a tall stranger.”',
    'w But you crossed the water this morning, on the ferry!',
    'W And the man who took my ticket was very tall.',
    'w Then it’s already happened. You should get your penny back.'] },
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
