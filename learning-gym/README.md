# Show Up · 练起来

A training tool that teaches as you use it, in English and 中文. You tell it where you are starting from, what you want, how many days you have, what equipment is at home, whether you also go to a gym, and which movements you already do. It writes a plan, lets you choose home or gym on the day, leads each session with a voice and a timer, shows every movement as a moving 3D body, and tells you what to do after a break.

Open `index.html` with a double click. Nothing is installed and nothing is sent anywhere. Your answers stay in this browser.

This is general education, not medical advice. The tool asks a few health questions before the first plan and says when to see a doctor first.

## Format

Every learning game starts by choosing the format that fits its subject. Training is learned by doing it, on a schedule, with someone showing the movement. So this one is a tool first: once a profile exists, the first screen is today's training, and the lessons sit beside the work instead of in front of it. A movement is never explained with words alone. Each one is a jointed body drawn in code, in 3D, that moves through the whole repetition at the real tempo, with the working muscles lit, the breathing shown, and each common mistake animated on the same body. In the gym the tool speaks, because nobody trains with a phone in the hand. The reasons behind the plan are short lessons with one small picture each, and every claim that matters shows where it comes from.

## What is inside

- **Today**: what to do today. A training day shows the session and a Start button. A rest day says so and offers a walk. After a break it says how long the break was, what to do today and why.
- **Profile** (nine short steps, changeable at any time): six health questions, training experience, goals (lose fat, build muscle, get stronger, general health) and the areas to build, training days and minutes, equipment at home (none, dumbbells or kettlebells with their weights, bench, bands, pull-up bar, a barbell with a rack) and whether you go to a gym, sore areas (knee, shoulder, lower back, wrist), the movements you already do and like, and the order of work (sets in a row or rounds).
- **Home or gym, chosen on the day**: with a gym ticked, Today asks where you are training and builds the whole session for that place: at home from what you own, at the gym from machines, a bench, a pull-up bar, a barbell and the full rack of dumbbells. The two versions of a session train the same muscles and take the same turns. Weights are remembered for each place, and a weight that does not exist where you are is replaced by the nearest one that does.
- **Your own movements first**: a plan is built from the movements ticked in the profile. Each session wants the legs, a push, a pull and the trunk (on a split week the parts of that day), and each part takes one of the player's own movements when they have one for it, whatever its job: their bench press stands where the tool would have put a push-up, their pulldown where it would have put a row. Then come the rest of their movements, those not yet in an earlier session first, so the week holds as many of them as it can. Only then anything the tool chooses itself. One movement for a job in a session, so a third press waits and shows as “Not chosen” with a button to use it. One that does not fit (a sore area, equipment that is missing, no room in the minutes) is replaced by the closest movement, and the plan says so. Unfamiliar movements are reached with Swap.
- **Barbell, dumbbells or machines first**: where more than one kind of equipment is there, the equipment step asks which one you reach for first. With the barbell chosen, barbell lifts come first wherever the place has a bar (bench press and Romanian deadlift for everyone; back squat, standing press and bent-over row after the beginner stage, as ACE rates those three advanced), and the barbell bench press also stands where a push-up would. With machines chosen, the machine version comes first at the gym. No preference leaves the plan as it was. A barbell lift starts with the bar alone (20 kg) and moves in 2.5 kg steps; a sore back keeps the loaded squat, the Romanian deadlift and the row out.
- **Newer questions for an older profile**: a profile made before the questions about favourite movements and preferred equipment existed sees one card on Today that opens the questions at the right step, and the profile on the Me page has its own buttons for “My movements” and “My equipment”.
- **Your choice between movements of one job**: on the Plan page each movement that has alternatives carries a Swap button. It lists the other movements that do the same job at that place; one that the equipment or a sore area rules out is shown with the reason and cannot be chosen. The choice is kept in the profile for that place (home and gym separately), survives every rebuild of the plan, and can be handed back to the plan. In the list of your own movements, one that lost its place to another of the same job says “Not chosen” and has a button to use it instead. Records stay with each movement.
- **Plan**: made on the device by plain rules in `src/core.js`. One to three days train the whole body each time; four or more split into upper and lower days when the equipment allows it. Each movement has sets, a repetition range or seconds, and rest. The page shows the week, the block of weeks, how many sets each muscle group gets, a swap for every movement, and the reasons in plain words with their sources.
- **Progression**: reach the top of the range in every set with effort to spare and the next session asks for the next dumbbell, or for a harder version when there is no weight to add. A large step between dumbbells (5 kg to 8 kg) waits until you are three repetitions over the top.
- **Break and return**: the tool knows the date of the last session. Up to 7 days: carry on. 8 to 14: repeat the last session. 15 to 28: one easier week. 29 to 56: two weeks back up. 57 to 84: three weeks. Longer: start the block again. Each step shows the reduced sets and loads and when the old loads return. These steps are the tool's own cautious rule; the lesson on breaks says what the research does and does not show.
- **Session player with a voice coach**: press Start once and put the phone down. The voice names each movement and its target, counts down, counts every repetition at the tempo of the moving figure (with the breathing on the first two), says when to switch sides, times the rest, announces what comes next and moves on by itself. Each set is written down as planned; the rest screen has a Change button for what really happened. The voice is the device's own speech engine, so nothing is downloaded or sent. One button mutes everything; voice and hands-free can each be switched off, and then every step waits for a press as before. Large numbers that read from two metres away. Pause, back, skip, add 15 seconds. A session can be left and picked up again; finishing is recorded.
- **Training record**: the History page (from Today or Me) shows a month as a calendar with the days trained and the days walked, the month's sessions and minutes, and every session in full: date and time, home or gym, how long, and for each movement the reps or seconds of every set, the weight and how it felt. A day on the calendar shows only that day; a movement's name opens its page and Back returns to the record.
- **Today's session can change, the plan does not**: under today's list, "Change today's session" opens the list for moving a movement up or down and for doing a similar movement in its place (the same job, possible at today's place, not in the session already). The change is kept for that day, session and place only (`M.day`, read by `GYM.dayItems`); "Back to the plan's version" drops it.
- **A session under way can change too**: before a set starts and during the rest before a new movement, "Equipment taken?" offers "Do it later" (every set that is left of that movement goes to the end) and "Swap" (a similar movement does the sets that are left; sets already done stay with the first movement in the record). The card of the next movement during a rest is a button: it opens the movement's figure, set-up and key points in a window over the session, which closes by itself when the session moves on.
- **At a gym the equipment comes first**: a gym session presses with dumbbells or a machine instead of a push-up (the barbell only for those who chose it), and the jobs that have equipment come before the body-only ones. A push-up the player named or picked stays. Swap still offers the push-ups.
- **Dumbbell weights are the ones at home**: the equipment step asks "At home" first, with the weights under it, then "At a gym". At a gym a first try names no weight; a weight the player logged carries on as before.
- **Sound**: the sound button of the player (and the Me page) holds the sound cues, the voice coach, the voice volume (20% to 100%, spoken back on each change) and a tick each second during movements done by the clock. The last three seconds keep their own higher beeps.
- **Own movements in the questions**: each card ticks from its name and opens the movement's details from its picture, so a small picture is never the only clue; the same window is used for the next movement in a session.
- **Key points first**: a page with today's movements, their targets, three cues each, the breathing and the mistakes to watch for, which can be read aloud, with the Start button at the bottom.
- **50 movements**, each with its own page: a 3D human body that can be seen from the side, the front, the back or any angle by dragging, with the muscles a movement works lit on its skin, with play, pause, slow motion and a scrubber, or, with one switch, the flat drawing with the path of the hand or hip, joint angles and the line of balance as layers; set-up, the steps tied to moments in the animation, cues, breathing, an easier and a harder version, swaps for other equipment, cautions, and sources.
- **Mistakes under the main figure**: the main figure is always the right form. Directly under it (beside it on a wide screen) each of the movement's two common mistakes is one small figure with its name and how to fix it. It moves in step with the main figure (play, pause, speed, the time bar) and, on the 3D body, turns with it (the angle buttons and a drag); with the flat drawing on, the mistakes are drawn flat. The small 3D figures are drawn by a second context kept off the page and copied into their own canvases (`small3()` in `src/app-a.js`), because the main canvas can only be in one place.
- **Angle buttons beside the mistakes too**: with the 3D body on, the four angle buttons (side, front, back, angle) stand a second time at the top of the "Common mistakes" card and stay pinned under the top bar while the mistakes scroll, so on a phone they are in reach when the large figure has scrolled away. The two sets show the same choice, and a sideways drag on any figure, large or small, turns all of them (`turn3()` in `src/app-a.js`).
- **Cables and machines** (13 of the 50, gym days only): rope triceps pushdown, cable biceps curl, face pull, standing cable chest fly, straight-arm pulldown, cable lateral raise, kneeling cable crunch, machine fly, reverse machine fly, leg extension, seated leg curl, shoulder press machine, and the triceps dip on parallel bars (the bench dip stays as its own, easier movement). Each has its tower or machine drawn flat and in 3D. In the plan, the pushdown, cable curl, shoulder press machine, straight-arm pulldown, cable crunch and bar dip are further choices for jobs that already existed (so they appear under Swap and come first for someone who reaches for machines; the bar dip is never the tool's own choice). The flies, the rear-shoulder work, the side raise and the two leg machines are one-joint jobs of their own (`fly`, `reardelt`, `sidedelt`, `quadiso`, `hamiso`): they never lead a session and come after everything else on a gym day (`more` in `TEMPLATE`, `src/core.js`), or earlier when the player says they already do them. Two pose keys were added for arms that open to the side: `elb` (the elbow as forward and down from the shoulder, `src/rig.js`) and `hz` (half the distance between the hands at that moment, `src/body3d.js`). Their sources were read on 1 January 2027; what could not be confirmed (no page for the kneeling crunch, no coaching page for the bar dip, blocked sites) is on the Sources page.
- **Made for a phone** (thirteenth round): every screen says its key point first and folds the rest (`fold()` in `src/app-a.js`, a `<details>`): a movement page leads with one sentence, the reasons for the plan and the note on the come-back rule open on a tap, and in the questions the movements the player has no equipment for are folded under "Needs other equipment". A setting shows all its choices side by side with the one in use marked (`seg()`): language, text size, kg or lb, and the three speeds on a movement page; the top bar names both languages; the Voice and Hands-free buttons say whether they are on. On Today the session stands above the note about new questions. No short text of the screens is longer than 135 characters (a test holds this).
- **14 lessons** in order, each three short cards with a diagram and two small checks: the first week, how much activity, fat loss, why fat cannot be trained off one spot, how muscle grows, effort, progressive overload, warming up, rest and sleep, eating and protein, soreness and pain, when to stop and get help, breaks, and form. Lessons also say what the idea means for your own plan, and the protein lesson works the numbers out for your body weight.
- **Me**: rank, sessions and streak, waist and weight over time, the log, your profile with a button to change it, language, text size, units, sound, voice coach, hands-free, vibration, moving progress to another device, all sources, and Reset.
- **Sources**: 139 entries (WHO, ACSM, NSCA, AHA, NHS, CDC, ACE, Mayo Clinic and peer-reviewed papers), each with a link. The page also lists what could not be confirmed.

## Safety

- Six questions in the tool's own words before the first plan. An answer that calls for it leads to "talk to a doctor first" with the reason, and the plan starts gently or not at all. For the standard questionnaire the tool links to the PAR-Q+ site.
- Sore areas remove or replace the movements that load them, and say so.
- Stop signs (chest pain, dizziness, shortness of breath out of proportion, sharp joint pain) are in a lesson, on the player and in Sources.

## Files

- `src/rig.js`, `src/rig.css`: the jointed figure, its solver and its flat drawing. The drawing is not built from ovals: each body part has an outline measured from the 3D body standing (`scripts/body/flat.js` prints the measurements) and smoothed by hand, with a head in profile, hands, feet that fold at the toes, muscle shapes placed on the part they belong to, and fine lines for the ribs, the stomach, the knee and the shoulder blade. Each layer (far side, body, near arm) is one filled path with its outline painted under the fill, so the parts join without seams.
- `src/body3d.js`: the same poses as a 3D body, drawn with hand-written WebGL (no library). It hangs the human mesh on the rig's joints, closes or opens the hands around what they hold, bends the toes, and lights the working muscles.
- `src/bodymesh.js`: the human mesh, one block of numbers (about 122 KB, 63 KB gzipped). See “The body” below.
- `src/moves.js`: the 50 movements as poses and timelines. `src/moves-text-a.js`, `src/moves-text-b.js`: their words.
- `src/core.js`: plan, progression, break rule, session steps, progress. No screen code.
- `src/sources.js`, `src/lessons.js`, `src/figs.js`, `src/text.js`: sources, lessons, lesson diagrams, interface words.
- `src/app-a.js`, `src/app-b.js`, `src/app-c.js`: screens and the player. `src/style.css`: the look.
- `scripts/build.js` packs everything into one `index.html` with no network requests.
- `scripts/sheet.js` draws any movement frame by frame for looking at it (the flat figure). `scripts/sheet3.js outdir pushup plank` photographs the 3D body of the named movements: one picture a movement, a row for each view (side, front, back, angle) and a column for each moment from the start to the deepest point (`--loop` spreads the moments over the whole loop, for movements where neither shoulder nor hip travels; `--t=0.5,2` names them; `--fault=id` photographs a mistake). Look at these after any change to `body3d.js` or to a pose. `WALK_SHOT=dir` and `WALK_TEXT=dir` make the walk save a picture and the words of every screen for looking at them. `scripts/walk.js` presses every button in a headless Chrome and also fails on rows of one list that look different, on a text key shown instead of its text, on holes in sentences and on label capitals inside sentences. `scripts/chrome.js` is the small driver they use; it starts Chrome with a software graphics context so the 3D body is drawn in the checks too (`GL=0` leaves it out, and the page then falls back to the flat drawing, as it does on a device without WebGL).

## The body

The 3D body is not drawn by hand. It is made from the MakeHuman project's base mesh (`hm08`), its body shape targets, and its `game_engine` skeleton and skin weights, taken from the project's `mpfb2` repository on GitHub (`makehumancommunity/mpfb2`, folder `src/mpfb/data`). The project's `LICENSE.md` and `LICENSE.ASSETS.md` release these assets as CC0 1.0, public domain; none of the project's code (GPL) is used.

What `scripts/body/` does to it (plain Node, nothing to install):

- shaped as an average young man with trained muscles, then scaled so the limbs have the lengths the rig uses (the upper arm is lengthened the most);
- only the right half is kept and mirrored when the page reads it;
- the head, hands and feet are thinned to about a fifth of their points, the trunk and limbs keep the original faces: 6,403 points and 12,794 triangles once mirrored;
- every point hangs on up to four of 40 bones; long bones are cut into pieces so a turning arm does not pinch;
- fifteen muscle regions are painted on the skin, with a soft shade in the hollows between muscles;
- positions are stored as 16-bit numbers. Nothing is loaded at run time: the mesh is inside `index.html`.

To make the body again, put these files from that folder into `scripts/body/mh-data/` (about 6 MB, not kept in this repo): `3dobjs/base.obj`, `mesh_metadata/basemesh_vertex_groups.json`, `rigs/standard/rig.game_engine.json`, `rigs/standard/weights.game_engine.json`, and from `targets/macrodetails/` the files `african-male-young.target.gz`, `asian-male-young.target.gz`, `caucasian-male-young.target.gz` and `universal-male-young-maxmuscle-averageweight.target.gz`. These were the paths on 2026-12-29; the repository may move things. Then:

```bash
node scripts/body/pack.js male 1.0
```

`node scripts/body/pose.js out.png squat:0.5 pushup:0.5:sag --views=side,front` draws the finished body in any movement without a browser.

Limits: there is one body, a man's. The fingers close around a handle as one shape, they are not posed one by one. Shoulder blades and collarbones do not move.

## Working on it

```bash
node scripts/build.js
```

```bash
node --test test/
```

```bash
node scripts/walk.js
```

Top left on every screen is the game's mark and name: plain on the game's home page (Today), a button back to Today everywhere else. There is no link to the other games in the top bar; the home page ends with one card, "More games / 更多游戏", that opens `../index.html?lang=en|zh`.

In the flat figure a pose may carry `fore` (an angle): the forearm keeps that direction and the upper arm, pointing partly at the viewer, is drawn shorter. The overhead press (forearms upright, elbows out) and the chest press machine (forearms pointing ahead) use it; `LAT` in `src/body3d.js` gives the matching hand width for the 3D body.

Every text is a pair `[English, 中文]`. `?lang=en` or `?lang=zh` picks the language. Progress is saved under `show-up` in `localStorage`, and a small record for the home page under `lwg:learning-gym`.
