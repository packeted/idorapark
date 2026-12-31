# Idora Park, Wednesday, July 17, 1912: how the world is put together

The park is served at <https://bushrod.org/idora-park/>.

- `site/` is the whole thing: plain ES modules, no build step. `boot.js` fetches three.js r170 from one public CDN, or from a
  second if that one fails or takes more than six seconds. New modules go in the preload list in `index.html`, and new names
  from three.js in `js/three.js`. `sources/` is the page that lists every source.
- `tools/` and `workbench/` hold what visitors don't get: the scripts that drew the ground plan from the survey, the voices,
  the checks, and a page without the interface for trying things out.

To run it, from the top of the repository (Node.js 22 or newer, nothing to install):

    npm start          # http://localhost:8123/

File names below are in `site/js/` unless they say otherwise.

World units are metres. x = east on the survey sheet, z = south, y = up. The origin is
sheet 293, 25% pixel (1490,1730), just south-east of the park; the park's middle is about (-142,-203).
`S(px,py)` in `kit.js` turns sheet 293 pixels into world metres. True north is 8 degrees clockwise of -z.

## Sources
- Buildings, blocks, tracks, creek, ground levels: Sanborn Fire Insurance Map, Oakland, vol. 3, 1911
  (Library of Congress, item sanborn00727_007), sheets 253-260, 271-278, 281, 289-296, 301-307, 309-313, 332, 335.
  A few houses that were new in 1912, and the church, from the edition of 1950 (sanborn00727_017).
- Looks: photographs and postcards of 1905-1915. Seven are reproduced in `site/photos/`. Six are public
  domain. The seventh, `house.jpg` (5965 Shattuck), is from a private copy, photographer unknown; the site's owner agreed to
  its use here in December 2026.
- Who lived at 5965 Shattuck, and who kept which shop: Oakland city directories of 1908-1921 (Internet Archive).
- What people talk about: the San Francisco Call of July 17, 1912, and a few histories. The notes in `lines.js` name them.
- Every place has a card in `guide.js` that says what is documented about it and what is not, with its sources.
- `site/sources/index.html` lists them all for visitors. A new source belongs there too. The Library of Congress,
  the California Digital Newspaper Collection and the Historical Marker Database turn scripts away, so check those links in a browser.

## Digitizing (`tools/`)
1. `grid.mjs`: pixel grid over a sheet, corners read by eye into `sheets.mjs`
2. `georef.mjs`: one similarity transform per sheet, solved together (rms 0.27 to 1.23 m)
3. `extract.mjs`: colour to material, footprints broken into rectangles
4. `contact.mjs`: contact sheets; storeys and uses read by eye into `storeys.txt`
5. `compile.mjs`: writes `town.json` for the first 18 sheets

`sheets2/` did the same for 21 sheets farther out: `georef2.mjs` places them on the first 18, `read.mjs` has the block corners, `merge.mjs`
joins the traced buildings, `hand.mjs` holds what was read by eye (churches, tanks, ground levels, car lines, corrections), `rows.txt.mjs` the
rows of shops. `build.mjs` adds all that to the first plan and writes `site/data/town.json`; it takes the first plan's
`town.json` as input, which is in an older commit:

    git show 9fd557c:public/idora-park/data/town.json > first.json
    node tools/sheets2/build.mjs first.json site/data

`mapsvg.mjs` draws the map that visitors see. Berkeley north of Alcatraz Avenue and the
streets east of Hillegass Avenue are on no sheet used here, so the town there is made up.

The scripts that look at the scans want them as BMP files at a quarter of their size in `../ref/sheets/`, seen from the folder they are run
in, and they leave their results in that folder. Neither the scans nor those results are in this repository.

To correct a building, use the tables in `hand.mjs` and run `build.mjs` again: `REDO` replaces parts of a traced record, `LATER` adds new ones at
the very end, `TMOVE` shifts a water tower. Don't insert or reorder records, and don't change a record's `x` and `z`: colors and details are
drawn from them, and `LAND`, `LOOKS` and `stores.js` find their buildings by them. The tracing took the yellow inside the drawn lines, so an
ordinary house is about 30 cm narrower on each side than its outline on the sheet.

`gatecam.mjs` is the camera of the 1912 photograph of the entrance: `at x,height,z` tells where a point shows in the picture, `front col,row` which
point of the drugstore's front, across the street, lies behind a pixel.

`305I` is the inset on sheet 305: blocks along Claremont Avenue that the surveyor moved to an empty corner of the sheet.
`georef.mjs` puts them back where they belong.

Street centre lines (`STREETS` in `world.js`) run midway between the surveyed block corners on either side, not
along the names on the sheet. Grove Street north of 55th sits 40 ft west of its surveyed east side.

## Evidence levels used in the world
surveyed (on the 1911 sheets), photographed (looks taken from a period picture), conjectural (filled in).
Conjectural blocks carry `guess:1` in town.json.

Judgements worth knowing about:
- **Photographs.** `workbench/dev/solve.js` finds the camera behind five of the photographs from points measured in both
  picture and survey (rms 7.5 px of 1914 for the panorama). `views.js` holds the results. The same tool finds the cameras of the tinted
  postcards. The midway camera was solved a second time, because the first answer rested on things close by and put the far side of Shattuck
  Avenue in the wrong place. It now rests on eighteen points on both sides of the avenue, among them the row of cottages at 58th Street and
  two houses that are only on the 1950 edition of the survey, and meets them within about ten pixels. The photographer stood on the low roof
  beside the theatre, 5.9 m up. Everything on the race course, the slide, the tent and the houses behind them was measured again with it.
