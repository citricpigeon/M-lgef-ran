# Changelog

Every request made while building Mālgefēran is logged here as an **update**, with a type, what was asked, and what changed in how the system works.

Updates that changed how the system works get a post on Searu (code `mg`). Questions that changed nothing are logged here only.

**Types**
- **Design:** decides how the system should work
- **Research:** answers a question; no change to the system
- **Build:** code or infrastructure
- **Feature:** a new thing the system can do
- **Data:** reads or reports on rotas without changing the system
- **Docs:** documentation and publishing

---

## U01 · Design · 1 Nov 2026, 13:22
**Asked:** Upload a photo of the paper rota, have AI pull out one person's shifts, hours per shift and weekly total, put them in a table and import them into Google or any calendar. Run when a photo arrives, then go dormant.
**Changed:** First design. Telegram bot as the upload button, Google Apps Script to host, Claude API to read the image, code to do the maths, Google Calendar plus `.ics` as output. Rules set from the start: confirm before writing, no duplicates, shifts past midnight end the next day, ask for the week's date if it's missing.
**Searu:** mg-01

## U02 · Research · 13:25
**Asked:** Apart from the Claude subscription, is everything else free?
**Changed:** Nothing. Found that Telegram, Apps Script and Google Calendar are free, but the Claude API is billed separately from the subscription (about 1p a photo).
**Searu:** none (folded into mg-02)

## U03 · Design · 13:33
**Asked:** Build it so I upload the image to Claude, it runs the program, saves to a new repo and exports to calendars.
**Changed:** Moved from a hosted bot to running inside Claude on the subscription: a Claude Project as the front door, a script in a GitHub repo, and calendar connectors. No API key, bot or server.
**Searu:** mg-02

## U04 · Build · 13:44
**Asked:** Here's the repo: `citricpigeon/M-lgef-ran`.
**Changed:** Repo attached. `rota.py` v1 turns a week's shifts into a table, hours per shift, a weekly total and an `.ics` file. It handles overnight shifts, has optional unpaid-break rules, and gives each event a stable ID so re-imports update instead of duplicating. `config.json` added. Push was blocked until the Claude GitHub App was installed. Commit `6d1b264`.
**Searu:** mg-03

## U05 · Build · 13:48
**Asked:** Do you have access now?
**Changed:** First push to `main` succeeded. No change to how it works.
**Searu:** none (folded into mg-03)

## U06 · Feature · 13:51
**Asked:** Can you see my Drive folder "Photos of rotas for claude"?
**Changed:** Google Drive became the input. Read 5 rotas and learned the layout: Friday-to-Thursday weeks, department sections, time printed above the name. Found the name on the rota is "William", that dates are often missing, that names have typos, and that the rota uses codes (SR, DC, BL, +, &). Three dated weeks ran through `rota.py`.
**Searu:** mg-04

