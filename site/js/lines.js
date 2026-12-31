// What people in the park and on the street say to each other. The conversations are invented, every one of them.
// The news they talk about is not: most of it is in the San Francisco Call of July 1912, much of it in the paper of Wednesday the 17th, the day of the visit.
// The notes give the story. cdnc: https://cdnc.ucr.edu/?a=d&d= and then the number.
//
// They are overheard once, in passing, by somebody who has never heard of any of it. So the first line says what it is about,
// every line answers the one before, a name comes with who it is, and the end needs no explaining. What they point at has to be in sight.
//
// A line begins with its speaker: m M two men, w W two women, b B two boys, g G two girls, C the conductor. Who can say it depends on who stands there.
// at: near these places of the guide, or near a point [x, z]; r: how near, in metres (16 if nothing is said).
// in: p in the park, s on the streets, c in a streetcar. With at as well: there, or anywhere in these. With neither: everywhere.
// h: from what hour to what hour. k: only for people who w walk, t go along the street, s sit, n stand; f: a passenger with the conductor,
// while this stop is still ahead (go), and somebody else, who says nothing, sits beside the passenger (with).
export const TALKS = {
  // ---- in the papers that week ------------------------------------------------------------------
  // The Oaks beat the Seals 2 to 1 in the ninth, when many had already left: SFC19120717.2.93.1
  ninth: { l: [
    'm Did you go to the ball game yesterday?',
    'M I did. Oakland beat San Francisco, two to one!',
    'm I heard we were losing.',
    'M We were, right up to the last inning. Then we scored twice and won it!',
    'm And I was stuck at the office all afternoon.',
    'M Next time, tell them you have a toothache.'] },
  stairs: { l: [
    'w Did you enjoy the ball game yesterday?',
    'm Well, we left early. Oakland was losing, and we wanted to beat the crowd to the streetcar.',
    'w But Oakland won! It’s in the paper.',
    'm I know. They won it after we left. We could hear the cheering from down the street.',
    'w Oh, you poor thing.',
    'm Don’t tell my brother. He thinks I saw the whole game.'] },
  // Dancing teachers at Chicago condemn the turkey trot and the bunny hug, and California is blamed for them: SFC19120717.2.62.19
  trot: { l: [
    'w Have you heard? The dancing teachers want to put a stop to the new dances.',
    'W Which dances?',
    'w The turkey trot, and the bunny hug. They say people hold each other much too close.',
    'W What are we supposed to dance, then?',
    'w The waltz.',
    'W When my grandmother was young, they said the same thing about the waltz!'] },
  blame: { l: [
    'm All these wild new dances started right here in California. It says so in the paper.',
    'w I know. Our minister says they’re a disgrace.',
    'm And what do you say?',
    'w I say, when are you going to take me dancing?',
    'm On Saturday. I’ve been practicing at home, with a chair.',
    'w Poor chair.'] },
  // The house meeting that day at Mrs. Williamson's, 5302 Telegraph Avenue, against the recall of Mayor Mott: SFC19120717.2.64.1
  meeting: { at: ['gate', 'mall', 'telegraph', 'corner55', 'druggist', 'library', 'coal'], r: 24, h: [9, 16], l: [
    'w There’s a meeting at Mrs. Williamson’s house today, just down Telegraph Avenue. Are you coming?',
    'W What’s the meeting about?',
    'w It’s about Mayor Mott. Some people want to vote him out of office, and we want to keep him.',
    'W I haven’t made up my mind about the mayor.',
    'w Then come and listen. There’ll be cake.',
    'W Why didn’t you say so in the first place?'] },
  // The recall election of August 5, in the same story. Women had the vote in California since October 1911.
  ballot: { l: [
    'm I hope they don’t throw the mayor out of office. We should both vote to keep him.',
    'w I’ll decide that for myself, dear. Women can vote now.',
    'm I know. But how are you going to vote?',
    'w I’m not going to tell you.',
    'm Why not?',
    'w Because it’s a secret ballot.'] },
  // From early 1912 voters no longer had to give their age, only to swear that they were over 21: the Comstock House history, 2015
  age: { l: [
    'w I registered to vote last week, for the first time in my life.',
    'W Good for you! Did you have to tell them how old you are?',
    'w No. Only that I’m over twenty-one.',
    'W Well, that’s true.',
    'w Yes. It’s been true for quite a while.'] },
  // Wyoming, Utah, Colorado, Idaho, Washington and California let women vote in 1912. New York followed in 1917.
  newyork: { l: [
    'g Do you vote, Mama?',
    'w Yes, I do. Women in California got the vote last October.',
    'g Does Aunt Clara vote, too?',
    'w No, dear. Aunt Clara lives in New York. They don’t let women vote there.',
    'g Then why doesn’t she move here?',
    'w That’s just what I asked her in my last letter.'] },
  // The new city hall, well over 300 feet high, was under construction from 1911 to 1914; the jail is on the twelfth floor: https://en.wikipedia.org/wiki/Oakland_City_Hall
  cityhall: { l: [
    'm Oakland’s new city hall is going to be more than three hundred feet high!',
    'M What do they want to put in a building that tall?',
    'm Offices, mostly. And the city jail, up near the top.',
    'M The jail? Then the crooks will have the best view in town!',
    'm And the longest way down, if they try to get out.'] },
  // The eight-hour law for women in shops, laundries, hotels and restaurants, 1911: Miller v. Wilson, 236 U.S. 373
  eight: { h: [17, 23], l: [
    'w Isn’t it nice to be out in the evening? Two years ago, I’d still have been at work.',
    'W Don’t they make you stay late any more?',
    'w They can’t. There’s a new law. Women may only work eight hours a day.',
    'W What about the men?',
    'w There’s no law for the men. They were still working when I left.',
    'W Well! For once, it pays to be a woman.'] },
  // The strike in the shops of the Harriman railroads, the Southern Pacific among them, began at the end of September 1911.
  strike: { l: [
    'm Are you still out on strike, over at the railroad?',
    'M Yes, I am. It’s almost ten months now.',
    'm The railroad says the strike is over.',
    'M They can say what they like. I haven’t gone back.',
    'm How do you pay the grocer?',
    'M My wife takes in sewing, and I paint houses.',
    'm Is that so? My house needs painting. Come and see me tomorrow.'] },
  // Titanic, April 15, 1912
  lifeboats: { l: [
    'w Every time we take the ferry to San Francisco, my husband counts the lifeboats.',
    'W Is that because of the Titanic?',
    'w Yes. He hasn’t trusted a boat since April.',
    'W But there aren’t any icebergs in San Francisco Bay!',
    'w That’s what I told him. And now I’ve started counting lifeboats, too.'] },
  // A pole of Douglas fir from Astoria, 246 feet long, came down the coast in a log raft on July 16: SFC19120717.2.116
  pole: { l: [
    'm Did you read about the giant flagpole for the world’s fair in San Francisco?',
    'M No. How big is it?',
    'm It’s one single tree from Oregon, as tall as a twenty-story building!',
    'M How did they get it here?',
    'm They floated it down the coast. It came in yesterday.',
    'M After the fair, they can make toothpicks out of it for the whole country.'] },
  // Seventy-one acres filled at Harbor View since April 12, for the fair of 1915: the same page
  harbor: { l: [
    'm San Francisco is making new land for the world’s fair, right out in the bay.',
    'w How can anybody make land?',
    'm They pump up sand from the bottom and fill in the water. It’s seventy acres so far!',
    'w And then they’ll put buildings on it?',
    'm Whole palaces! The fair opens in three years.',
    'w I only hope the bay doesn’t want it back.'] },
  // Jennie Crocker married Malcolm Whitman in San Mateo on July 16: SFC19120717.2.2
  crocker: { l: [
    'w Did you read about the big society wedding yesterday?',
    'W Jennie Crocker’s? I did! People climbed on her automobile, just to get a look at her.',
    'w And do you know how long the wedding took? Nine minutes!',
    'W Nine minutes? Mine took an hour.',
    'w Why did yours take so long?',
    'W My husband had lost the ring.'] },
  // The hen of Memphis: SFC19120717.2.5
  hen: { l: [
    'g Mama, is it true there’s a hen who takes care of puppies?',
    'w Yes, it was in the paper. She left her eggs to look after four little puppies.',
    'g Doesn’t she know they’re dogs?',
    'w I don’t think she minds.',
    'g But what will she do when they start to bark?',
    'w She’ll think they’re very clever chickens.'] },
  // The fire chief of Spokane, the woman with a white bundle, and what was in it: SFC19120717.2.8
  poodle: { l: [
    'm There was a house on fire up in Spokane, and a woman stood at the window with a bundle in her arms.',
    'b Was it a baby?',
    'm That’s what the fire chief thought. So he shouted, “Throw it down! I’ll catch it!”',
    'b And did he catch it?',
    'm He did. But it wasn’t a baby. It was a poodle!',
    'b Was the poodle all right?',
    'm He was fine. He bit the fire chief.'] },
  // Fined 25 dollars for driving too fast and 10 for driving too slow: SFC19120717.2.7
  slow: { l: [
    'm A man in Chicago was fined twenty-five dollars for driving his automobile too fast.',
    'M It serves him right.',
    'm So then he drove slowly. And they fined him ten dollars for driving too slow!',
    'M What’s he going to do now?',
    'm Walk, I expect. Nobody has fined him for that yet.'] },
  // Five hundred newsboys saw Rainey's African pictures free at the Cort Theatre on July 16: SFC19120717.2.122
  newsies: { l: [
    'b Where were you yesterday? We needed you for baseball.',
    'B I was at the picture show in San Francisco. They let all the newsboys in free!',
    'b What was it about?',
    'B Wild animals in Africa. The lions came right up close!',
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
  teddy: { h: [9, 24], l: [
    'm Who are you going to vote for in November? Taft, Wilson, or Teddy Roosevelt?',
    'M I haven’t made up my mind. But my wife is for Roosevelt.',
    'm What does that have to do with you?',
    'M She can vote now, too. And she talks about him at every meal.',
    'm Then you’d better vote for Roosevelt.',
    'M That’s what she said this morning.'] },
  club: { l: [
    'm The Democrats had to vote forty-six times to choose their man for president!',
    'M Forty-six times? How long did that take?',
    'm A whole week.',
    'M That’s nothing. My club has been arguing since March about where to have our picnic.',
    'm And where are you going to have it?',
    'M We couldn’t agree. So we’re having two picnics.'] },
  // Over a hundred degrees at Fresno and Red Bluff the day before, and a cool evening by the bay: SFC19120717.2.106.8
  coat: { h: [17.5, 22], l: [
    'w It’s the middle of July, and I’m glad I brought my coat!',
    'W It’s the wind from the ocean. It always gets cool here in the evening.',
    'w My sister lives in Fresno. She says it’s over a hundred degrees there.',
    'W A hundred degrees! She should come and stay with you.',
    'w She’s coming on Friday, with all five children.',
    'W Five! Then enjoy the peace and quiet while you can.'] },

  // ---- the times ----------------------------------------------------------------------------------
  // The refugee camp of 1906 in this park held as many as 2,500 people.
  tent: { at: ['mall', 'fountain', 'amph', 'band', 'theatre', 'swing', 'mgr', 'stand', 'play'], r: 24, l: [
    'w After the earthquake, our tent stood right about here.',
    'm I remember. There were tents all over this park.',
    'w I cooked our supper on three bricks and the lid of a stove.',
    'm And now they sell ice cream here.',
    'w I used to lie awake at night and dream about ice cream.',
    'm Then I’m going to buy you one right now.'] },
  // Cadillac's electric starter was new in the cars of 1912. A pedal set it going.
  cadillac: { l: [
    'm My father’s new Cadillac has an electric starter. You don’t have to crank it!',
    'M Then how does he get it going?',
    'm He just steps on a pedal.',
    'M I’d like that. I almost broke my arm with a crank last winter.',
    'm There’s only one trouble. Now my mother can start it, too.',
    'M Why is that a trouble?',
    'm She takes the Cadillac, and he takes the streetcar.'] },
  phone: { l: [
    'w I didn’t want to tell you this over the telephone. The operator always listens in.',
    'W Oh, she does not!',
    'w She does! Last week I told my mother I’d lost my recipe for plum cake.',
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
    'm Two years ago! People said the world was going to end.',
    'w And all I got was a cold.',
    'm I gave you my coat!',
    'w Yes, you did. After I sneezed.'] },
  // Broncho Billy Anderson had begun making pictures at Niles, down the line from Oakland, that April.
  broncho: { l: [
    'b Guess who I saw on Sunday! Broncho Billy!',
    'B The cowboy from the moving pictures?',
    'b The real one! They make his pictures down in Niles now. He was as close as you are.',
    'B Did he have his horse with him?',
    'b No. He had a sandwich.',
    'B I guess cowboys have to eat, too.'] },
  movies: { l: [
    'm They say moving pictures are going to put the real theatres out of business.',
    'w I don’t believe it. You can’t even hear the actors talk!',
    'm Maybe someday you will.',
    'w Pictures that talk? Now you’re dreaming.'] },
  genoa: { l: [
    'm My father is sailing back to Italy in September.',
    'M For good?',
    'm No, just for a visit. He hasn’t seen his village in thirty years.',
    'M What does he want to do there?',
    'm Walk down the main street in his new suit, so everybody can see how well he’s done.',
    'M After thirty years of work, he’s earned it.'] },
  lights: { h: [19.8, 24], in: 'p', l: [
    'w Look at all these lights! I’ve never seen anything so pretty.',
    'm Just think what they must pay for the electricity.',
    'w We’re out together on a summer night, and you’re thinking about the electric bill?',
    'm You’re right. I’m sorry. It’s beautiful.',
    'w That’s better.',
    'm But it must be hundreds of dollars.'] },
  bedtime: { h: [19.5, 24], l: [
    'b I don’t want to go home yet. I’m not tired!',
    'w You fell asleep on the merry-go-round.',
    'b I was only resting my eyes.',
    'w You were snoring, dear.',
    'b That was the horse.'] },
  lastcar: { h: [20.5, 24], in: 'ps', l: [
    'w What time does the last streetcar leave?',
    'm Don’t worry. There’s always another one.',
    'w You said that last summer, and we had to walk home!',
    'm But it was a nice walk.',
    'w It was four miles, and I was wearing new shoes.',
    'm All right, I’ll ask the conductor. But it was a nice walk.'] },
  dime: { in: 'p', l: [
    'b How much money do you have left?',
    'B Ten cents. How much do you have?',
    'b Nothing.',
    'B Then we’ve got five cents each.',
    'b Gee, thanks! What should we ride?'] },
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
  raise: { in: 'ps', h: [12, 24], l: [
    'm I’ve got good news. They made me head clerk today!',
    'w Oh, Frank, that’s wonderful! Do you get more money?',
    'm Three dollars more a week.',
    'w What are you going to do with it all?',
    'm I thought I might ask somebody to marry me.',
    'w Did you? Is it anybody I know?'] },
  bluedress: { in: 'p', l: [
    'w Do you remember the first time you brought me to this park?',
    'm You wore a blue dress, and you wouldn’t go on any of the rides.',
    'w I was afraid.',
    'm And now you want to ride everything twice!',
    'w Now I’m only afraid they’ll close before we’re done.'] },
  iron: { l: [
    'w My sister has a new electric iron. She just plugs it in, and it gets hot.',
    'm What’s wrong with our old one?',
    'w I have to heat it on the stove. In July!',
    'm Is it really that bad?',
    'w You iron the shirts this week, and then you tell me.',
    'm I’ll buy you the electric one.'] },
  typing: { h: [11, 24], l: [
    'w My daughter wants to learn how to use a typewriter, and work in an office.',
    'W What does your husband say?',
    'w He says a girl should stay at home until she’s married.',
    'W And what do you say?',
    'w I paid for her lessons this morning.'] },
  feathers: { l: [
    'w That was a lovely hat you wore to church on Sunday.',
    'W Thank you! I made it myself. The feathers are from our own rooster.',
    'w Doesn’t he miss them?',
    'W No. We ate him.'] },
  frog: { in: 'p', l: [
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
    'm I’d like to see your grandmother do that.'] },
  cannery: { h: [9, 17.5], l: [
    'g Papa, why don’t you have to work today?',
    'm The big machine at the cannery broke down, so they sent us all home.',
    'g I hope it breaks down tomorrow, too!',
    'm Then I wouldn’t get paid, and I couldn’t buy you any ice cream.',
    'g Then I hope they fix it.'] },
  nextdoor: { l: [
    'g When we’re grown up, let’s live next door to each other.',
    'G And we’ll have a gate in the fence, so we can visit.',
    'g And I’ll have a dog.',
    'G I’ll have a dog, too. Then they can visit each other.',
    'g And nobody will tell us when to go to bed.'] },
  twins: { in: 'p', l: [
    'g Mama said you have to hold my hand.',
    'b I’m not going to hold your hand. Somebody might see me.',
    'g Then I’ll tell her you lost me.',
    'b But you’re not lost. You’re right here!',
    'g I could get lost.',
    'b All right, all right. Give me your hand.'] },
  dollar: { in: 'p', l: [
    'b What would you do if you had a whole dollar?',
    'g I’d buy a pony.',
    'b A pony costs a lot more than a dollar.',
    'g Then I’d ride the merry-go-round all day long. What would you do?',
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
    'g That’s the job I want.'] },
  // "Mary's Lamb", Hartman's play that week: Leander Lamb is afraid of his wife Mary.
  lamb: { in: 'p', h: [11, 21], l: [
    'w What are they playing at the amphitheatre this week?',
    'm A comedy. It’s about a man who’s afraid of his wife.',
    'w Is it any good?',
    'm Everybody says so. She never lets him have the last word.',
    'w Then let’s go. I want to see how she does it.'] },
  // Three thousand seats, free with the ten-cent admission, and a new piece every week since June
  free: { in: 'p', h: [11, 21], l: [
    'w How much does it cost to see the show in the amphitheatre?',
    'W Nothing! It’s free, once you’ve paid at the gate.',
    'w A whole musical comedy, for nothing?',
    'W And there’s a new one every week. I’ve seen three this summer.',
    'w Which one was the best?',
    'W The first one. My husband laughed so loud, the actors stopped and looked at him.'] },
  // The singers of the Tivoli crossed the bay after the fire of 1906 and became the Idora Park Opera Company.
  opera: { at: ['theatre'], r: 20, l: [
    'w I heard my first opera in that theatre, after the earthquake.',
    'm Out here, in an amusement park?',
    'w The big theatres in San Francisco had all burned down. So the singers came over here to us.',
    'm Were they any good?',
    'w We’d lost our home, and for two hours I forgot all about it.'] },
  oldstand: { at: ['stand'], r: 14, l: [
    'w Why doesn’t the band play up there any more?',
    'm They have a bigger band stand now, over by the amphitheatre.',
    'w That’s a pity. I liked to listen here, under the trees.',
    'm I know. This is where I saw you for the first time.',
    'w You were looking at me? I thought you were looking at the drummer!'] },
  // Irving Berlin, 1911
  ragtime: { at: ['band'], r: 22, h: [10.5, 22.5], l: [
    'w I wish the band would play some ragtime.',
    'm They don’t play ragtime. They play marches.',
    'w They could play “Alexander’s Ragtime Band.” Everybody’s singing it!',
    'm That isn’t music for a brass band.',
    'w But it says “band” right in the name!'] },
  drum: { at: ['band'], r: 22, h: [10.5, 22.5], l: [
    'm I used to play the big drum in a band like that one.',
    'M Why did you give it up?',
    'm We had a baby.',
    'M You could practice in the cellar.',
    'm I tried that. I woke up the baby next door, too.'] },
  tuba: { at: ['band'], r: 22, h: [10.5, 22.5], l: [
    'g Papa, what’s that great big horn over there?',
    'm That’s a tuba. It plays the lowest notes.',
    'g Is it hard to play?',
    'm You need an awful lot of breath.',
    'g I have a lot of breath. Mama says I never stop talking.',
    'm Then you’d be very good at the tuba.'] },
  sitdown: { at: ['band', 'amph', 'mall'], r: 30, k: 's', h: [11, 24], l: [
    'w Oh, it’s good to sit down. I’ve been on my feet since five o’clock this morning.',
    'W What were you doing at five o’clock?',
    'w The ironing. I wanted to get it done, so we could come to the park.',
    'W Then put your feet up.',
    'w I’m going to sit right here until somebody carries me home.'] },
  dinner: { at: ['restaurant'], r: 15, l: [
    'w They want seventy-five cents for a dinner in there!',
    'm We only paid ten cents to get into the park.',
    'w It’s a good thing I packed sandwiches.',
    'm What kind of sandwiches?',
    'w Roast beef, with mustard.',
    'm Now I remember why I married you.'] },
  redhot: { at: ['restaurant', [-136, -260.1]], r: 18, l: [
    'g Mama, what’s a red hot? They keep calling it out.',
    'w It’s a hot sausage in a roll.',
    'g Can I have one?',
    'w Yes, you may.',
    'g And will you buy one, too, and give me yours?'] },
  moving: { at: ['pictures'], r: 20, l: [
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
    'w Then I’ll go. But if I scream, you mustn’t laugh.',
    'm If you scream, I’ll scream, too.'] },
  hatpins: { at: ['scenic', 'fig8'], r: 16, l: [
    'w Would you hold my hat while I go on the ride?',
    'm Can’t you pin it on?',
    'w I could. But these hatpins are eight inches long, and sometimes they fly out.',
    'm Couldn’t that hurt somebody?',
    'w Whoever is sitting behind me.',
    'm Give me the hat.'] },
  hands: { at: ['fig8', 'scenic'], r: 24, l: [
    'b Last time I kept both hands up in the air, all the way down!',
    'B You never held on at all?',
    'b Not once.',
    'B But your eyes were shut. I saw you!',
    'b That makes it even harder.'] },
  chain: { at: ['fig8'], r: 18, l: [
    'm What makes those cars go? I don’t see an engine.',
    'M There’s a chain that pulls them up to the top. After that, they just roll down.',
    'm All the way around, without a motor?',
    'M All the way. The chain does all the work.',
    'm I could use a chain like that to get me out of bed in the morning.'] },
  view: { at: ['fig8', 'scenic'], r: 18, l: [
    'm You kept your eyes shut the whole time! You missed the view.',
    'w I don’t care about the view.',
    'm Then why did you want to go on the ride?',
    'w So I could hold on to you.',
    'm Oh. Shall we go again?'] },
  steady: { at: ['race'], r: 14, l: [
    'm Let me drive this time. A racing car needs a steady hand.',
    'w Last time, your steady hand drove us right into the fence!',
    'm That was because another car pushed us.',
    'w There wasn’t any other car on the track.',
    'm All right. You drive, and I’ll wave to the crowd.'] },
  // "Adults 10 cts., children 5 cts.", on the photograph of 1912
  drive: { at: ['race'], r: 16, l: [
    'b Mama, can we drive the little racing cars? Please?',
    'w How much does it cost?',
    'b Five cents for me, and ten cents for you.',
    'w But I’ve never driven an automobile in my life!',
    'b Then it’s time you learned.'] },
  // Fireworks from the mountain on Saturday nights
  volcano: { at: ['slide'], r: 20, l: [
    'b Is it true that this mountain turns into a volcano?',
    'm Every Saturday night. They shoot off fireworks from the top.',
    'b What day is it today?',
    'm Wednesday.',
    'b Can we wait?',
    'm For three days? Your mother would miss us.'] },
  canvas: { at: ['slide'], r: 16, l: [
    'm You know this mountain isn’t real, don’t you? It’s made of wood and canvas.',
    'M Not so loud! My boy thinks he’s climbing a real one.',
    'm Where is he now?',
    'M Up at the top. He’s planting a flag.',
    'm Where did he get a flag?',
    'M It’s my handkerchief.'] },
  mat: { at: ['slide'], r: 16, l: [
    'w How do you get down from the top of that mountain?',
    'm You sit on a mat, and you slide all the way around it.',
    'w In a long skirt?',
    'm Ladies do it all day long.',
    'w All right, I’ll try it. But you go first.',
    'm Why me?',
    'w So I’ll have something soft to land on.'] },
  // Hobble skirts
  skirt: { at: ['whirl'], r: 14, l: [
    'w I’m glad I didn’t wear my new skirt today. You have to sit on the floor in there!',
    'W Your new skirt is so narrow, you can hardly walk in it.',
    'w It’s the latest fashion. They’re all wearing them in Paris.',
    'W But how do you get up the steps of a streetcar?',
    'w The conductor lifts me up. I don’t mind at all.'] },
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
  bell: { at: [[-132.9, -248.3]], r: 12, l: [
    'w Can you hit it so hard that the bell rings?',
    'm When I was younger, I rang it every time.',
    'w Then show me!',
    'm I’m a little out of practice.',
    'w You don’t have to. I like you just the way you are.',
    'm Hold my coat.'] },
  wet: { at: ['rapids'], r: 16, l: [
    'w Do we get wet in those boats?',
    'm Only if you sit in the front.',
    'w Then you sit in the front.',
    'm But I’m wearing my good suit!',
    'w And I’m wearing my good dress.',
    'm Let’s go and look for the merry-go-round.'] },
  cigar: { at: ['rapids'], r: 16, l: [
    'm They pump the water up to the top, and then it runs down again. It’s the same water all day.',
    'M How can you tell?',
    'm I dropped my cigar in it an hour ago.',
    'M And?',
    'm It’s come past here four times.'] },
  tub: { at: ['tickler'], r: 16, l: [
    'm You sit in a round tub with strangers, and it bumps and spins all the way down the hill.',
    'w Why would anybody want to do that?',
    'm It’s a good way to meet people. You all fall on top of each other!',
    'w I can meet people sitting still.',
    'm Come on. Just once.',
    'w Well, if anybody falls on me, it had better be you.'] },
  outside: { at: ['mgr'], r: 20, l: [
    'b I want a horse on the outside. Those go faster.',
    'm They all go around together, son.',
    'b But the outside ones have farther to go, so they have to go faster.',
    'm Did you learn that in school?',
    'b No. I’ve tried them all.'] },
  // The organ plays two songs.
  organ: { at: ['mgr'], r: 16, l: [
    'm That organ only knows two songs. I’ve heard them both ten times now!',
    'w Then why don’t you go for a walk?',
    'm I can’t. I promised Alice I’d wave to her every time she comes around.',
    'w How many rides has she had?',
    'm Eight. There she is! Hello, Alice!'] },
  tooold: { at: ['mgr'], r: 16, h: [9, 17], l: [
    'm I’m too old to ride on a merry-go-round.',
    'w Nobody is too old for a merry-go-round.',
    'm What if somebody from the office sees me?',
    'w Then he isn’t at the office, either.'] },
  edward: { at: ['swing'], r: 26, l: [
    'w Which one of those boats is your Edward in?',
    'W The one with all the screaming.',
    'w Is he frightened?',
    'W No, he’s having a wonderful time. He screamed just like that at his birthday party.',
    'w How old is he?',
    'W Thirty-four.'] },
  boats: { at: ['swing'], r: 22, l: [
    'b Papa, why do the boats swing out when it goes around?',
    'm Because they’re going so fast. They want to fly away, but the cables hold them.',
    'b What if a cable broke?',
    'm It won’t. It’s made of steel.',
    'b But what if it did?',
    'm Then you’d fly all the way home, right through your bedroom window.'] },
  aviator: { at: ['flying', 'balloon'], r: 26, l: [
    'm Someday I’m going to have my own flying machine.',
    'w Good heavens! What’s wrong with the streetcar?',
    'm You can’t see the whole world from a streetcar.',
    'w You’ll break your neck!',
    'm I’ll wave to you every time I fly over our house.',
    'w Then I’ll hang out the big tablecloth, so you can find it.'] },
  cable: { at: ['balloon'], r: 34, l: [
    'm That balloon goes up three hundred feet. They say you can see all the way to the ocean!',
    'w What keeps it from flying away?',
    'm It’s tied to the ground with a steel cable.',
    'w Just one?',
    'm One is enough.',
    'w Then you go up, and I’ll stay here and watch the cable.'] },
  // Baldwin's California Arrow flew a circle from this park on August 3, 1904, the first such flight in the country.
  airship: { at: ['balloon', 'flying', 'race'], r: 30, l: [
    'm Eight years ago, I saw an airship take off, right from this park!',
    'M Where did it go?',
    'm Around in a circle, and back again. Nobody in the whole country had ever done that before!',
    'M Around in a circle? The merry-go-round does that all day long.'] },
  schooner: { at: ['schooner'], r: 26, l: [
    'g Did Grandma really come to California in a covered wagon?',
    'w She did, all the way from Missouri. It took her five months.',
    'g Was it fun?',
    'w Not very much. The wagon was too heavy, so she had to leave her rocking chair in the desert.',
    'g Is it still there?',
    'w I suppose it is.',
    'g Then let’s go and get it for her!'] },
  plains: { at: ['schooner'], r: 20, l: [
    'w My mother crossed the plains in a wagon like that one, when she was six years old.',
    'm And now people pay to do it for fun.',
    'w She’s in there right now. It’s her third time today.',
    'm What does she say about it?',
    'w She says the real one was slower, and nobody sold lemonade.'] },
  // The bear on the state flag, 1911. Almost no grizzlies were left in California.
  bear: { at: ['bears'], r: 14, l: [
    'w That’s the same bear that’s on the California flag, isn’t it?',
    'm It’s the same kind. Those are grizzly bears.',
    'w Are there any left in the mountains?',
    'm Hardly any. People shot nearly all of them.',
    'w What a shame. First they shoot them all, and then they put one on the flag.'] },
  lunch: { at: ['bears'], r: 19, l: [
    'b Would that bear eat a boy?',
    'B Not if he’s already had his lunch.',
    'b Has he had his lunch?',
    'B I don’t know. Go and ask him.',
    'b You ask him. I’m staying behind you.'] },
  otto: { at: ['monkeys'], r: 14, l: [
    'g That monkey looks just like Uncle Otto!',
    'w Hush! That isn’t a nice thing to say.',
    'g But look at his eyebrows!',
    'w Well, perhaps a little, around the eyebrows.',
    'g Can we bring Uncle Otto here, so he can see?',
    'w No, we cannot.'] },
  supper: { at: ['monkeys'], r: 14, l: [
    'w I could watch these monkeys all day long.',
    'm What do you like so much about them?',
    'w They never ask me what’s for supper.',
    'm What is for supper?'] },
  canary: { at: ['marzella'], r: 12, l: [
    'w How does that lady get her birds to do what she says?',
    'm With a lot of patience, I suppose. And a lot of sunflower seeds.',
    'w Do you think we could teach our canary a trick?',
    'm Our canary won’t even sing.',
    'w Maybe he’s waiting for an audience.'] },
  // The banner promises that Prince Randion shaves himself.
  shave: { at: ['sideshow'], r: 13, l: [
    'm The sign says Prince Randion has no arms and no legs, and he shaves himself!',
    'M I have two hands, and I cut myself every morning.',
    'm Then let’s go in. You can ask him how he does it.'] },
  serpentina: { at: ['sideshow'], r: 13, l: [
    'w Who is this Serpentina? Is she supposed to be a snake?',
    'm There’s only one way to find out. It costs a dime.',
    'w What if it’s only a girl in a costume?',
    'm Then I hope it’s a good costume.',
    'w If she hisses, I’m leaving.'] },
  prize: { at: [[-20.8, -288]], r: 25, l: [
    'w How much money have you spent on that ball-throwing game?',
    'm Forty cents. But I’m going to win you that toy bear!',
    'w You could buy me one like that in any store for twenty-five cents.',
    'm That isn’t the same as winning it.',
    'w Then give me the ball. I’ll win it for you!'] },
  portrait: { at: [[-134.1, -266.6]], r: 17, l: [
    'w Let’s have our picture taken together. I want to send one to my mother.',
    'm She’s never met me. What did you tell her about me?',
    'w That you’re kind, and handsome, and tall.',
    'm But I’m not tall!',
    'w I know. That’s why we’re both going to sit down.'] },
  crazy: { at: [[-131, -278]], r: 14, l: [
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
  pinboy: { at: [[-132.4, -275]], r: 26, l: [
    'm Have you seen the new bowling alley? The pins stand up again all by themselves!',
    'M Nobody has to set them up?',
    'm Nobody. You just pull a handle.',
    'M When I was a boy, that was my job. I set up pins every night until midnight.',
    'm When did you sleep?',
    'M In school.'] },
  seer: { at: ['arcade'], r: 18, l: [
    'w Let’s go into the Penny Arcade. There’s a machine that tells your fortune!',
    'W Have you tried it?',
    'w Yes, last week. It said I was going to meet a handsome man.',
    'W And did you?',
    'w No. I’m going back to complain.'] },
  skate: { at: ['rink'], r: 16, l: [
    'w You told me you knew how to skate!',
    'm I do know how to skate. I just don’t know how to stop.',
    'w Then how did you stop last time?',
    'm I grabbed hold of the first man I came to.',
    'w Was he angry?',
    'm Not until we both fell down.'] },
  bigrink: { at: ['rink'], r: 24, l: [
    'm They say this is the biggest skating rink in California.',
    'M How big is it?',
    'm You could put ten houses in there, all under one roof.',
    'M I wouldn’t want to sweep it.'] },
  pavilion: { at: ['fountain'], r: 10, l: [
    'm There you are! I’ve been waiting at this pavilion for half an hour.',
    'w So have I! Where were you?',
    'm I was standing on the other side.',
    'w Why didn’t you walk around and look for me?',
    'm Because you told me not to move.'] },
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
    'm Well, you’d know where to find me.'] },
  // Minnie Jackson designed and built the church at 24, and it was dedicated in January 1908.
  church: { at: ['church'], r: 40, l: [
    'w Did you know a woman built this church? Her name is Minnie Jackson.',
    'W Do you mean she drew the plans?',
    'w She drew the plans, and then she told the carpenters what to do. At twenty-four!',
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
    'B I wanted to make sure it’s still closed.'] },
  // Rose Poirier divided the farm into lots in 1905.
  farm: { at: ['farm', 'oldfarm'], r: 30, l: [
    'm Ten years ago, all these streets were one big farm.',
    'M Is that so? What happened to it?',
    'm The old lady who owned it divided it up, and sold it for houses.',
    'M So that’s why my tomatoes grow so well!'] },
  // The first house of 1852: one room of redwood without a window
  window: { at: ['oldfarm'], r: 24, l: [
    'g Why doesn’t that little old house have any windows?',
    'w A farmer built it sixty years ago. There was nobody out here to sell him any glass.',
    'g Wasn’t it dark inside?',
    'w I expect he left the door open.',
    'g What if it rained?',
    'w Then it was dark.'] },
  horses: { at: ['temporary', 'firehouse'], r: 40, in: 's', l: [
    'b When the fire bell rings, the horses come out of their stalls, and nobody has to tell them!',
    'B How do they know what to do?',
    'b They just know. They run and stand in front of the fire engine.',
    'B And then what?',
    'b The harness drops down on them from the ceiling, and off they go!',
    'B I wish I could get dressed that fast.'] },
  coal: { at: ['coal'], r: 36, l: [
    'm What are you buying coal for? It’s the middle of July!',
    'M That’s the best time to buy it.',
    'm But nobody needs coal in July!',
    'M That’s why it’s so cheap.'] },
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
    'm But these are still good! I’ve only had them four years.',
    'w They squeak. When you come home late, they wake up the whole house.',
    'm I could take them off at the door.',
    'w Or you could come home earlier.'] },
  soda: { at: ['druggist'], r: 24, in: 'ps', h: [10.5, 22], l: [
    'm I went to the drugstore this morning to get something for my headache.',
    'w What did the druggist give you?',
    'm A chocolate soda.',
    'w A chocolate soda isn’t medicine!',
    'm I know. But the headache is gone.'] },
  // ---- in the cars ----------------------------------------------------------------------------------
  bellcord: { in: 'c', l: [
    'b Can I pull the cord and ring the bell, Mama?',
    'w Only when we get to our stop.',
    'b When do we get to our stop?',
    'w Not for a long time.',
    'b Can’t we get off sooner?'] },
  newcar: { in: 'c', l: [
    'w Is this one of the new streetcars? It rides so smoothly.',
    'm It is. It’s only a year old, and it came all the way from St. Louis.',
    'w How do you know these things?',
    'm I talk to the motorman every morning.',
    'w So that’s why the streetcar is always late!'] },
  late: { in: 'c', l: [
    'w I’m going to be late! This streetcar stops at every corner.',
    'W Where do you have to be?',
    'w At the dentist.',
    'W Then why are you in such a hurry?',
    'w You’re right. I hope it stops at every corner.'] },
  fender: { in: 'c', l: [
    'g Papa, why does the streetcar have a net on the front?',
    'm That’s in case somebody falls down on the tracks. The net picks him up.',
    'g Did it ever pick anybody up?',
    'm Once it picked up a dog. He rode all the way to the end of the line.',
    'g Did he have to pay?'] },

  // ---- more from the papers of that July ----------------------------------------------------------------
  // Casey Jones, three years old, stolen at Chicago; every organ grinder's monkey in the city was being looked over: SFC19120715.2.49.10
  casey: { at: ['monkeys'], r: 24, in: 'c', l: [
    'm Somebody in Chicago has stolen a monkey! His name is Casey Jones, and he’s worth five hundred dollars.',
    'w Five hundred dollars for a monkey? What can he do?',
    'm Everything but talk. The owner will pay a hundred dollars to get him back, no questions asked.',
    'w How will they ever find him?',
    'm They’re looking at every organ grinder’s monkey in town.',
    'w And how do they know which one is Casey Jones?',
    'm They call his name, and see who tips his hat.'] },
  // Two hundred prize cats shaved by a barber in the heat, and then came a cold snap: SFC19120717.2.4
  angora: { l: [
    'w They’ve been shaving cats in Chicago! It was so hot that people took them to a barber.',
    'W Shaving cats? What kind of cats?',
    'w The expensive kind, Persians and Angoras. Two hundred of them in one week!',
    'W The poor things. But at least they’re cool now.',
    'w They’re freezing! It turned cold right afterwards. Now they lie in blankets and drink hot milk.',
    'W Blankets and hot milk! My husband would shave his own head for that.'] },
  // The hat with a slit for a purse, and what the chief of police at Chicago said of it: SFC19120716.2.113
  hatpurse: { l: [
    'w Somebody has made a hat that no pickpocket can rob. There’s a little slit in it for your purse.',
    'W You carry your money on your head?',
    'w The chief of police in Chicago says it’s a fine idea.',
    'W But what if a thief takes the whole hat?',
    'w He’d have to pull out your hatpins first. And then you could stick him with one.',
    'W Then I don’t need the hat. I’ve already got the hatpins.'] },
  // Samuel Hubbard Jr. wanted life-size dinosaurs of cement in the park for the fair of 1915: SFC19120714.2.132.4
  dinosaur: { at: ['bears'], r: 20, in: 'ps', l: [
    'b There’s a man who wants to put dinosaurs in Golden Gate Park!',
    'm Dinosaurs? They’ve been dead for millions of years, son.',
    'b Not real ones. They’d be made of cement, as big as life, and they’d stand there in the trees!',
    'm What for?',
    'b For the world’s fair.',
    'm I wouldn’t want to be the gardener who comes around the corner and meets one.',
    'b Can we go and see them?',
    'm If they ever build them. The fair is still three years away.',
    'b That’s all right. They’ve waited longer than that.'] },
  // Fancy skating at the Coliseum rink, San Francisco: the men's finals July 16, the women's July 19: SFC19120716.2.153
  contest: { at: ['rink'], r: 24, l: [
    'w There’s a fancy skating contest at the Coliseum rink in San Francisco. The ladies skate on Friday.',
    'm What do they have to do?',
    'w The grapevine, the Dutch roll, the cakewalk, and a whole lot of it backward.',
    'm Backward! I’m happy if I can do it forward.',
    'w I was thinking of trying it myself.',
    'm You? You’ve only been skating for three weeks!',
    'w I know. But I’m very good at going backward. I can’t seem to stop.'] },
  // The captain of the liner Korea and a young lady from Honolulu, who goes to school at Mills: SFC19120716.2.96.2
  kick: { l: [
    'w The captain of an ocean liner stopped a young lady from dancing the Texas Tommy!',
    'W What was wrong with it?',
    'w He said she was too young for it, and she kicked too high.',
    'W And what did she say to that?',
    'w The paper doesn’t say. But it says she pitches a curve ball, and she’s won medals for diving.',
    'W Then he’s lucky he didn’t end up in the ocean.'] },
  // Auto polo at Wichita, Friday, July 19: SFC19120717.2.93.17
  autopolo: { at: ['race'], r: 24, in: 'ps', l: [
    'b On Friday, they’re going to play polo with automobiles! Out in Kansas!',
    'B How can you play polo with an automobile?',
    'b One man drives, and the other one leans out and hits the ball with a mallet.',
    'B What if they run into each other?',
    'b That’s the best part.',
    'B Do you think your father would let us have his automobile?',
    'b He won’t even let us have his hammer.'] },
  // Gasoline may give out, and electric automobiles are the thing to come: SFC19120715.2.87
  gasoline: { at: ['race'], r: 20, in: 'sc', l: [
    'm It says in the paper that the world might run out of gasoline.',
    'M Already? I only bought my automobile in May!',
    'm They say that someday we’ll all be driving electric ones.',
    'M And where would I get electricity, halfway to San Jose?',
    'm I suppose there’d be a place where you stop and charge it up again.',
    'M How long would that take?',
    'm A couple of hours, maybe.',
    'M And what am I supposed to do all that time?',
    'm Have lunch.'] },
  // A steeplejack who was walking around the world, and his camera: SFC19120714.2.135.5.7
  vesuvius: { at: ['slide'], r: 24, l: [
    'm An American had himself let down into Mount Vesuvius on a rope, to take photographs!',
    'M Into a real volcano? Did he get out again?',
    'm He did. And now he’s walking around the world, looking for more of them.',
    'M Somebody should tell him about this one. It’s got a slide.'] },
  // 177 feet high and 14 1/2 out of line: SFC19120714.2.119
  pisa: { at: [[-131, -278]], r: 16, in: 'ps', l: [
    'm The Leaning Tower of Pisa is leaning more than it used to.',
    'w Is it going to fall down?',
    'm Some experts went to look at it. They say there’s no danger, for now.',
    'w How far does it lean?',
    'm More than fourteen feet!',
    'w I’m not worried. The shelf you put up in our kitchen leans worse than that, and it’s still there.'] },
  // San Mateo, July 16: SFC19120717.2.85
  mindreader: { at: ['arcade'], r: 24, in: 's', l: [
    'w A mind reader walked into a hairdresser’s shop in San Mateo and began to make mysterious signs.',
    'W How frightening! What did they do?',
    'w The two sisters who own the shop ran out screaming, right into the arms of the chief of police!',
    'W You’d think a mind reader would have seen that coming.'] },
  // Captain Van Tassell's balloon from Lakeview Park, July 4, with a lighter man than the captain: SFC19120705.2.9, SJMN19120706.2.29
  emptyballoon: { at: ['balloon'], r: 36, in: 'c', l: [
    'm On the Fourth of July, a balloon came down near Santa Clara, and there was nobody in it!',
    'w Nobody? Where did it come from?',
    'm From here in Oakland. All they found was a knife, some sand, and a pair of ladies’ shoes.',
    'w How awful! What happened to the balloonist?',
    'm Not a thing. He’d landed in the hills and climbed out, and the balloon went on without him.',
    'w Thank goodness. And whose shoes were they?',
    'm I’ll bet he’s been asked that at home, too.'] },
  // Wolgast and Rivers at Vernon, July 4: SFC19120705.2.89
  knockout: { l: [
    'm At the big prizefight on the Fourth of July, the two fighters knocked each other down, both at once!',
    'M Both of them? Then who won?',
    'm The referee helped one of them up, and while he was doing it, he counted out the other one.',
    'M What did the crowd do?',
    'm They hissed. For ten minutes, nobody knew who the winner was.',
    'M Ten minutes! I’d have asked for my money back after five.'] },
  // A young mechanic and his wife took the 6:20 boat to Oakland and set out, with a sign for the fair on his back: SFC19120705.2.18
  onfoot: { l: [
    'w A young couple from San Francisco is walking all the way to New York and back!',
    'W On foot? How long will that take?',
    'w They want to be home in time for the world’s fair. That’s three years from now.',
    'W I couldn’t do it.',
    'w You couldn’t walk that far?',
    'W I couldn’t be alone with my husband for three years.'] },
  // The farm at 4330 East 14th Street and the tax board: SFC19120711.2.109.16
  ostrich: { l: [
    'm The ostrich farm over on East Fourteenth Street doesn’t want to pay its taxes.',
    'w I didn’t know there was an ostrich farm in Oakland!',
    'm Sixty-seven birds! The city says they’re worth seven thousand dollars. The manager says half.',
    'w How do you find out what an ostrich is worth?',
    'm You’d have to ask a lady what she pays for the feathers.',
    'w Don’t ask me. I’ve got two on my best hat, and you still haven’t seen the bill.'] },
  // Squatters on the Alameda shore and the man who had bought the land: SFC19120716.2.81.12
  cabbage: { l: [
    'm They held a funeral over in Alameda, and the dead man had a cabbage for a head!',
    'M A cabbage? Who was it supposed to be?',
    'm The new owner of the land. He put up a fence, to get rid of the people who were living on it.',
    'M And what did they do?',
    'm They cut down the fence, and then they buried a dummy of him.',
    'M Did it look like him?',
    'm I’m told the cabbage did.'] },
  // A teamster and a San Leandro car: SFC19120705.2.72.2
  sitsup: { l: [
    'm A streetcar hit a wagon driver, out on the San Leandro line, and the doctor said he was dying.',
    'w How terrible!',
    'm They carried him to the hospital and laid him on the table. And then he sat up and asked to go home!',
    'w What did the doctor say to that?',
    'm I don’t know. But I wouldn’t pay him.'] },
  // Chicago, July 16: SFC19120717.2.13
  bankbook: { l: [
    'w A girl in Chicago married a rich old man. A week later, she found out he wasn’t rich at all!',
    'W But didn’t he show her his bankbook?',
    'w It was a fake. And the house he’d promised her was an empty lot.',
    'W What’s she going to do now?',
    'w She’ll marry again. But the next one has to prove he isn’t over thirty.',
    'W A man of thirty won’t have any money, either.',
    'w No. But he can carry the groceries.'] },
  // Reno, July 15: SFC19120716.2.119
  lodge: { l: [
    'w A woman up in Reno got a divorce because her husband stayed out all night.',
    'W I don’t blame her.',
    'w That wasn’t even the worst of it. When he came home, he told her all about it!',
    'W My husband always says he was at his lodge.',
    'w So does mine. It must be a very big lodge.'] },
  // Turkish toweling: SFC19120715.2.49.2
  towels: { l: [
    'w Do you know what the ladies are wearing this summer? Suits made of Turkish toweling!',
    'W You mean like a bath towel?',
    'w Exactly like a bath towel. It’s the very latest thing.',
    'W Well! I’ve got six of them at home.',
    'w Six suits?',
    'W Six towels.'] },
  // The high school at Pasadena: SFC19120716.2.81.10
  lunchmoney: { l: [
    'm At a high school in Pasadena, the pupils spent all their lunch money on candy and ice cream.',
    'b Every day?',
    'm Every day. So now the school board has put a stop to it.',
    'b That isn’t fair!',
    'm And what do you buy with your lunch money?',
    'b Soup.'] },
  // Two brothers, gone since Friday: SFC19120715.2.81.8
  runaways: { l: [
    'b Did you hear about those two boys from Berkeley who ran away to see the world?',
    'B How far did they get?',
    'b Nobody knows. They left on Friday, and nobody’s found them yet.',
    'B If I ran away, I’d go to China.',
    'b What would you take with you?',
    'B My dog, and a pie.',
    'b And when would you come home?',
    'B When the pie was gone.'] },
  // Ashby and Telegraph avenues, July 4: SFC19120705.2.74.7
  treefall: { l: [
    'b A boy in Berkeley fell fifteen feet out of a tree, and he landed right on his head!',
    'g Was he hurt?',
    'b Not a bit.',
    'g What about the sidewalk?'] },
  // The children of the North Beach playground had Columbus, Captain John Smith and Washington in their play: SFC19120705.2.11. Washington was with the army and signed nothing.
  columbus: { at: ['play'], r: 24, in: 'ps', l: [
    'g What did you do on the Fourth of July?',
    'G We put on a play. First Columbus landed, and then Washington signed the Declaration of Independence.',
    'g But George Washington never signed it! That was Thomas Jefferson.',
    'G I know. But the boy who was Jefferson had the measles.'] },
  // The first woman to be the orator of the day in Golden Gate Park, in the same story. From 1776 to 1912 it was 136 years.
  orator: { l: [
    'w On the Fourth of July, a woman gave the big speech in Golden Gate Park. It was the first time ever!',
    'm How long did it take?',
    'w A hundred and thirty-six years.',
    'm I meant the speech.'] },
  // Teddy Bear, a mile in 2:10 1/2 at the stadium in Golden Gate Park, July 4: SFC19120705.2.101
  teddybear: { l: [
    'b There’s a racehorse called Teddy Bear! He can go a mile in two minutes and ten seconds.',
    'm That’s faster than a streetcar.',
    'b Could we get a horse like that, to take me to school?',
    'm We could. Then you’d be there before the bell every morning.',
    'b Oh. I think I’d rather walk.'] },
  // American athletes played baseball for the Swedes at Stockholm, July 16, East 6, West 3: SFC19120717.2.94.6
  umpire: { l: [
    'm Our athletes in Sweden played a game of baseball yesterday, just to show the Swedes how it’s done.',
    'M What did the Swedes think of it?',
    'm I hear they were very polite. They clapped for both sides, and for the umpire.',
    'M For the umpire? Then nobody’s explained the game to them yet.'] },
  // SFC19120716.2.98.10
  thirteenth: { l: [
    'm There’s a pitcher up in Spokane who won twelve games in a row!',
    'M Twelve! And how did he do in the thirteenth?',
    'm He lost it.',
    'M He should have called it the fourteenth.'] },
  // SFC19120714.2.136.17
  channel: { l: [
    'w There’s a girl from Boston who’s going to swim across the English Channel. Her name is Rose Pitonof.',
    'm All the way from England to France? That’s more than twenty miles!',
    'w She thinks she can do it.',
    'm But there’s a boat that goes across.',
    'w Anybody can take the boat.'] },
  // SFC19120705.2.5
  honest: { l: [
    'm A farmer near Tracy found a suitcase full of diamonds, and a bankbook for nineteen thousand dollars!',
    'M What did he do with it?',
    'm He wrote to the bank, so they could find the owner.',
    'M There’s an honest man for you. I’d have done the same.',
    'm Would you, really?',
    'M Yes. But I’d have written very slowly.'] },
  // SFC19120705.2.20
  octopus: { l: [
    'w It says in the paper that somebody stole eight pairs of shoes.',
    'b Maybe it was an octopus!',
    'w An octopus only has eight arms, dear.',
    'b Then there were two of them.'] },
  // Grays Harbor, Washington: SFC19120716.2.115
  locomotive: { l: [
    'b A locomotive fell into the ocean, up in Washington!',
    'B Were there any people on it?',
    'b Eleven men. But they fished every one of them out.',
    'B What about the locomotive?',
    'b I guess it’s still down there.',
    'B I’d like to see the face of the fish that finds it.'] },
  // Duke Kahanamoku won the 100 meters at Stockholm on July 10, 1912: https://en.wikipedia.org/wiki/Duke_Kahanamoku
  duke: { l: [
    'b The fastest swimmer in the world comes from Honolulu. His name is Duke Kahanamoku!',
    'g Is he a real duke?',
    'b No. That’s just his first name.',
    'g Then why didn’t anybody name me Princess?'] },
  // New Mexico and Arizona came in that winter, and the flag had 48 stars from July 4, 1912: https://www.crwflags.com/fotw/flags/us-1912.html
  stars: { l: [
    'b There are two new stars on the flag!',
    'm That’s right, since the Fourth of July. One is for New Mexico, and one is for Arizona.',
    'b How many are there now?',
    'm Forty-eight, in six rows of eight.',
    'b And what if Alaska wants one, too?',
    'm There’s no room left. They’d have to sew it on the back.'] },
  // Jack and Charmian London left Baltimore in the Dirigo on March 2 and came to Seattle on July 26, 1912: https://jacklondonpark.com/wp-content/uploads/2026/04/Jack-Londons-Adventures.pdf
  london: { l: [
    'w Jack London is sailing around Cape Horn, all the way from Baltimore to Seattle!',
    'W The writer? He used to live right here in Oakland!',
    'w He’s been at sea since March, and his wife is with him.',
    'W Five months on a sailing ship! What do they do all day?',
    'w He writes, and she copies it all out on the typewriter.',
    'W So she’s the one who’s working.'] },
  // Wilbur Wright died of typhoid fever on May 30, 1912: https://en.wikipedia.org/wiki/Wright_brothers
  wilbur: { at: ['flying', 'balloon'], r: 30, l: [
    'b What happened to the man who invented the flying machine? Did he fall down?',
    'm Wilbur Wright? No, son. He died at home in his bed this spring, of a fever.',
    'b After all that flying?',
    'm After all that flying.',
    'b Then flying is safer than going to bed!'] },
  // “Queen Elizabeth” was first shown in New York on July 12, 1912: https://en.wikipedia.org/wiki/Les_Amours_de_la_reine_%C3%89lisabeth
  bernhardt: { at: ['pictures', 'theatre'], r: 22, l: [
    'w They’ve made a moving picture with Sarah Bernhardt, the great actress. It lasts almost an hour!',
    'm A whole hour? Nobody’s going to sit still for that long.',
    'w You said that about the telephone, too. Nobody would ever want one.',
    'm I still don’t. You’re the one who’s on it all morning.'] },

  // ---- before their time, and after the fire --------------------------------------------------------------
  // South of Market Street, the fire took the houses on the first day, April 18, 1906; the ferries ran all night.
  quake: { k: 'sn', in: 'ps', l: [
    'w Where were you when the earthquake came?',
    'W In San Francisco. We lived on Howard Street, up on the third floor.',
    'w Good heavens! How did you get out?',
    'W Down the stairs, in our nightgowns. My mother carried the clock, and I carried the cat.',
    'w What about your money?',
    'W We left it in the drawer! You don’t think. You just take what you love.',
    'w And then came the fire.',
    'W By evening, our whole street was gone. We took the ferry, and the sky was red all the way across.',
    'w And you’ve been in Oakland ever since.',
    'W We only meant to stay for a week. That was six years ago.',
    'w Do you still have the clock?',
    'W We do. And the cat, too. She likes it better here. There are more birds.'] },
  // 66,960 people in 1900, 150,174 in 1910: https://census.bayareametro.gov/historical-data/1860-1940/oakland
  newcomers: { in: 'p', l: [
    'm There are twice as many people in Oakland now as there were ten years ago.',
    'w Where did they all come from?',
    'm A good many of them came over after the big fire in San Francisco.',
    'w And today they’ve all come to the park.'] },
  // Norton I, who died in 1880. He ordered a bridge in 1872, more than once; it was opened in 1936: https://emperornortontrust.org/bridge/proclamations, https://en.wikipedia.org/wiki/Emperor_Norton
  norton: { l: [
    'm When I was a boy, a man in San Francisco called himself the Emperor of the United States!',
    'b Did they lock him up?',
    'm No! The policemen saluted him. He printed his own money, and some of the restaurants even took it.',
    'b What did he do all day?',
    'm He gave orders. Once, he ordered them to build a bridge all the way across the bay.',
    'b Across the whole bay? He must have been crazy!',
    'm That’s what everybody said.'] },
  fortyniner: { l: [
    'm My grandfather came to California in 1849, to look for gold.',
    'M Did he find any?',
    'm Not an ounce. So he opened a store, and sold shovels to everybody else.',
    'M Then he found it after all.'] },
  // The balloon of Joseph Randall, June 21, 1908: SFC19080622.2.26
  roof: { at: ['theatre', 'balloon'], r: 26, l: [
    'm Four years ago, a burning balloon came down on the roof of the park’s theatre!',
    'w Was there anybody in it?',
    'm Not in it. There was a man hanging under it by his knees, doing tricks.',
    'w Good heavens! What happened to him?',
    'm He only got a few bruises. It was his third accident in three weeks.',
    'w Then why did he keep on doing it?',
    'm I expect he liked the view.'] },
  // The Bickett family, five on the trapeze, May 1909: SFC19090502.2.61.7
  trapeze: { in: 'p', l: [
    'g Mama, have you ever seen somebody on a flying trapeze?',
    'w Yes, right here in the park, three years ago. It was a whole family! There were five of them.',
    'g Did they really fly through the air?',
    'w They did, from one swing to the other.',
    'g Could you do that?',
    'w I get dizzy when I stand on a kitchen chair.'] },
  // Giuseppe Creatore's band played here for six weeks, until May 19, 1912: SFC19120506.2.104.11. How he conducted: https://en.wikipedia.org/wiki/Giuseppe_Creatore
  creatore: { at: ['band'], r: 24, h: [10.5, 19.4], l: [
    'm You should have been here in May, for Creatore’s band. He waves his arms, and his hair flies about!',
    'w Does that make the music any better?',
    'm I couldn’t tell you. I was watching the hair.'] },
  // Ferris Hartman lived at 595 59th Street, a few blocks from the park.
  hartman: { at: ['amph', 'band', 'theatre'], r: 26, in: 'c', l: [
    'w I met Mr. Hartman this morning! He’s the man who plays the husband in the show at the park.',
    'W Is he as funny as he is on the stage?',
    'w I didn’t find out. I stepped on his foot.',
    'W Oh, no! Did he mind?',
    'w He was very nice about it. But he did limp a little.'] },
  // What Hartman says when he is asked whether he is the master here: a review of “Mary's Lamb”, LAH19101017.2.84
  deckhand: { in: 'p', h: [20.4, 24], l: [
    'w You laughed louder than anybody else at the show.',
    'm They asked the husband if he’s the master of the house, and he said he’s an “assistant deckhand”!',
    'w And you thought that was funny?',
    'm I did. Some poor fellows are really like that, you know.',
    'w I know. Button your coat, dear.',
    'm Yes, dear.'] },

  // ---- with the men who work here --------------------------------------------------------------------------
  dizzy: { at: ['mgr'], r: 24, l: [
    'g I asked the merry-go-round man which horse is the fastest.',
    'w What did he say?',
    'g They all run the same.',
    'w And which one does he ride himself?',
    'g None of them. He gets dizzy.'] },
  stuck: { at: ['slide'], r: 24, l: [
    'w I asked the man if anybody ever gets stuck on that slide.',
    'm And what did he say?',
    'w It happened once. It was a very large gentleman.',
    'm How did they get him out?',
    'w They sent another one down after him.'] },
  breakfast: { at: ['fig8'], r: 26, l: [
    'b The man at the Figure Eight rides on it every morning, before they open. Somebody has to try it out!',
    'm Isn’t he scared when he goes down the big hill?',
    'b I asked him that. The first time, he thought he was going to die.',
    'm And now?',
    'b Now he thinks about breakfast.'] },
  scream: { k: 'f', go: 'Idora Park', l: [
    'w Does this car go to Idora Park, conductor?',
    'C It does, ma’am. It stops right at the gate.',
    'w How will I know when we’re there?',
    'C You’ll hear it, ma’am. That’s where all the screaming comes from.'] },
  seven: { k: 'f', go: 'Idora Park', with: 'b', l: [
    'w Two for Idora Park, please, conductor.',
    'C Just the one, ma’am. The little fellow rides free, if he’s under five.',
    'w Well, he turned six last week.',
    'C Now, I didn’t hear that, ma’am.',
    'w You’re very kind.',
    'C I’ve got seven of my own. If they had to pay, I’d be working for nothing.'] },
  pockets: { k: 'f', l: [
    'm I’m sorry, conductor. My wife took all the money out of my pockets.',
    'C So does mine, sir. Every night.',
    'm And what do you do about it?',
    'C I ask the passengers for five cents.'] },

  // ---- families, friends and neighbors ---------------------------------------------------------------------
  behind: { k: 'w', l: [
    'm Where’s Charlie? I thought he was walking with you!',
    'w And I thought he was walking with you!',
    'b I’m right here. I’ve been behind you the whole time.',
    'm Why didn’t you say so?',
    'b You told me not to interrupt.'] },
  outvoted: { k: 'w', in: 'p', l: [
    'm Where should we go first? Let’s take a vote.',
    'g The merry-go-round!',
    'w I’m for the merry-go-round, too.',
    'm And I’m for the shooting gallery.',
    'w That’s two to one, dear. The ladies win.',
    'm I knew this would happen when they gave you the vote.'] },
  father: { in: 'ps', l: [
    'm I had a talk with your father this morning.',
    'w You did? What did he say?',
    'm First he asked me how much I earn. Then he asked me how much I’ve saved.',
    'w What did you tell him?',
    'm The truth.',
    'w Oh, no.',
    'm He laughed so hard, he had to sit down. And then he said yes!',
    'w He said yes?',
    'm He said he had even less than that when he married your mother.'] },
  washing: { in: 'ps', l: [
    'w The wind blew my washing over the fence, right into the minister’s garden!',
    'W Oh, dear. All of it?',
    'w Every single piece. And you know what I had on that line.',
    'W What did he do?',
    'w He brought it all back himself. He’d even folded it.',
    'W How will you ever look at him on Sunday?',
    'w I won’t. I’m going to sit behind the tallest hat in the church.'] },
  iceman: { in: 's', h: [8, 19], l: [
    'b The iceman gave me a great big piece of ice!',
    'B Where is it?',
    'b In my pocket.',
    'B So that’s why you’re walking like that!'] },
  capehorn: { at: ['whirl'], r: 16, l: [
    'm I’ve sailed around Cape Horn four times, and I was never seasick once.',
    'M And what about today?',
    'm Today I sat on that spinning floor for one minute.',
    'M How do you feel?',
    'm Give me Cape Horn.'] },
  niagara: { at: ['rapids'], r: 20, l: [
    'm I got married this morning!',
    'M Congratulations! Where are you going for your honeymoon?',
    'm My wife wanted to see Niagara Falls. But that costs a fortune. So I brought her here, to the Rapids.',
    'M Is she disappointed?',
    'm She’s been down nine times. I can’t get her out of the boat.'] },
  baker: { k: 's', in: 'p', h: [11.5, 19], l: [
    'm How can you be out here in the middle of the day? Don’t you have to work?',
    'M I’m a baker. I work all night, and I’m finished at six in the morning.',
    'm Then when do you sleep?',
    'M Usually right here on this bench.'] },
  // Monkeys shell their peanuts.
  shell: { at: ['monkeys'], r: 16, l: [
    'w I gave that monkey a peanut, and he gave it back to me!',
    'm Maybe he wasn’t hungry.',
    'w He was. He only gave me back the shell.'] },
};