- **Which picture wins.** The scene is July 1912. The 1912 photographs win over the postcards, which are older, and over the survey of
  1911 where they differ. The Oakland Tribune's drawing of 1910 wins over postcards for the garden. What a postcard shows and the
  survey doesn't is left out: a pavilion at the corner of 56th Street, white booths beside the mall, a tower with a spiral slide.
- **5965 Shattuck Avenue.** The one house built from its own photograph, in `bungalow.js`. About 130 shingle courses, the
  corners, the roof and the porch uprights were solved together with the camera and held to the outline on sheet 274, where the
  house is still No. 5979-5981. Nothing told the fit how deep a course is, and it came out at five inches. It puts the front at
  27.3 ft and the photographer at the far curb. Measured: the street side and the south wall. Guessed: the colors, the
  back, the north side and the kinds of plants. The 1910 directory lists James L. Terkelsen at No. 5979, so the 1912 in the
  property records is too late. The cottage on the right is measured only where the photograph shows it.
- **Shattuck Avenue Methodist Church.** Still standing. `church.js` follows the 1950 edition of the survey, because the one of
  1911 draws the church twelve meters too deep. Its size and shape were solved from five pictures, the oldest from January 1908.
- **Washington School, the Poirier farm, Holy Innocents' Chapel, Hickman's coal yard.** `school.js`, `farm.js`, `chapel.js`,
  `coalyard.js`. The first lines of each file say what is measured, from what, and what is guessed.
- **Shops.** `stores.js` has a table of 45 buildings with their shopfronts. A name goes over a door only if the 1910 directory lists
  somebody at that house number. Otherwise the board says what the map says, or stays blank. Lettering and windows are typical.
- **Conversations.** Every one is invented; the news in them isn't. It comes from the San Francisco Call of July 5 to 17, 1912, and a
  comment in `lines.js` says where. No real person is given words they didn't say, and private people are not named. The voices are
  computer-made, and the About page says so. A visitor hears a conversation once and has never heard of any of it, so the first line
  says what it is about, every line answers the one before, a name comes with who it is, and the end needs no explaining. Before a
  new one goes in, let somebody read it who knows nothing about 1912.
- **Figure 8.** The course is the survey's. The heights of both laps are read off the 1910 panorama. The last turn is
  hidden there, so its shape is a guess. A row of low white boards and a dark, boat-like shape by its north loop in
  that photograph are unexplained and are not modelled.
- **Lamp posts.** The spiked star lamps by the amphitheatre gate, the white lantern and ball-topped post north of the
  theatre and the reflector lamps beside the sideshow are placed from photographs. The other star lamps copy the 1912
  form, but stand where no photograph looks, so their places are guesses.
- **Shooting the Rapids.** The front is measured from the c.1912 crowd photograph. The channel inside is imagined.
- **Skating rink.** `rink.js`, its roofs in `rinkroof.js`. The survey calls it a roller skating rink and gives the outlines, 14 ft for the wing's
  walls and 16 ft for the rooms and the promenade. The roofs come from page 42 of The Architect and Engineer of California, 1907: a
  photograph of the north-east side, whose camera was solved on the survey's plan, and the architect's bird's-eye drawing. The photograph
  gives heights to a few centimetres and agrees with the survey's feet: ribs every twenty inches, main ribs every 24 feet over the steel
  trusses, knobs on the ridges, a strip of roof laid crosswise along the gables. The survey draws the hips at the hall's far end as
  curves, and so they are built. Walls, windows and the first entrance gable are measured on two postcards. The drawing is only good to
  a few metres; it is used for what the photograph hides, above all the tall roof over the soft drinks, which may never have been built
  that way. Guesses: how the low roofs meet behind the porch, what fills the gables, the second entrance gable, everything indoors, and
  the floor. No source says what the floor was made of; rinks of those years had boards, some of maple.
  The promenade stands on posts and is open underneath, and the north wing ends in a soft-drinks counter with rounded
  corners. The survey says the posts are 5 ft high. Here the west side stands about 2.4 m up, because the ground falls away
  there. It also seems to draw a wall along the wing's south side; that stretch is left open, since there is no other way on
  to the skating floor.
- **Skaters.** `skaters.js`. Seventy people, some two by two, go round the hall and the open floor to the left, on clamp-on skates with four wooden
  wheels each. Everybody in a lane has the lane's pace, and two who pass in neighbouring lanes each move over a little, so nobody rolls
  through anybody. One foot is always on the floor. They
  leave room for a visitor in their way. How loud the wheels are, and from where, is worked out from the skaters around you.
- **Scenic Railway station.** `station.js`. The cameras of two postcards, solved on the survey, agree to a few inches: parapet 28 ft up,
  as the survey says, tower tops 62 ft. The street side, the west end, the rooms and the small signs are guesses.
- **Scenic Railway.** `railway.js`. The survey draws all four tracks as dashed lines, the turn, the power house (14 ft), a 20 ft shed on 56th
  Street and two narrow trestles "elev'd 5'". A postcard from the corner of Shattuck Avenue shows the west half; its camera, solved on the
  survey, fits all marks within about 3 pixels and gives the heights to about a foot, the handrails and the lamps. The straight slope
  beside the power house is taken for the lift hill, which settles which way the cars ran. Guesses: the track nearest the park,
  hidden on the card, everything east of the big hill, the way through the station, the second lift, what the shed was for (cars
  stand in it here). What ran on the narrow trestles is not recorded, so they carry only planks and a handrail. A "miniature railway" is
  named in a newspaper of 1928 and in an undated list, not for 1912, so there is none.
- **Circle Swing.** `swing.js`. Pagoda and power from the survey, the rest from two postcards. The boats' angle in flight and the height of
  the tower give 18 m of cable and a turn in nine and a half seconds. CIRCLE SWING over the gate, the candy stand and the
  pagoda's door are guesses. The second one, the Flying Swing inside the race course, is 80 ft high with white canopies over a round
  platform in the 1912 photograph. The platform's steps and its far side are guesses.