## U07 · Feature · 14:04
**Asked:** Show me how you'd analyse the 28 Aug – 3 Sep rota, and the data.
**Changed:** Set the reading method: transcribe the whole sheet (89 cells, 84 shifts, 19 names), then match the name in code with fuzzy matching ("Wiliam" matches, "Will" alone doesn't) and list every odd cell. Reading the full sheet catches errors and is what makes the bar-team feature possible later.
**Searu:** mg-05

## U08 · Data · 14:06
**Asked:** Show me all the data for William.
**Changed:** Nothing. Reported 23 shifts across 5 rotas (182h 30m, 36h 30m a week on average, 12:00 the most common start) and saved them to `history/william_all_shifts.csv`.
**Searu:** none

## U09 · Feature · 14:08
**Asked:** Look at the whole Drive folder and find the newest.
**Changed:** It can now pick out new photos by upload time, read camera RAW (DNG) files through their built-in preview, and work out a missing month from the staff on the sheet and the week before. The newest upload was 4–10 Sep: 41h.
**Searu:** mg-06

## U10 · Feature · 14:14
**Asked:** I uploaded this week's rota. What day is it, and when is my next shift?
**Changed:** It can now answer "what's today, and what's next" from the current rota. It coped with a sheet whose Wednesday and Thursday headers said "OPEN AT 9.30" and whose footer printed Thursday as "THU 29". The week of 30 Oct: 44h 30m, with the next shift Mon 2 Nov 12:00–20:30.
**Searu:** mg-07

## U11 · Feature · 14:15
**Asked:** Can you put that into my Google Calendar now?
**Changed:** First live write to Google Calendar: Mon, Tue and Wed shifts. It checked for existing events and clashes first. When the first attempt only created one event, it re-checked before adding the rest, so nothing was duplicated.
**Searu:** mg-08

## U12 · Feature · 14:19
**Asked:** Make them purple, show who I'm working with on the bar, and split openers (start 8–10:30am) from closers (start 2pm or later).
**Changed:** Events set to Google colour 3 (Grape). The description now lists the bar team under OPENING, MID and CLOSING. This is built into `rota.py` with the cut-offs in `config.json`, and it also writes `.events.json`. Commit `675d9ea`.
**Searu:** mg-09

## U13 · Feature · 17:49
**Asked:** The repo is private. Grape is right, 10:30 is right, and add the duty manager.
**Changed:** A DM line was added to every event (for example "Jack 08:30–16:30 → George 16:00–22:30"). Settings confirmed. Processed weeks and history pushed, now that the repo is confirmed private. Commit `7afff70`.
**Searu:** mg-10

## U14 · Docs · 17:52
**Asked:** Create a project folder in `C:\Projects`, write a README covering the whole flow from a Drive upload to the calendar, log every prompt as an update, and post each change to Searu.
**Changed:** Added `README.md`, `CHANGELOG.md`, `RUNBOOK.md`, `CLAUDE.md` and `processed.json`. Created `C:\Projects\Mālgefēran`. Two ways to start a run: a scheduled check of the Drive folder at 08:37 and 17:37 UK time (it only writes to the calendar when every shift was read clearly), and a "do my rota" skill that confirms before writing. Searu project page `malgeferan`, draft posts mg-01 to mg-11 plus the mg-99 overview, and two new skill names: Automation and Document extraction. Commit `60ec920`.
**Searu:** mg-11

## U15 · Feature · 18:09
**Asked:** Here's the origin and meaning of the name (from Gemini, to fact-check). Unpaid breaks don't matter. SR is stock rotate, DC is deep clean and BL is beer lines.
**Changed:** Code meanings added to `config.json`, so `rota.py` now writes them out in full: "Richard 08:30–16:30 (DC – deep clean)", plus a "Your task" line if Will has a code on his own shift. Hours are confirmed as clock-on to clock-off, so the table drops its break columns unless break rules are switched on, and it gains a Task column. Mon and Tue events in the calendar updated. The name's meaning was checked against Bosworth-Toller and added to the README. Three Gemini claims were corrected: *ġefēran* is a weak verb, not strong class 7; it means "to go, reach, attain", not "travel together" or "bring into harmony" (the companion sense belongs to the noun *ġefēra*); and *ē* is said "ay", not "air".
**Searu:** mg-12 (the name goes on the project page and in mg-99)

## U16 · Feature · 18:17
**Asked:** "+" means carrying on somewhere else afterwards (for example 10:30–18:00 on Bar, then 18:00–23:00 on Box or Usher). Staff meetings should be red events of their own, at the time on the rota. Nobody knows what ST means yet, so ignore it and note that it's unknown.
**Changed:**
- **"+":** If Will's shift has "+", his next shift that day is read as its own event, and both events show the link ("Then: Box 18:00–23:00", "Before this: Bar 10:30–18:00") and a day total. If the second part can't be found, the event says to check the sheet. For team members, the event shows where they go next ("then Box 18:30–22:00").
- **Staff meetings:** read from the rota into `meetings`, and created as red events (`colorId` 11, Tomato) whether or not Will is working. "Attend one" sessions are all added and labelled.
- **Unknown codes:** ST is now listed as not known, and events show "ST – meaning not known yet" until Will confirms it. "&" is marked unconfirmed.
- Tested on a made-up week (`weeks/example.json`). This week's real events come out identical. The 4–10 Sep rota's 9–10am meetings were recorded in its week file. That week is in the past, so nothing was added to the calendar.

**Searu:** mg-13

## U17 · Feature · 4 Nov 2026, 18:36
**Asked:** "dels" is deliveries.
**Changed:** `DELS` added to the codes in `config.json`, so Will's Thursday 12 Nov event reads "Your task: DELS – deliveries" rather than the raw code.
**Searu:** mg-14

## U18 · Docs · 18:36
**Asked:** It is November. I'll give each week, so it should keep progressing in order.
**Changed:** `RUNBOOK.md` now treats the weeks as arriving in order. When no month is printed, the new week is the one that follows the most recent week in `weeks/`, and the run takes that without asking. It only asks (on-command) or skips and flags (scheduled) when the printed Friday doesn't follow on, for example a gap or a repeat. Scheduled runs can now calendar a monthless sheet that follows on, instead of stopping.
**Searu:** mg-15

## U19 · Feature · 17 Nov 2026, 16:37
**Asked:** On days I'm not working, add a pretend shift from 12:00 to 13:00 in light green. It should show who's DM all day, who's on bar, and who else is in the building and when. Working days stay as they are. Staff meetings become blue: plain on a day off, folded into my shift if I'm already in, or their own event with times if they're before my shift. If someone's area after "+" isn't on the rota, don't make it up — ask.
**Changed:**
- **Days off:** the week file gains `days_off` (DM, bar `team` and every other section under `areas`). `rota.py` makes a **"Day off – who's in"** event, 12:00–13:00, Google colour 2 (Sage). It shows as busy, has no reminder and isn't counted in the hours. The bar team is split into openers, mids and closers like a shift; everyone else is listed by area with their times. People on "+" show in both areas.
- **Staff meetings:** now Google colour 9 (Blueberry) instead of red. On a day off they're their own event with nothing else on them. If one starts before Will's first shift, it's its own event with its times. If he's already in when it starts, or it's later that day, it's written into that shift's event instead of being a separate event. Meeting time now counts towards the week (less any overlap with a shift); "attend one" sessions count once.
- **Nothing made up:** a "+" with no second area on the sheet, or a day off whose staff weren't read, marks that day's events as **held**. On-command runs ask; scheduled runs add everything else and leave the held day out until Will answers.
- Tested on a made-up week covering every case (`weeks/example.json`). The real shift events for w/c 6 Nov and 13 Nov come out identical to before.
**Searu:** mg-16

## U20 · Build · 17 Nov 2026, 17:05
**Asked:** Re-read this week's rota and add the new day-off event to my days off, including Monday 16th.
**Changed:** The Admin row on the sheet sometimes has names with no times (Cath on Mon 16, Cath and Rich on Tue 17). Day-off events used to need a time for everyone and would crash. `rota.py` now shows these people as "no times printed" rather than making times up. Other events come out the same as before.
**Searu:** mg-17

## U21 · Feature · 17 Nov 2026, 17:09
**Asked:** Ignore the Base row for now, as I don't know what it is. No idea what "&" means either. If no times are printed, don't show any. Just show them as in, at any time.
**Changed:**
- **Base left out:** new `ignore_areas` setting in `config.json` (set to Base). Ignored sections don't appear on day-off events and a "+" in them never holds a day. The runbook says not to record Base for now.
- **No times printed:** the person is shown by name alone (replacing U20's "no times printed"), meaning they could be in at any time. Times are still never made up.
- **"&":** still unknown. `config.json` notes that Will doesn't know either.
- This week's Mon 16 and Tue 17 day-off events were updated to match. Every shift event comes out the same as before.
**Searu:** mg-18

## U22 · Feature · 3 Dec 2026, 17:56
**Asked:** Make staff meetings a colour that stands out from the purple, green and blue on my calendar, titled just "9 AM STAFF MEETING" in capitals. Meetings usually last an hour and are paid: on a day off that's an hour's pay, on a working day it's an extra hour if it's outside my shift, and included if it's inside one. Add this to the rota skill.
**Changed:**
- **Colour and title:** meeting events are now Google colour 11 (Tomato, red) instead of 9 (Blueberry), titled with the start time in capitals ("9 AM STAFF MEETING", "2:30 PM STAFF MEETING (ATTEND ONE)"). Day-off events now point to "the red event". New settings `meeting_color_name` and `meeting_default_minutes` in `config.json`.
- **One hour by default:** a meeting with only a start printed lasts `meeting_default_minutes` (60). The report marks it "no end printed, so 1h assumed".
- **Pay:** the counting already matched what Will described (extra on a day off or outside a shift, nothing extra inside one). Meeting events now say what they add ("Paid: adds 1h 00m to your week").
- **Skill:** the do-my-rota skill now spells out the meeting rules.
- Tested on `weeks/example.json` plus two made-up start-only "attend one" sessions. Shift events come out identical. The live w/c 4 Dec events were updated to match; past weeks were left alone.
**Searu:** mg-19

## U23 · Design · 3 Dec 2026, 18:10
**Asked:** Expand the project and skill so that, as well as doing my weekly rota, it organises and maintains my whole calendar. Don't edit or remove anything built so far.
**Changed:**
- **New second job:** `CALENDAR.md` covers four things, all chosen by Will: tidy-ups (duplicates, doubled calendars, repeating events that should end, unanswered invites), clash checks against shifts and staff meetings, colouring every event by category, and plain-words adds.
- **When:** on command ("sort my calendar"), plus a clash check and colouring for the week after every rota run.
- **Freedom:** it can recolour any upcoming event without asking. Moving, editing, deleting, ending a series, answering invites and writing to the Family calendar all wait for a yes. Rota events are off-limits to the calendar side.
- **Settings:** new `calendar` block in `config.json`: a 4-week window, a 30-minute clash buffer, and a proposed palette of seven categories. Grape, Sage and Tomato stay reserved for the rota. Staff meetings stay red (Will confirmed).
- **Skill:** do-my-rota now also triggers for calendar requests and points to `CALENDAR.md`.
- Nothing in `rota.py`, `RUNBOOK.md` or existing events changed.
**Searu:** mg-20

## U24 · Feature · 3 Dec 2026, 18:12
**Asked:** Those are the right colours. Give 15 minutes either side of a shift for travel. Change the day-off colour so it doesn't clash with Family.
**Changed:**
- **Palette confirmed** as proposed in U23.
- **Clash buffer:** `calendar.clash_buffer_minutes` is now 15 (was 30).
- **Day-off events:** now Google colour 7 (Peacock, teal) instead of 2 (Sage, light green), which was too close to Family's Basil. Peacock was the only colour nobody was using. `config.json`, the `rota.py` fallback, the runbook, the README and the skill all match. This week's upcoming day-off events were recoloured; past ones were left alone.
**Searu:** none (folded into mg-20, still a draft)

## U25 · Data · 3 Dec 2026, 18:17
**Asked:** End measurement day and photo day with the cut, accept the bins invite, skip the gym on the 25th only, and keep both holiday calendars.
**Changed:**
- **First calendar tidy-up carried out:** measurement day now ends Sun 20 Dec and photo day ends Thu 17 Dec. Both were recreated with an end date and the open-ended originals deleted. Gym on Fri 25 Dec removed (that day only). "York - Bins" accepted.
- **Keeping both holiday calendars:** new `calendar.keep_doubled_calendars` note in `config.json`, so tidy-ups stop flagging them.
- **Runbook:** `CALENDAR.md` now explains how to end a series, since the connector can't edit a repeat rule.
**Searu:** none (folded into mg-20, still a draft)

## U26 · Feature · 3 Dec 2026, 18:47
**Asked:** On a day off with a staff meeting, make the gym start 30 minutes after the meeting. The walk from work to the gym takes about 10 minutes.
**Changed:**
- **New rule** in `CALENDAR.md`: on a day off with a staff meeting, that day's gym instance moves to start 30 minutes after the meeting ends and keeps its length. It doesn't need a yes. If the new slot clashes, it asks instead.
- **Settings:** `calendar.gym_after_day_off_meeting_minutes` (30) and `calendar.walk_work_to_gym_minutes` (10) in `config.json`.
- **Applied:** after Will said yes, Tue 8 Dec (9 AM meeting) gym moved from 06:30–08:00 to 10:30–12:00.
- **Skill:** the calendar section of do-my-rota now includes the rule.
**Searu:** mg-21

## U27 · Feature · 3 Dec 2026, 19:02
**Asked:** Add the 8 nights of Hanukkah. On work days, put it before work with a note of when sundown is, and that I'll book my break or take a 5–10 minute religious break to cover it. On days off, put it at sundown. Where there's no rota yet, put it at sundown and re-time it by these rules once the rota is in. Colour it with family.
**Changed:**
- **New rule** in `CALENDAR.md` for religious observances: sundown on days off, a reminder before the shift on work days, Friday before sundown, Saturday at nightfall, and provisional at sundown when there's no rota. Provisional events are re-timed after every rota run without needing a yes.
- **Applied:** Hanukkah, 4–11 Dec 2026. Nights 1, 2, 6 and 7 are before shifts, nights 3–5 are at sundown, and night 8 (Fri 11) is provisional at sundown. All are Basil. Sundown and nightfall were calculated for York.
- **Settings:** "hanukkah", "shabbat" and "religious" added to the Family & home category.
**Searu:** none. Will chose not to post it (personal).

## U28 · Data · 8 Dec 2026, 20:10
**Asked:** ST means stock take: counting all the stock in the building. It's a set job someone is given.
**Changed:**
- **Codes:** ST moved from `unknown_codes` to `codes` in `config.json`, so events now read "ST – stock take – counting all the stock in the building" instead of "meaning not known yet".
- **Runbook:** a printed "stock count" (as on Tue 15 Dec) is recorded as ST.
- **README:** the codes table and open questions match. Only "&" is still unknown.
**Searu:** mg-22

## U29 · Data · 8 Dec 2026, 20:18
**Asked:** (about Mon 21 Dec) Kieran is doing everything everywhere for most of his shift, then he's responsible for the close on bar. Anna's name is pink because she's new, so they're showing which shift she's on.
**Changed:**
- **Codes:** "&" moved from `unknown_codes` to `codes`. It marks someone carrying on from a "+" shift elsewhere (for example, EEAAO then closing bar). No codes are unknown now.
- **Sections:** new `sections` note in `config.json`: EEAAO is "Everything Everywhere All At Once", a floating role.
- **Rota notes:** a pink-highlighted name is a new starter, so the highlight is ignored.
- **README and runbook:** both match.
**Searu:** none (folded into mg-22, still a draft)

## U30 · Feature · 8 Dec 2026, 20:18
**Asked:** Shifts usually start at 08:30, but when the header says the building opens earlier than the usual 10:30 (for example "open at 8.45"), someone like Ben comes in at 07:45 to open it.
**Changed:**
- **Openers:** `opening_start_range` is now 07:00–10:30 (was 08:00–10:30), so early openers like Ben 07:45 on Wed 16 Dec are listed under OPENING instead of MID. The `rota.py` fallback and the README match.
**Searu:** none (folded into mg-22, still a draft)

## U31 · Build · 8 Dec 2026, 20:18
**Asked:** (Tue 15 Dec) Yes, Lottie's "+" goes to the stock count, which is printed with no times.
**Changed:**
- **`rota.py`:** a `then` can now have just a section and no times. It shows as "then Stock take (no time printed)" instead of holding the day.
- **Runbook:** says when to use it (only when the second area is on the sheet and the link is clear or confirmed).
**Searu:** none (folded into mg-22, still a draft)

## U32 · Feature · 17 Dec 2026, 11:42
**Status:** work in progress, first draft. Not tried on a phone yet.
**Asked:** An iPhone Home Screen widget with two buttons: one to look for a new rota in Drive, one to approve anything waiting. It shows progress, what needs approval, or the results. Then: put it in the repo with the designs, marked as a work in progress and first draft.
**Changed:**
- **Widget:** "Rota Ticket" in `widget/`, made with Claude's new iPhone widgets. Check Drive looks in the rota folder. Approve saves a yes for the next "do my rota".
- **Designs:** first-draft pictures of every state in `widget/designs/`, with made-up shifts.
- **New `widget_status.py`:** builds the status the widget reads (step, requests, shifts ahead, week total) from `weeks/` and `processed.json`.
- **Runbook:** new widget section. Runs save their progress and list what is waiting. Only on-command runs carry out approvals for now.
- **Settings:** new `widget` block in `config.json`. New photos also get a `created` time in `processed.json`.
- **Approvals:** Will chose that only things that need him wait. Clean rotas still go straight in.
**Searu:** mg-23

## U33 · Feature · 19 Dec 2026, 17:56
**Asked:** (w/c 25 Dec) Christmas Day is counted as paid leave. Yes, "eeaao cls" means the EEAAO person closes Box, and yes, put the bar closing time on the shift events.
**Changed:**
- **Paid leave:** new `leave` list in the week file. `rota.py` makes an all-day teal "Christmas Day – paid leave" event instead of an empty "Day off – who's in", lists it under "Paid leave" in the table, and adds its hours to the week only once `hours` is set.
- **Day notes:** new `day_notes` in the week file for things printed for the day, not a person (last food, bar close, EEAAO closes Box). They show as a "Today:" line on that day's event.
- **Settings:** `rota_notes` in `config.json` records what "eeaao cls" means and that last-food and bar-close lines are day notes.
- **Runbook:** says when to use both.
**Searu:** mg-24 (draft)