/** A few words from people whom the visitor walks past: two lines, and that is all there is to it. The same fields as above. */
export const PASSING = {
  first: { in: 'p', k: 'w', l: ['m Where would you like to go first?', 'w Anywhere I can sit down.'] },
  hungry: { in: 'p', l: ['m Are you hungry?', 'w Not yet. Let’s go on a ride first.'] },
  slower: { in: 'ps', k: 'wt', l: ['w Don’t walk so fast! I can’t keep up in these shoes.', 'm I’m sorry. Take my arm.'] },
  fine: { in: 'p', h: [8, 17.5], l: ['m Isn’t this a beautiful day?', 'w It’s perfect. I’m so glad we came.'] },
  stay: { in: 'p', l: ['w How long can we stay?', 'm Until they turn out the lights.'] },
  money: { in: 'p', l: ['m How much money do we have left?', 'w Enough for two more rides, or for supper.'] },
  again: { in: 'p', k: 'wn', l: ['w That was wonderful! Can we do it again?', 'm Let me catch my breath first.'] },
  fall: { in: 'p', l: ['m Do you know how to roller-skate?', 'w No. But I know how to fall down.'] },
  sunday: { in: 'p', h: [11, 22], l: ['w I’ve never seen so many people in one place!', 'm And it isn’t even Sunday.'] },
  smell: { in: 'p', l: ['m Do you smell popcorn?', 'w I do now. Come on!'] },
  hand: { in: 'p', k: 'w', l: ['m May I hold your hand?', 'w I was hoping you’d ask.'] },
  lastride: { in: 'p', h: [20.5, 24], l: ['w It’s getting late. We really should go home.', 'm Just one more ride. Then we’ll go.'] },
  hurry: { in: 's', l: ['w Hurry up! We’ll miss the streetcar.', 'm There’ll be another one in ten minutes.'] },
  door: { in: 'ps', l: ['m Did you lock the front door?', 'w I thought you did!'] },
  letter: { in: 'ps', l: ['w Did you mail my letter?', 'm I knew I’d forgotten something!'] },
  laugh: { in: 'p', l: ['w I haven’t laughed so hard in years!', 'W Neither have I. My sides hurt.'] },
  lemonade: { in: 'p', h: [9, 21], l: ['w I’d love a glass of cold lemonade.', 'W So would I. Let’s find some.'] },
  quiet: { in: 'p', l: ['w Where are the children?', 'W On the merry-go-round. We have five minutes.'] },
  baby: { in: 'sc', l: ['w Hello, Mrs. Keller! How’s the baby?', 'W Fast asleep, thank goodness.'] },
  dress: { l: ['w That dress looks lovely on you.', 'W Thank you! It’s the first time I’ve worn it.'] },
  george: { l: ['m Hello, George! How’s business?', 'M I can’t complain. How’s the family?'] },
  bench: { in: 'p', k: 'w', l: ['m My feet hurt. Let’s find a bench.', 'M There are some over by the band.'] },
  match: { k: 'wtsn', l: ['m Do you have a match?', 'M No, sorry. I don’t smoke.'] },
  shade: { in: 'p', h: [10, 17], l: ['m It’s warm today, isn’t it?', 'M It is. I’m going to look for some shade.'] },
  coaster: { in: 'p', l: ['b What do you want to ride next?', 'B The roller coaster! And then the roller coaster again!'] },
  nickel: { in: 'p', l: ['b I’ve still got a nickel.', 'B Let’s buy some popcorn!'] },
  scared: { in: 'p', l: ['g I was so scared!', 'G So was I. Let’s do it again!'] },
  small: { in: 'p', l: ['b You’re too small for the big slide.', 'g I am not! I’m almost seven.'] },
  thirsty: { in: 'ps', l: ['g Mama, I’m thirsty.', 'w I’ll get you something to drink in a minute, dear.'] },
  home: { in: 'p', l: ['g Do we have to go home now?', 'w Not yet, dear. There’s still so much to see.'] },
  popcorn: { in: 'p', l: ['b Can I have some popcorn? Please?', 'w All right. Here’s a nickel.'] },
  sight: { in: 'ps', k: 'wtn', l: ['w Stay where I can see you!', 'b Yes, Mama.'] },
  swings: { in: 'p', l: ['g Papa, can we go on the swings now?', 'm Let’s ask Mama first.'] },
  front: { in: 'p', l: ['b Papa, can we sit in the front this time?', 'm We can, if you hold on tight.'] },
  whistle: { in: 'ps', l: ['m I can’t get that tune out of my head.', 'M Then stop whistling it! Now I’ve got it, too.'] },
  betsy: { in: 'p', h: [20.4, 24], l: ['w What’s that you’re humming?', 'm The song about Betsy, from the show. I’ll be humming it till Christmas.'] },
  costumes: { in: 'p', h: [20.4, 24], l: ['w Could you follow the story?', 'W Not a word of it. But I loved the costumes.'] },
  trout: { l: ['m There’s a lady who paints pictures of live trout. It was in the paper.', 'w How does she get them to sit still?'] },
  eightplay: { l: ['m There’s a family of eight at the Orpheum, and every one of them plays an instrument.', 'w I’d hate to live next door to them.'] },
  nap: { in: 'p', h: [11, 22], l: ['w Your father’s fallen asleep on a bench again.', 'm He paid ten cents to get in. Let him enjoy it.'] },
  umbrella: { l: ['w Why did you bring an umbrella? It never rains in July.', 'W That’s why. I always bring one, and it never rains.'] },
  found: { in: 'ps', l: ['b I found a nickel on the ground!', 'g Where? I want to look there, too.'] },
  waved: { in: 'ps', l: ['w That man waved at you. Who is he?', 'W I have no idea. But I waved back.'] },
  untied: { in: 'ps', k: 'w', l: ['m Your shoes are untied, son.', 'b I know. That way they come off quicker at bedtime.'] },
  sister: { in: 'ps', l: ['m Was that your sister?', 'M That was my mother. Say it again when she’s here!'] },
  lamps: { in: 'p', h: [19.9, 24], l: ['g Do the lights stay on all night?', 'w No, dear. Even the lights have to go to bed.'] },
  taller: { in: 'p', at: ['fig8', 'scenic'], r: 30, l: ['b When I’m tall enough, I’m going on that one!', 'm When you’re tall enough, you’ll know better.'] },
  mustard: { in: 'ps', l: ['w You’ve got mustard on your tie.', 'm That’s all right. It’s a yellow tie.'] },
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
  gum: ['E You have to lick your hands. Then they stick to the floor.', 'S I put chewing gum on my shoes.', 'E That’s cheating!', 'S No, that’s thinking ahead.'],
  skirts: ['M I’m sitting on the floor in my best skirt!', 'F So is everybody else. That’s why the floor is so shiny.', 'M Then they ought to pay us for polishing it.'],
  hand: ['D What do I have to do, Papa?', 'P Just sit still, and hold on to my hand.', 'D And what do you do?', 'P I hold on to yours.'],
  chain: ['R You hold on to me, and I’ll hold on to you.', 'L That’s what we did last time, and we both slid off.', 'R Then hold on to that boy over there.', 'L I’d rather slide off.'],
  // ---- against the padding, while it still turns
  rail: ['M I thought sailors never fell down!', 'J On a ship, there’s a railing to hold on to.'],
  moved: ['G You told me it hardly moves in the middle!', 'W The middle didn’t move. We did.'],
  science: ['E I told you that gum on your shoes wouldn’t work!', 'S I just need more gum.'],
  hat: ['M Is my hat still on?', 'F Yes, but it’s on backwards.', 'M Oh, no! How does it look?', 'F Better than before.'],
  red: ['D Papa, your face is all red.', 'P That’s from the exercise.', 'D But you were only sitting down!'],
  wave: ['L Why did you let go of me?', 'R I had to wave to Mama.', 'L Did she wave back?', 'R No. She had her eyes shut.'],
  // ---- when it has stopped
  still: ['G Is the floor still turning?', 'W No, it’s stopped.', 'G Then it must be my head.'],
  trees: ['D Can we go again, Papa?', 'P As soon as everything stops going around.', 'D But it’s stopped, Papa.', 'P Not for me.'],
  button: ['E Let’s go again! Do you have another nickel?', 'S No. All I have left is a button.', 'E Maybe the man won’t notice.'],
  flour: ['W Did you see how long I stayed on? I never moved!', 'G A sack of flour doesn’t move, either.'],
  legs: ['F Can you stand up?', 'M I could, if the floor would stand still.'],
  first: ['J I’ll go again if you will, miss.', 'M All right. But this time I’m holding on to you.'],
  // ---- to a visitor who sits down between the sailor and Mae
  me1: ['J Is this your first time? Sit close to the middle, and don’t grab hold of me, or we’ll both slide off.'],
  me2: ['M Come and sit here, next to me. Then that sailor can’t.'],
  me3: ['J Back again? You must like it as much as I do.'],
  sea: ['J There! Now you know what it’s like to be at sea.'],
  trunk: ['M You slid off like a feather. I went down like a stove.'],
};
/** In the Penny Arcade. These belong to the people at the machines (pennies.js); nobody else says them. */
export const PENNY = {
  // The film stops after the fourth line.
  boxing: { l: [
    'b What can you see in there?',
    'B It’s a boxing match! They’re in the last round.',
    'b Who’s winning?',
    'B The big one. No, wait. Oh! It stopped!',
    'b Put in another penny!',
    'B I don’t have another penny.',
    'b Then we’ll never know who won!'] },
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
  keepsakes: ['Picture post cards! Send one to the folks back home!'],
  cats: ['Three balls, five cents! And every cat that falls wins you a prize!'],
};