- **The gate on Telegraph Avenue.** `gate.js`. The survey gives the outline of the hall, its two wings and the porch. The cameras of the
  entrance photograph of 1912 and of a tinted postcard of the whole front were solved on that outline, and walls, roofs and poles fall within
  about 15 px of both pictures. From them come the arches, the brackets under the eaves, the letter box, the penny scale, the plank
  curb with bare earth behind it, the street trees in their guards and the telephone poles. The curb in front of the park lies 1.66 m farther out
  than along the rest of the avenue (`WIDE` in `world.js`). The two great round trees behind the hall stand where the lines of sight of two postcards cross,
  and both cards give the same height, 15 and 16 m. That they are live oaks is my guess. An older card has strings of bells over
  the street and a pale building across from the gate. The photograph has no bells and the survey no such building, so both are left out.
  Guesses: the folding iron gates, ticket booths and turnstiles, and all that is inside the wings.
- **The name over the gate.** `letters.js`. The tinted card shows the sign twice, near from the front and far from behind. Measured with the camera of that
  card the letters are about as wide as they are high (58 cm), the uprights a third of that and the crossbars a quarter, and O and D have straight sides.
  No typeface I tried is built like that, so the seven letters are drawn. Projected back onto the card they agree with it better (.80) than Libre
  Franklin Black (.77) or League Gothic at the width used before (.71). Too small to tell: whether the corners were rounded, as here, or cut off at a slant.
  The bulbs are a guess after signs of the time. The title of the page is set in the same letters; `tools/title.mjs` draws it into `index.html`, so it does
  not have to wait for a font.
- **The shops across from the gate.** `drugstore.js`. Outlines, heights and numbers from the survey. The flats with their two shops, the billboards
  and the iron shop stand at the right of the entrance photograph of 1912, and with its camera (`tools/gatecam.mjs`) every edge was read off
  the picture; the model falls within half a point of it. The shops stood about 20 inches higher above the avenue than the plain slope of the
  world has it, so there is made ground under them (`shelf()` in `world.js`). In front was a strip of cement along the walls, then weeds and
  bare earth down to the roadway, no curb. The tree and the palm that hide the house to the north are in the picture too. The 1912 directory lists
  the White Diamond Water Company in the iron shop and, as far as its scanned text shows, nobody in the drugstore and the grocery. Puffed Rice and Yosemite, a San Francisco
  lager, can be read on the boards. Guesses: the letters a street tree hides on the sign maker's board, the bottle poster, everything small on
  the boards (left as strokes), the colors, the backs. Something white between the two buildings could not be made out and is left out.
- **The street trees on Telegraph.** `avenue` in `trees.js`, after the one in front of the gate in the same photograph: big pointed leaves hanging in
  two rows along the twigs, a bare trunk up to eleven feet, fine gray bark. The kind of tree is not known. The sky that day was white and nobody
  casts a shadow, so the photographer's view of the gate has thin cloud (`haze` in `views.js`).
- **The ground between the buildings.** `grounds.js`. The wall on Telegraph Avenue, the round lawns and the bears' pen follow the drawing of
  1910, which is free-hand, so they may be ten metres out. The steps behind the gate are on a postcard. The old wooden band stand
  is on another that doesn't say where it stood; no. 26 on the survey has its size and is open on all sides. The cave at no. 25
  is a reading of the drawing.
- **The bear pit.** `bearPen` in `grounds.js`, `bears.js`. A postcard shows four bears, a ledge of piled stone with a den in it and a tall picket fence
  behind them. The front is from “Mabel's Wilful Way”, the comedy of 1915, at about 3:30 and 4:00: round iron bars roughly 14 cm apart and higher than a man,
  a rail across them at the breast and two at the top, a white fence in front with a broad flat rail, and a bear that stands up at the bars and is fed by hand.
  The film doesn't show how far the bars went round, so here they are on the two sides where people stand and the pickets on the others.
- **Mountain Slide.** `slide.js`, `crag.js`. The outline, the double chute, the open stair, the lookout under its roof of crags, the cave, the
  ticket box, the railings, the gate bar and the canvas at the foot are traced from the 1912 photograph. The relief of the rock is
  worked out from the same picture's light and shade (`tools/crag`): what leans back to the sun is bright, an overhang is dark. So the
  shapes follow the photograph, but how far each fold stands out is an estimate. The chute ends where the survey, a year older, draws a
  round bulge; a narrow tongue the survey has beside it is not in the photograph and is left out. Guesses: the way round the back, that
  the cave is the way in, the passage and the stair inside, the far side, the colors, the words on the two boards, riding on mats.
- **Race-course station.** `course.js`. Plan from the survey, measures from the 1912 photograph: four bays of eleven feet, eighteen feet deep, a
  square ticket booth beside it. The floor and the track beside it climb about one foot in twenty-nine to the right under a level roof, so
  that the cars roll off by themselves. Behind the platform the deck falls about one foot in seven, with dark lane rails. The survey's shop
  stands under that deck and would stick up through it with the eight feet written there, so its walls follow the boards. The dark wall and the
  cabin behind the arches are in the photograph, but not what they were for. The photograph shows no stair at the right end. Guesses: the
  sign's colors, the little stand at the right, the way out, the inside of the shop, the lamps.
- **Race course and Shattuck Avenue.** The 1912 photograph looks past the station across the course. It shows a dry, pale field inside
  the track, a low kerb instead of a railing along Shattuck Avenue, white planks outside the north-west curve, dark boards at the finish
  incline, and no lamps and no high fence. So the world has none there; the seven lamps stand where the photograph does not look, and
  the fence is open wire, which is my guess. The fence on 58th Street is only breast-high at the Shattuck end, as in the picture.
