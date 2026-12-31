# Idora Park, 1912

Walk through Oakland's Idora Park as it was on Wednesday, July 17, 1912. Ride the rides, drive the Shattuck Avenue streetcar, hear what people talk about, and compare the view with photographs of the day. Take a turn at the shooting gallery, put on roller skates, throw peanuts to the bears, sit down for three short films, or hold a smoke balloon by its rope until the man on the trapeze goes up. After dark there is a musical comedy on the big stage, and the mountain turns into a volcano.

**Visit it at <https://bushrod.org/idora-park/>.** It runs in the browser, on computers and phones.

![A summer crowd before the Social Whirl and the Figure 8 Toboggan at Idora Park, with the Oakland hills behind, drawn in 3D](site/img/share.jpg)

## What is known and what is guessed

The ground plan is the Sanborn fire insurance survey of 1911: 39 of its sheets, with 4,432 surveyed buildings. The looks follow photographs and postcards of 1905 to 1915, and the names over the shops come from the city directory of 1910. The conversations are invented, but the news in them is real, most of it from the San Francisco Call of July 1912. The comedy on the stage follows a program of 1908 and a review of 1910 and uses three of its printed songs, but its words and steps are invented. So are the films, most of the other acts and the scoring of the games.

House colors, gardens, the insides of most rides and much else are guesses. Every place has a card that says which is which, and the [sources page](https://bushrod.org/idora-park/sources/) lists everything that was used.

## How it was made

This world was made with AI in a few days at the end of December 2026. A person had the idea, decided what mattered and found many of the mistakes. Claude, Anthropic's AI, did the research, measured the maps and photographs, and wrote the code and the conversations.

| Model | What it did |
|---|---|
| Claude Opus 5.6, in Claude Code | Research, measuring, all of the code, the conversations |
| Claude Haiku 5.5 | Read web pages for the research and checked sources |
| Claude Fable 5.2 | Tested the conversations as somebody who knows nothing about 1912, and edited them |
| Eleven v4, a speech model by ElevenLabs | Speaks the conversations, in 52 voices |

No image generator and no ready-made 3D models were used. Every shape is worked out in code, from the survey, from photographs and postcards, or from a guess where no source shows anything.

## Run it on your computer

```sh
npm start              # http://localhost:8123/
```

This needs Node.js 22 or newer. There is nothing to install and no build step. The page fetches three.js and its fonts from the web.

## Check a change

```sh
npm run check          # everything, two to three minutes
npm run check jump     # one check, by its name
```

The checks open the world in Google Chrome on a Mac. They walk, ride, jump and listen their way through it.

## What is where

- `site/` is everything a visitor gets: the world itself in `js/`, the ground plan in `data/town.json`, the recordings in `voices/`
- `tools/` has the scripts that drew the ground plan from the survey, recorded the voices and check the world
- `workbench/` is a page without the interface, for placing the camera and measuring
- `wrangler.jsonc` tells Cloudflare how to serve `site/`; whatever is merged into `main` goes live by itself
- [NOTES.md](NOTES.md) explains how the world is put together, and says for the rides and the main buildings what is measured and what is guessed

## Where the pictures and sounds come from

The survey, the postcards and the old photographs of the park are in the public domain. The photograph of 5965 Shattuck Avenue (`site/photos/house.jpg`) comes from a private copy, and its photographer is not known. The voices are made by AI: Eleven v4, a speech model by [ElevenLabs](https://elevenlabs.io/), speaks the lines in voices that people offer in its public library. None of those people said the lines themselves. The music is worked out by the page itself, note by note, from tunes that are long out of copyright: "The Stars and Stripes Forever" (1896), "Over the Waves" (1888), "Red Wing" (1907), "Take Me Out to the Ball Game" (1908), "Daisy Bell" (1892), three songs from "Mary's Lamb" (1907 and 1908) and others. The march for Idora Park is new.
