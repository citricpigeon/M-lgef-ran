# Runbook: looking after the whole calendar

Mālgefēran's second job. The rota side (`RUNBOOK.md`) puts Will's shifts in. This side keeps the rest of his calendar tidy, colour-coded and clash-free. It never changes how rota events are made.

## When it runs

- **On command.** Will says things like "sort my calendar", "tidy my calendar", "check my calendar" or "add … to my calendar".
- **After every rota run**, on-command or scheduled. Once the week's shifts are in, do a **clash check** and **colouring** for that Fri–Thu week (sections 2 and 3). Leave tidy-ups for on-command runs.

## Scope

- **Window:** from now to 4 weeks ahead, unless Will names a range. Never touch events that have already ended.
- **Calendars:** read the primary calendar (`citricpigeon@gmail.com`) and **Family**. The UK holiday calendars are read-only.
- **Rota events are off-limits here.** Anything with "Added by rota-calendar" in its description (shifts, day-off events, staff meetings) keeps its own colour and text. Change those only through `RUNBOOK.md`.

## What it can do without asking, and what needs a yes

| Action | Freedom |
|---|---|
| Set the colour of any upcoming event (except rota events) | **Do it**, then list what changed |
| Create an event Will asked for in plain words | **Do it** if nothing clashes. If something does, show the clash and wait |
| Move, retime, rename or edit an event it didn't create | **Ask first** |
| Delete anything, end a repeating series, answer an invite | **Ask first** |
| Write to the Family calendar | **Ask first** |
| Unsubscribe from a calendar | It can't (the connector doesn't support it). Tell Will how |

On scheduled runs nobody is there to say yes. Do the "Do it" rows and list the rest in the report as "Waiting on you".

## 1. Tidy-ups (on command)

Look for, and list:

- **Duplicates:** same title and start time on the same day, on the primary calendar or across calendars. Suggest which one to remove.
- **Doubled calendars:** two subscriptions showing the same thing (for example two UK holiday calendars, so bank holidays appear twice). Skip any pair listed in `calendar.keep_doubled_calendars`.
- **Stale repeating events:** a series whose description mentions an end date or a final week that's already passed or coming up, but the series repeats forever. Suggest ending it on that date.
- **Unanswered invites:** events where Will's response is still "needs action". Ask whether to accept, decline or leave them.
- **Events with no colour** that `calendar.categories` in `config.json` can't place. Ask which category they belong to and add the keyword to config if Will says to.

**Ending a series (after a yes):** the connector can't change how an event repeats. Create a copy of the series with the same title, start, length, colour, reminders and description, and an `UNTIL` date in its RRULE. List events to check that the last date is right, then delete the original series. To skip one date only, delete that single instance.

## 2. Clash checks (on command, and after every rota run)

Compare every upcoming event against Will's **shifts** and **staff meetings**:

- **Overlap:** any event that overlaps a shift or a meeting.
- **No gap:** an event that ends less than `calendar.clash_buffer_minutes` before a shift starts, or starts less than that after one ends (travel time).
- **Ignore:** "Day off – who's in" events (they're placeholders, not plans), all-day events marked free (like "York - Bins"), and holidays.

Report each clash in one line: what clashes, with which shift, and by how much. **Never move anything to fix a clash.** Suggest a fix and wait.

### Day off with a staff meeting: move the gym

On a **day off** with a staff meeting (a red "STAFF MEETING" rota event), that day's gym session moves to start `calendar.gym_after_day_off_meeting_minutes` (30) after the meeting ends. It keeps the same length. The 30 minutes covers the walk from Picture House to the gym (`calendar.walk_work_to_gym_minutes`, about 10). For example, a 09:00–10:00 meeting moves the gym to 10:30–12:00.

- Move **that one instance only**, never the series.
- Will approved this rule, so it doesn't need a yes each time. It runs after every rota run and on command.
- If the new slot clashes with anything other than the "Day off – who's in" placeholder, don't move it. Show the clash and ask.
- If the meeting is cancelled or moved, put the gym back to its usual 06:30–08:00, or re-time it from the new meeting.
- Working days with a meeting are unchanged.

### Religious observances (Hanukkah and similar)

Will's rules for nightly observances such as Hanukkah candle lighting:

- **Day off:** schedule it **at sundown** in York, for 30 minutes.
- **Work day:** schedule a 15-minute reminder in a free slot **before the shift** (for example 11:00 before a 12:00 start). The description gives that day's sundown time, the shift times, and: "Book your break to cover sundown, or take a 5–10 minute religious break so it's covered."
- **Friday:** light before sundown, ahead of the Shabbat candles. Say so in the description.
- **Saturday:** light at nightfall, after Shabbat ends (sun 8.5° below the horizon). Give the nightfall time.
- **No rota yet for that day:** put it at sundown as **provisional** and say so in the description.
- **After every rota run:** re-time every provisional observance event in that week by these rules, update its description, and drop the "Provisional" line. This counts as pre-approved, like the gym-after-meeting rule.
- Work sundown and nightfall out in code for York (53.96, -1.087), for example with `astral`. Never guess them.
- Colour: Family & home (10 Basil).

## 3. Colouring (on command, and after every rota run)

Match each upcoming event without a rota tag to a category in `calendar.categories` (title, then location, then description; first match wins), and set its `colorId`. Recurring events: colour the whole series, not single instances. This also recolours the series' past instances, which is fine: colour is the one change allowed to reach back. If an event already has a colour Will set by hand that doesn't match its category, ask before changing it.

Reserved colours, never used for anything else: **3 Grape** (shifts), **7 Peacock** (day off), **11 Tomato** (staff meetings).

## 4. Plain-words adds (on command)

For "dentist Tues 3pm", "drinks with Sam Friday after work" and similar:

1. Work out the date from today. If the day, time or length is unclear, **ask**. Never guess a time. "After work" means after that day's shift ends, so look it up.
2. Default length is 1 hour unless Will says otherwise or the category sets one.
3. Pick the category and colour.
4. Run the clash check against that day's shifts and meetings.
5. No clash: create it on the primary calendar with the default reminders and `Added by Mālgefēran (calendar).` at the end of the description. Clash: show it and wait.
6. Confirm the event exists.

## 5. Report

One short message:

- **Done:** colours set, events added
- **Clashes:** one line each
- **Waiting on you:** each thing needing a yes, numbered so Will can answer "yes to 1 and 3"

Then carry out whatever Will says yes to and confirm each change.

## Changing this side

Same rules as the rota side: update this file or `config.json`, add the next numbered update to `CHANGELOG.md`, and draft a Searu post (see `CLAUDE.md`).