- **Board shed in the infield.** `boardShed` in `grounds.js`. In the same photograph a gable of plain upright boards closes the view behind the
  station. It looks like a barn across the avenue, but its foot lies inside the track's west curve. The picture shows 33 ft of its front,
  16 ft high at the left eave and 19 ft at the ridge. The station hides the rest, so its right end, its depth and the doors are guesses.
  The survey of April 1911 has nothing there yet, and what it was for is not known.
- **The houses behind the race course.** `across.js`. The photograph looks over 58th Street and Shattuck Avenue. Outlines from the survey, and
  from the 1950 edition for three houses that were new; roof lines, windows, porches and which parts are light or dark were read off
  the photograph line by line and agree within a few inches to a foot. The cottage beside the flats is on neither survey, so its place and
  size come from the photograph alone. Colors, and every side the photograph doesn't show, are guesses. No. 5806 stands on a lot four to
  five feet above the street: the photograph shows the bank, and today's ground heights (USGS lidar) agree (`bank()` in `world.js`).
  Utility poles, the narrow cypress and the two fruit trees stand where the photograph has them. Above its roofs there are hardly any
  trees, so those the world had invented there are gone (`bare` and `low` in `across.js`).
- **North of the park.** `across.js`. A panorama of about 1910, taken from a height inside the park, looks over 58th Street. Behind the fence lie open grass, a long
  stable of upright boards, two pairs of flats on 59th Street (one dark, one white) and a tall house the survey calls "plastered outside". Outlines are the survey's; roofs,
  windows, light and dark come from the picture, whose camera was worked out from things that are on the survey. Beyond them stand single tall trees in Bushrod Park. Their direction,
  height and width are measured, but how far away each stands is not. What kinds they are is not known; I used a fir, a Monterey cypress and a blue gum of similar shape. The house at 58th
  Street west of the open lot rises higher in the picture than the "1½ stories" of the survey allow, so it has two here. Guesses: colors, and all sides that face away from the park.
- **56th Street and the corner at Shattuck Avenue.** `lots.js`. The postcard of the Scenic Railway was taken from Shattuck Avenue over a field of grass that hides
  the photographer's side of 56th Street up to the waist. Two white poles stand at its far edge and no tree. The survey has those lots empty, so the field is here, dry as it is in July; the green
  on the card was added by hand at the printer's. The telephone exchange at No. 571 has the survey's plan, height and tile walls; its front is modelled on a picture of a larger branch
  (*Greater Oakland*, 1911). The survey calls the lot at 56th and Vicente "Vegetable Garden". What grew there, the rows and the fence are guesses. With the plan laid over the sheets again, seven
  buildings round the park that the first plan had as sheds turned out to be small dwellings and five to be stables, and three outlines were two buildings each (`REDO` and `LATER` in `tools/sheets2/hand.mjs`).
- **Water towers.** The surveyor marks each tank with a circle in a square and writes how many feet up it stood. The first plan had
  missed 24 of them on the first 18 sheets (`FOUND` in `tools/sheets2/hand.mjs`). Five windmills of the photograph stand on masts of their
  own. Which of the other tanks had a windmill is on the survey too; the look of tanks, roofs and wheels is typical.
- **Sideshow tent.** `sideshow.js`. Banners, their words, stripes, masts, the stage and the name along the foot are measured in the 1912
  photograph. The tent's right half stands where the survey still has the end of the shooting gallery, so the gallery is fifteen feet
  shorter than surveyed. It is kept because people play in it. At the edge of the picture a fourth banner begins; here the tent ends with
  the third. Colors, the second name on the board and the inside are guesses.
- **Mlle. Marzella and her cockatoos.** Her souvenir card is a studio portrait, so her dress and birds are documented and the rest is
  not: the place, the platform, the cloth behind her, the name board, the perch and the audience are guesses.
- **Social Whirl.** `whirlhouse.js`, `whirl.js`. Name, round shape and the 14 ft to the eaves are the survey's. Walls, the two roofs and the board
  with the name are measured from the 1910 panorama; the platform at breast height, the steps, the balustrade and the ticket booth from a tinted
  postcard. The card prints the upper roof and the booth's roof red. In the panorama, where red comes out nearly black, both are light,
  so they are light here. The entrance, the back, two sides of the balustrade, the spinning floor and its padded rim
  are guesses, after the Human Roulette Wheel of 1907 on Coney Island. So are the people on it and the applause for the last
  one: what I found about such wheels doesn't mention a prize. A ride called Social Whirl at Whitley Bay in England was a Virginia
  Reel (rcdb.com/1952.htm), a sloping track with spinning cars; that wouldn't fit into Idora's round house with its 14 ft eaves.
- **The midway.** `midway.js`. The survey letters four of the booths and a drawing of 1910 the other two. The row's front (gables, shields, tubs,
  tiled roof on piers, the crooked face of the crazy house) is measured from the 1910 panorama and the tinted postcard, which agree to about
  half a metre. Guesses: the two booths the coaster hides in the panorama, all colors, the electric bulbs, and what stands in the booths. That is
  typical of the time, not documented here: box ball after a photograph of 1910 and an advertisement of 1907, both from Indiana, a gallery with
  ducks on chains and pump rifles, a photographer's paper moon. A strength tester, 31 ft high, is in the 1910 panorama beyond the gallery's south
  end. The sideshow tent of 1912 stands on that spot, so the tester stands before the gallery's end, where no picture shows the ground.
- **Moving pictures.** `midway.js`. Plan and height from the survey, the left half of the front from the panorama, the flagpole from the postcard. The
  ornament over the arch is too blurred to read, so its scrolls are a guess. So are the right half, the posters and the inside, which stays shut.