/** The scenes between the songs of “Mary’s Lamb” on a summer evening. L: Mr. Lamb, M: Mrs. Lamb, A: Alan Townsend, B: Mr. Blackwell, S: Sylvia Montrose. All of it is made up from what a
 *  review of October 17, 1910 tells of the plot, but for one answer: “Nope. I’m sort of an assistant deckhand around this place” is what the reviewer heard: https://cdnc.ucr.edu/?a=d&d=LAH19101017.2.84 */
export const STAGE = {
  story: [
    'M Leander! It is two o’clock. Time for the story.',
    'L Yes, Mary. I’ve only heard it every day for ten years.',
    'M A burglar came into this house. And I drove him out, all alone, with that umbrella!',
    'L It’s a good umbrella, Mary.',
    'M I am going to my club. You will stay at home, and you will dust it.',
    'A Lamb, old man, why do you stand for that? Aren’t you the master of this house?',
    'L Nope. I’m sort of an assistant deckhand around this place.',
    'A Then come to the seashore with me. There’s somebody there you ought to see. Her name is Betsy.',
  ],
  studio: [
    'S So this is the artist’s studio! And does your wife know that you’re here, Mr. Lamb?',
    'L My wife thinks I’m at home, dusting an umbrella.',
    'S Then dance with us! Are you afraid of two girls?',
    'L Two? No. It’s only the one at home I’m afraid of.',
  ],
  umbrella: [
    'M Leander Lamb! Dancing, with four girls! And after all that I did for you with that umbrella!',
    'B Why, that’s my umbrella! I left it here ten years ago, when I came to pay you a visit, Lamb.',
    'L You came to pay me a visit?',
    'B I did. And some lady hit me over the head and threw me down the front steps.',
    'L Mary! So that was your burglar?',
    'M Well, he looked like a burglar.',
    'L Ten years of dusting! Mary, who is the master of this house?',
    'M You are, Leander.',
    'L Then strike up the band!',
  ],
};