- **The restaurant.** `restaurant.js`. The survey gives one floor, 20 ft high. The panorama, the postcard and the photograph of the crowds show
  30 ft in front and along the amphitheatre, and the postcard no side wall behind the west end of the front. So the front is a screen with
  a lower hall behind it, and only a strip along the amphitheatre is as high. The photograph shows a light band and a deep shadow under
  it there, which I read as an open gallery. The dome's panels are nearly black in 1910 and hardly darker than the walls about 1912; they are
  something between here. Guesses: the gallery's depth and railing, the north and west walls, what the long board said, and all that is inside.
- **The walk round the amphitheatre and its gateway.** A postcard, the 1910 panorama and the photograph of the crowds (about 1912) agree on
  the pillars, the booth and the steps to about a foot. They put the south wall of the raised walk about three metres farther out than the
  broken line of the 1911 survey, and the walk follows them. The steps beside the restaurant's bay are the survey's. How the steps of the south-west entrance look, the ways down to the seats, the
  small lyres on the pillars and the backs of whatever is seen from one side only are guesses.
- **The stage.** `bandstand.js`, `makeBand` in `crowd.js`. The San Francisco Call of June 23, 1912 has the stage rebuilt for the opera season that opened
  on June 28, nineteen days before the day of the visit. The only picture of it after that is from 1915, so the world shows that state: gable, towers, shell, lyre,
  bells, bowls, beds and the seating of the band are measured in it. It also shows what stood behind: the round bay of the concessions, with a
  pointed roof, and the twenty-foot hall, both on the 1911 survey and in the right place to about a foot. New against the survey are the two walls with
  wide openings beside the stage, on the line of the raised walk's outer wall. No walk is to be seen there, so it stops seven metres from the stage;
  that distance lies outside the picture and is a guess, like the insides of the two openings. The pale box on the front of the roof is in the photograph of the crowds (about 1912)
  and not in that of 1915. Whether the band sat like this in 1912, and what the opera company set up on the stage, is not known.
- **The Tickler's foot.** The survey writes three feet there. The photograph of about 1912 shows the deck at shoulder height behind a kerb,
  with broad steps, and it stands that way here. The lower half of those steps is hidden by hats in the picture, so their number is a guess.
- **Penny Arcade.** The survey letters the whole wing "Concessions". Which hall was the arcade is a guess, and so is everything in it.
  The machines are of kinds in a guide by the Mills Novelty Company, Chicago, of about 1907 (its dearest set, for $5,000), without
  their makers' names. The picture machines are 75 in tall, 18 in wide, like one in The Henry Ford. The ball game with canvas cats is
  known to me only from later midways (1942, 1957), so it is imagined for 1912.
- **Race-course infield.** No source shows how people reached the flying swing and the balloon inside the track. Here
  they walk beneath the station platform.
- **Room for riders.** On the survey the Figure 8 crosses over itself and the race course runs through its own pavilion. Timbers that
  would hit a rider are left out (`sparing` and `room` in `kit.js`), and the levels of the crossings are mine.
- **Theatre.** `theatre.js`. Plan and heights from the survey, looks from three postcards. The survey says wood frame, the postcards show
  brick. Brick is modelled and the card says so. The doors, the line under the name, the north side, the back and the looks of
  the hose house, alarm box and transformer house behind it are guesses. The back room and the transformer house stand 2.5 ft and
  4.5 ft farther back than surveyed, because the 1912 photograph looks past both.
- **Streetcars.** Bodies follow Oakland car 352 (St. Louis Car Co., 1911), which survives at the Western Railway
  Museum. The red comes from a tinted postcard. Double track the length of Shattuck, stop positions and headways are
  assumptions.
- **Key Route.** East of Telegraph the line leaves 55th Street and crosses block 5264 on its own right of way, as
  sheet 305 shows, before joining Claremont Avenue.
- **Clothes and crowd.** The share of soft hats, derbies, caps and boaters, dark suits and long black or white dresses follows the 1912
  photograph of the midway, where about 64 people were placed one by one. Parasols are rare in it, so they are rare here.
- **People.** The survey and photographs say nothing about who was let in. The About page says what is recorded about
  the swimming pool's color bar and that the mixed crowd here is not evidence.

## How it runs
- Three typefaces come from the web, all of them after types of the time: League Gothic (Alternate Gothic, 1903) for headings and most signs, Goudy Bookletter
  1911 (Kennerley, 1911) for reading, and Libre Franklin (Franklin Gothic, 1902, its italic 1910), slanted, for the place names. The title is a drawing.
- While the park is built, the page shows a still of the very view it opens with, and the world fades in on top (`site/cover/`: one wide, one tall
  for phones held upright). `tools/cover.mjs` takes both from the page itself. Take them again when the middle of the park, the sky or the title's
  camera (`TITLE` in `main.js`) changes; `check.mjs cover` says when they no longer fit.
- `app.js` builds everything in steps (so the page keeps painting), then `world(dt)` moves it and `draw()` renders.
  Three quality tiers; `tuner.js` picks one, then trades picture size and tier against the frame time and climbs back.
- `mat.js`, `tex.js`: one material for the whole world, with procedural texture layers. No image textures.
- `ground.js`, `houses.js`, `town.js`, `suburb.js`, `landmarks.js`: streets, 4,432 surveyed buildings and 131 water towers, the rest filled in.
  `LAND` in `landmarks.js` lists the 201 buildings with a form of their own by the position of their footprint, `bungalow.js` among them:
  shops and works from the tables in `stores.js` and `rows.js`, the others by hand. `LOOKS` in `across.js` gives an ordinary house a roof or
  a wall that a photograph shows. `parish.js` (churches and a school half a mile out) and `yards.js` (works and sheds) help them. `lots.js` has what stands on open ground.
  Dry grass comes up by itself wherever a lot has no lawn, soil or path painted on it. `Town.pave()` paints trodden earth under every floor and walk so
  that nothing grows through; inside a building call `g.hard(...corners)` for each walk or low floor. Fences and plants keep off whatever is paved this way.
  Each gets the frame of the surveyed footprint (street front toward +z) and is called twice, for close up and for far away.
  Such a building can add its own walls, floors and steps, and keep poles, fences and trees off its walk. `T.towers` keeps the
  town from putting a second windmill where a landmark has built one. Shop signs share one painted sheet (`fit.js`).
- `views.js`: the camera behind each photograph. A view can also set the light: `day` (the sun's declination), `haze` (soft
  shadows) and `ex` (exposure). `clear` keeps a stretch of street empty (through `KEEP` in `util.js`), `room` the space in front of the lens.
- `gate.js`, `park*.js`, `grounds.js`, `lamps.js`, `midway.js`, `sideshow.js`, `theatre.js`, `restaurant.js`, `rink.js`, `rinkroof.js`, `bandstand.js`, `amph.js`, `portal.js`: the grounds and their buildings.
  `rides*.js`, `station.js`, `railway.js`, `course.js`, `slide.js`, `crag.js`, `swing.js`, `whirlhouse.js`: the rides. All twelve can be ridden. `crag.js` is written by `tools/crag/`, which reads the
  slide's painted rock off the photograph.
- `transit.js`, `cars.js`, `tracks.js`: streetcars and Key Route trains, stops, crossings, rails and paving. `player.js` lets a visitor ride or drive.
- `fares.js`: people wait at the kerb, board when a car stops, pay, sit, and get off further on. They look before
  crossing, traffic stops for them, and a car waits a little for stragglers unless the visitor drives off early.
- `talk.js`, `lines.js`: what people say. When the visitor stands still, `talk.js` looks for two people nearby who fit one of the
  conversations in `lines.js` (`TALKS`), turns them to each other and puts each line over the speaker's head. Whoever only walks past
  gets two short lines that are complete in themselves (`PASSING`). The least heard comes first, then what is nearest. `lines.js` says
  where each may be said: whoever points at the bear has to stand by the bear. Attendants call out, and the conductor announces the stops. `COMPANY` in `crowd.js` stands a pair of
  people at most sights in town. The switch is under More, or C.
- `booths.js`, `games.js`, `gamesound.js`: the midway. `booths.js` builds what stands still; `games.js` has the people at play and
  everything that moves. Each game is a small script (a generator) that goes round and round, and `reach()` bends an arm until the
  hand is where it should be. A pose that the arms can't take shows in `check.mjs games`. `gamesound.js` computes the noises.
- `arcade.js`, `pennies.js`, `rag.js`: the Penny Arcade and the four booths beside it. `arcade.js` builds the room and the counters,
  `pennies.js` the people and whatever moves, with the same scripts as the midway's games. Some talks wait for what is done: a group may
  have `ready`, `cue`, `hold` and `done`, which `talk.js` calls. `rag.js` holds the piano's roll, and its keys go down with the notes.
- `whirl.js`: the company on the Social Whirl, eleven riders and a mother on the bench. They go through six rounds (`ROUNDS`), each with
  its own talk and its own winner. Where somebody will come to rest is worked out before they let go, so that nobody slides into
  anybody else, and on foot they find their way round those who sit on a small net of rings and spokes. A visitor who rides gets the
  place next to the sailor. What they say is `WHIRL` and `CRIES` in `lines.js`, with a letter for each of them.