/** What is called out at the balloon ascension: when, by whom, and the words. The time counts in seconds from G, the moment the men let go; C, when he cuts himself loose; L, when he is on the
 *  ground again; H, when the empty balloon hits it. B: the man with the megaphone, F: the foreman of the men at the ropes, S: Frank Hamilton himself. All of it is made up. */
export const ASCENT = [
  ['G-44', 'B', 'Ladies and gentlemen! Mr. Frank Hamilton of Fresno goes up on nothing but smoke and a trapeze!'],
  ['G-33', 'B', 'No basket, no net, and no engine! When he is high enough, he cuts himself loose!'],
  ['G-23', 'F', 'Easy on the south side! Don’t let her lean on the pole!'],
  ['G-16', 'B', 'Here he is, folks! Keep behind the rope, please, and give him room to run!'],
  ['G-5.6', 'S', 'Hold her. Hold her, boys!'],
  ['G-1', 'S', 'Let go, all!'],
  ['G+17.5', 'B', 'Now watch him! By the knees, ladies and gentlemen! And look, no hands!'],
  ['C-8', 'B', 'Now he reaches for the cord! One pull, and there’s nothing under him but Oakland!'],
  ['C+3.8', 'B', 'It’s open! It’s open, folks!'],
  ['L+2.6', 'B', 'Seven hundred feet, ladies and gentlemen, and not a scratch on him!'],
  ['H-3', 'F', 'Here she comes! Mind your heads!'],
];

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