- `traffic.js`: wagons, buggies and automobiles on closed loops measured from the kerbs, so nothing vanishes at a dead end.
- `people.js` (figures, poses), `horses.js` (horses in harness, bears), `crowd.js` (where everyone goes; every place deals out its own people, `deal()`, so a change in one doesn't reshuffle the others), `skaters.js` (round the rink), `nav.js` (floors, walls, routes).
- `overhead.js`: what hangs low over people's heads, such as awnings, eaves and strings of lamps. It is read off the finished shapes near the
  visitor, a little in every frame. Only the jump needs it.
- `sound.js`: synthesizes everything but the voices, bands and organs included. The crowd is a murmur mixed from
  the recorded lines, too many at once to follow.
- `carsound.js`: the streetcars, worked out from their machinery: gears, motors, wheels, rail joints, air pump, brakes, gong and bell. In the
  workbench `CARS()` draws a car's arrival and departure as a picture of its sound.
- `voices.js`, `spoken.js`, `voices/`: the recordings. One file for each conversation, attendant and the conductor, fetched when it is
  about to be needed; `spoken.js` says where each line begins. The voice sets the pace of a conversation. With the sound off, or
  without a recording, the captions stay up for as long as they take to read.
- `ui.js`, `map.js`, `guide.js`, `tour.js`: tickets, map (the 1911 sheet itself), cards, photo wipes, three-minute tour.
  Cards for places in town are in `TOWN`, and the visitor can open one within 17 m of its `at` line.

- Walls (`P.solid`, `P.bar`) can be given a height range, so a rail stops people on a platform but not those beneath it.
  The crowd keeps to the walking map in `nav.js`; the visitor is tested against the walls themselves.
- The visitor jumps with Space, or with a quick tap on the right half of the picture on a phone (`leap()` and `land()` in `player.js`).
  Nothing can be jumped until the plan says how high it is: `P.solid(…).top = y + .8`, `sittable(…)` for a bench, `h` for a fence in town.
  Whatever has no height stays shut. Leave it out for tracks, rides, pens, water and buildings, and for a wall with nowhere to go behind it.
  Two things shut by themselves: a wall under a roof too low to stand on it, and a bench where somebody sits. At the controller Space
  is still the brake, in flight it climbs, and on the tour it goes on to the next picture.

## Games, shows and whoever watches
**The visitor's turn.** `play.js` is what the visitor is in while they play: E begins and leaves, the pointer aims, a click, a tap or Space acts.
A game is a class with `near(x, z)` (is there a place for one more here), `start(k)`, `stop()`, `out()` (where one is put down), `fov()`, `hud()`
(what the panel says) and `update(dt, t)`. Most extend `Turn` in `turn.js` and tell what happens step by step in a generator, `round()`, just
as the players in `games.js` do. Whoever stood there steps aside for as long as it lasts (`lend()` and `back()` in `games.js`).
- `stands.js`: shooting gallery, high striker, box ball, ball game. `portrait.js`: the photographer's camera. `machines.js`, `cards.js`: the Penny Arcade.
- `hall.js`, `hallroom.js`: a seat in the picture hall. `stalls.js`: a seat in the amphitheatre, by day and in the evening.
- `rope.js`: a rope of the smoke balloon, the field glasses, and the place beside the man on the trapeze.
- `glide.js`: roller skates. Skating is walking with other feet, not a game of its own, so the visitor stays in the walking mode.
- `bears.js`, `monkeys.js`, `cockatoos.js`: the animals, and what the visitor does with them.
- `playui.js` draws the panel and the ring. A small window has little room beside the panel, so `room()` in `play.js` moves the middle of the view to
  where it is free. Use `ray()`, `show()` and `fit()` for anything that is aimed at, and they take that into account; `whole: true` switches it off.
- `PLAY` in `guide.js` is the list on the map, with the spot where one stands to begin. `play: [...]` on a card gives it a button.
  `SHOWS` is the program above it. Its hours have to agree with those in `ascent.js`, `volcano.js` and `programme.js`.

**Films.** `film.js` is the camera, `sets.js` the scenery, `reels.js` the four films of the picture machines, `chase.js` and `signal.js` the comic and the
drama of the picture hall; the travel picture there is taken from a car of the Scenic Railway in the park itself. No picture is stored: each is worked out from
its number when it is wanted, so the crank may turn as slowly as one likes, or stand still. `cues.js` has what the pianist and the effects man play, `traps.js` how that sounds.

**Shows.** `programme.js` knows what is on in the amphitheatre: by day six numbers of the band, with dancers and a whistler on a low stage (`troupe.js`), and from
eight in the evening nine numbers of “Mary's Lamb” (`EVENING` in `comedy.js`). `scenery.js` has the curtain, the painted rooms and the footlights, `pit.js` the theatre
orchestra. The spoken scenes are `STAGE` in `lines.js`, and their recordings set the pace. Who is on the stage from when to when, and by which side they come and go, is the
table `ON`. `rinkshow.js`, `organ.js`: the acts on the skating floors and the band organ. `volcano.js`, `fireworks.js`: the Mountain Slide after a quarter to nine.
`juggler.js`, `tricks.js`: the free act before the sideshow. Whatever moves to music is a function of the beat, so a row of pictures taken a beat apart shows at once where an arm goes wrong.

**The smoke balloon.** `ascent.js` is one ascension of 196 seconds with a clock of its own, `T`: the fire is lit at `LIT`, the bag is full at `FULL`, everybody lets go at `GO`,
Hamilton cuts himself loose at `CUT`, and a minute after he has landed the men spread out the bag for the next one. `turnTo(T)` goes to any moment of it. `launch.js` has the field with
the masts, the fire and the ropes, `cloth.js` the bag and the parachute. Each of the fourteen men has one job for the whole round, so that nobody gets in anybody's way.

**Whoever watches.** `gaze.js` says who looks at what: heads follow a car round the track, people clap, wave, point and laugh, each after a moment of their own
(`react(id, share, ways, seconds)`). `doings.js` makes the riders shriek and the boats splash. `trade.js` and `wagon.js` let people buy something and walk on with it.

**Music and noises.** `tunes.js` has the tunes as notes, all from before 1912 and out of copyright, and `music.js` the instruments. `throng.js` is laughter, cheers and
shrieks, `ridesound.js` the rides, `gamesound.js` everything small. Nothing here is a recording. The levels were set by measuring them against
the murmur of the park, not by ear, so trust an ear over them.

**What is known.** The survey has the picture hall, the arcade, the monkey house and the rink. A paper of July 18, 1912, has “Mary's Lamb” in the amphitheatre the evening before.
Its parts and songs are in the program of the first production (Boston, 1908), three of the songs exist in print, and a review of 1910 tells how Ferris Hartman's company played it.
The words of the scenes, the steps, the costumes and the order of the songs are ours. Men who went up under a bag of smoke, hung from a trapeze and came down by parachute are in the
San Francisco Call from 1908 to 1911, with their names and two of their accidents, but not in July 1912, and nowhere does it say in which part of the park. The same paper printed programs
of Creatore's and Conway's bands; which band played in July 1912 is not known. The volcano with fireworks on Saturday nights and Mlle. Marzella's cockatoos are recorded in one line each.
“Mabel's Wilful Way”, a comedy shot in the park in April 1915, shows the slide, the bears, the restaurant and the front of the theatre. What the other acts did, what the picture hall
showed, how the games were scored and what the animals were fed is not recorded anywhere we looked. All of that is made up after the fashion of the time, and the cards say so.

## Voices
`tools/voices/` records them, in one of two ways; all recordings in the site are made with ElevenLabs. Either way the words come from `lines.js` through `list.mjs`, `sound.mjs` cuts the lines, brings
them to the same loudness and saves them, and `takes.json` keeps a fingerprint of what each recording was made from, so `check.mjs voices` notices
when one is out of date. Record again whatever you change in `lines.js`.

**With ElevenLabs**, a paid service. A conversation is one request, so the people in it answer each other, and the pauses they leave are kept: they are
the third number of a line in `spoken.js`. `actors.js` has the voices, all from ElevenLabs' public library, who speaks in what, and how each line
is meant. One speaker in ten is from abroad; in Oakland it was one in four. Keep the accents light, and never the point of a joke.

    node tools/voices/eleven.mjs                        # what would be recorded, and how many characters that is; sends nothing
    node tools/voices/eleven.mjs --go --max 30000       # records it, and stops before it comes to more than that
    node tools/voices/eleven.mjs --cut                  # from the takes into the site
    node tools/voices/crowd.mjs                         # the murmur, mixed from all of them

Some voices of the library sound as if they were on the telephone: whoever lent them had a poor microphone, and nothing above 7 to 10 kHz is left. The
name doesn't tell, and neither does the description, but the sample on the library's page does. So look at its spectrum before you cast anybody, and record a few
conversations before all of them. `--cut` names the voices that are dull, and brings everybody's bass and treble nearer to the others'. The children are
cartoon voices spoken by adults: they stay children while they are lively, and some of them grow up when a line is glum or matter-of-fact.

The key stays in the Mac's keychain, and the takes outside this repository; the first lines of `eleven.mjs` say where. Leave out library voices that
cost extra. A voice can be withdrawn from the library, mostly with two years' notice, so keep the takes.

**With Kokoro-82M**, an open speech model (Apache 2.0) that runs in Chrome on this computer. It costs nothing, and sounds more like reading aloud.
`cast.js` has the 32 voices and who speaks in which conversation.

    node tools/voices/record.mjs <kit> strike hatpins   # these two again; without names, all that ElevenLabs has not made

The kit is about 380 MB and isn't in this repository; the first lines of `record.mjs` say what belongs in it and where it comes from.
Don't use the voices that come with macOS here: Apple allows those only for personal use.

## Phones
A phone starts on the `light` tier but gets more dots to the inch than a big screen (`resize()` in `app.js`), and the frame
clock lowers that if it can't keep up. `COMPARES` in `mat.js` asks the graphics chip once whether it can compare shadow
depths. Apple's iPhone simulator can't, and drew everything in shade, so in that case the shader does the comparing.

## Checking changes
`npm run check` runs the world in headless Chrome (it needs Google Chrome installed at its usual place on a Mac)
and takes a few minutes; with names it runs only those (`npm run check town grass`). It looks for walls you can walk through and floors you can fall through, walks straight at every drawn wall, walks the visitor
to every place and up to the door of 5965 Shattuck, takes every ride, and runs the crowd, the streetcars and their
passengers for several simulated minutes. It calls people to every counter and sees that nobody stands in a line twice. It measures the room around every rider's head, and keeps the people on the sidewalks out of
walls, trunks and poles, and looks straight down on the streets around the park for grass that would come up through a walk or a floor. `flat` looks for
surfaces that lie in one plane, which flicker: keep a board or a band 12 mm off what is behind it, and a sign 25 mm. It
also finds two faces of one colour whose bricks or boards do not line up; where walls meet at a corner, build them with `ends: false`. The checks also read every conversation and make sure that somebody stands where it can be said, let two dozen begin, ride a streetcar
to hear the stops called, take a stroll through the park to see that whatever is begun is heard to its end, play every recording, and watch three minutes of play on the midway.
`skate` follows the skaters for fifty seconds: wheels on the floor, half a metre from every post and wall, room for whoever stands in the way. Then it lets them start
from twenty other places in the round, some of them while the park is filling up, and sees that nobody rolls through anybody.
`play` begins and leaves every game from every place the list on the map leads to, wins what a steady hand can win, watches every reel to its end, skates once
round, and tries the keys, the mouse and a finger. In four small windows it makes sure that nothing lies over the way out.
`lamb` watches a whole evening of “Mary's Lamb”: everybody comes on, nobody leaves the boards or walks through anybody, every line is spoken, and by day the band is back.
`ascent` follows one balloon from the empty bag to the empty bag, and then has the visitor let go of the rope too soon, in time and too late.
`signs` looks at every word spelled in bulbs: they follow the middle of the strokes (`bulbText` in `fit.js`), or the word cannot be read at night.
`jump` presses Space and taps in every situation, jumps at everything low, everything tall and every vehicle, and works out all that jumping
brings within reach: each spot needs a way back, and none may be on a track. Its tools are in `workbench/dev/jump.js`.

`dev.html` is the workbench, without the interface (in `workbench/`): `V(hour,x,y,z,lookX,lookY,lookZ)` places the camera,
`BENCH(n)` times frames, `PH(id)` lines up a photograph. `tools/shot.mjs` drives either page in headless Chrome:

    echo '[{"eval":"V(14.5,3.5,1.66,-196,-14,2.6,-180)","wait":300,"shot":"gate"}]' |
      node tools/shot.mjs /tmp/profile http://localhost:8123/dev.html shots - 1600 900

`TOUCH=1` emulates a phone, `AUDIO=1` lets sound start without a click, `BLOCK='*cdn.jsdelivr.net*'` makes requests fail
and `HANG=` with the same pattern leaves them unanswered. Add `?q=light|good|best` to fix the tier.

## Putting it online
Cloudflare serves `site/` as it is, as a Worker of its own without a script (`wrangler.jsonc`). Whatever is merged into `main` goes live within a minute:
Workers Builds runs `npx wrangler deploy`. Only that needs the package in `package.json`; the park, its tools and its checks need nothing installed.
All other pages of bushrod.org come from that site's own repository, but every address there that begins with `/idora-park` lands here.
`site/_headers` holds the security headers, and `site/404.html` is shown for an address that does not exist.
`idora.bushrod.org` sends people on to `bushrod.org/idora-park/`. `site/img/share.jpg` is the picture shown when someone shares
the link.
