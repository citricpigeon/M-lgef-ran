# Runbook: processing a rota

These are the exact steps for every run, whether it was started by the scheduled check or by Will saying "do my rota". Follow them in order.

## 0. Setup

- Clone `citricpigeon/M-lgef-ran` (private) and read `config.json` and `processed.json`.
- You need Google Drive and Google Calendar connected. If either is missing, stop and say which one.

## Widget: progress, approvals and results

**Work in progress: first draft** (see `widget/README.md`). If a widget step fails, carry on with the rota and mention it in the report.

Will's iPhone widget (Rota Ticket) reads one Drive file, "Mālgefēran widget status" (`widget.status_file_id` in `config.json`). `widget_status.py` prints the text. Save it as that file's **description** with the Drive tool `update_file`. Never rename, move or delete the file.

- **Approvals: on-command runs only, before looking for photos.** Scheduled runs skip this step until Will switches it on. Read the file with `get_file_metadata`. Each `ok-<id>` in its `appProperties` is Will's yes to the ask with that exact id in the current description. Carry out only what that ask's title says, confirm it, then remove the property and the ask. Ignore an `ok-` with no matching ask, and never widen a yes to anything else. Check the calendar first: if the event has changed since the ask was written, leave it and ask again.
- **While working on a new photo:** save `working 1`, `2`, `3` and `4` as each step starts (find the photo, read the rota, work out hours, add to calendar), with a short `--note` for each finished step.
- **At the end:** save `done`, with `--calendar <id of Will's main calendar>` and the four notes (photo date, week, total, number of events). Do this after a failed or stopped run too, so the widget doesn't stay on "working".
- **Asks:** put everything that is waiting for Will into `--asks`. If a plain yes settles it, the title is the exact change (40 letters at most). If Will has to tell us something, such as where a "+" goes, set `"answer": true`. Keep asks that are still open from earlier runs.
- **Clean rotas don't need a yes.** Only held shifts, clashes, and changes to events Mālgefēran didn't create go in asks.
- **Nothing new and nothing approved:** leave the file alone.

## 1. Find new photos

List the Drive folder **"Photos of rotas for claude"** (id `1yZulk-CSy8iuz_5lY0UTfhmNN-yLpOo-`). A photo is **new** if its id isn't in `processed.json`. No new photos means the run is finished: say so in one line and stop.

**Downloading:** `download_file_content` returns JSON with a base64 `content` field. Large results are saved to a file, so decode it with Python (`json.load`, then `base64.b64decode`). For `.DNG` (camera RAW), take the largest embedded JPEG preview (search for `FF D8 FF`). Fix the rotation with `PIL.ImageOps.exif_transpose`.

## 2. Read the whole sheet

Look at the image. If it's skewed or low-contrast, crop and zoom into sections. Transcribe **every** cell, not just Will's:

- **Layout:** a Friday-to-Thursday week. Sections from top to bottom are DM, ADMIN, USH or USHER, BOX, EEAAO, BAR, BASE. Each shift's time is printed directly **above** the person's name in the same column.
- **Keep times exactly as printed**, codes included (for example `08:30-16:00DC`, `10:30-19:30+`, `&18:00-23:00`). Treat `=` between two times as `-`. A name highlighted pink is a new starter; ignore the highlight.
- **Dates:** use the printed month and year if they're there. Headers can be wrong (for example "THU 29" after "WED 4"), so count forward from the Friday. Will uploads every week in order, so if there's no month, the new week is the one that follows on from the most recent week in `weeks/` (for example "FRI 6" after the week of Fri 30 Oct is Fri 6 Nov). Take that and don't ask. Only if the printed Friday doesn't follow on (a gap, or a repeat of a week already done) **ask** (on-command) or **skip and flag it** (scheduled).

## 3. Build the week file

Find Will: on the rota his name is `William`. Fuzzy-match it with a SequenceMatcher ratio of 0.8 or more, so "Wiliam" counts but "Will" alone doesn't. If unsure, flag it.

Write `weeks/<Friday YYYY-MM-DD>.json`:

```json
{
  "week_commencing": "2026-10-30",
  "source": "Drive <title> (notes on anything inferred)",
  "shifts": [
    {"date": "2026-11-02", "start": "12:00", "end": "20:30", "role": "Bar", "note": "",
     "dm":   [{"name": "Jack", "start": "08:30", "end": "16:30"}, {"name": "George", "start": "16:00", "end": "22:30"}],
     "team": [{"name": "Richard", "start": "08:30", "end": "16:30", "note": "DC"}]}
  ]
}
```

- **`team`** is everyone else in **Will's section** that day. That's normally Bar.
- **`dm`** is that day's DM-section shifts.
- **Days off:** for every day in the Fri–Thu week that Will isn't working, add an entry to `"days_off"` with that day's `dm`, the bar `team`, and every other section under `areas`, top to bottom as printed (Admin, Usher, Box, EEAAO). **Leave out Base** for now: Will doesn't know what it is yet (`ignore_areas` in `config.json`). If someone's name is printed with no times (common on Admin), record just the name; the event shows the name alone, meaning they could be in at any time. Never add times that aren't printed:

  ```json
  "days_off": [
    {"date": "2026-11-16",
     "dm":   [{"name": "Lila", "start": "08:30", "end": "16:30"}],
     "team": [{"name": "Grace", "start": "10:30", "end": "18:00", "note": "+", "then": {"section": "Usher", "start": "18:00", "end": "23:00"}}],
     "areas": {"Admin": [], "Usher": [{"name": "Grace", "start": "18:00", "end": "23:00"}], "Box": [], "EEAAO": [], "Base": []}}
  ]
  ```

  `rota.py` turns each one into a teal (Peacock) **"Day off – who's in"** event, 12:00–13:00, shown as busy and not counted in Will's hours.
- **"+" after a time** means the person carries on in another area afterwards (for example 10:30–18:00+ on Bar, then 18:00–23:00 on Box or Usher). Find that person's other shift on the same day:
  - **For Will:** add it as its own shift in `shifts` (with its own `role`). `rota.py` links the two and shows a day total. If you can't find the second part, keep the "+" and flag it.
  - **For a team member** (on a working day or a day off): add `"then": {"section": "Box", "start": "18:00", "end": "23:00"}` to their entry, and list them in that second area too. If the second area is printed with no times (for example a stock take), Will has confirmed the link, so give `then` just a `section` and leave the times out. The event says "(no time printed)".
  - **Never guess the second area.** If it isn't on the sheet, leave `then` out. `rota.py` marks that day's events as **held** and lists them under "Waiting on you". On-command runs ask Will, add his answer, and run `rota.py` again. Scheduled runs write everything else and leave held events out until Will answers.
- **Staff meetings** printed anywhere on the sheet go in `"meetings": [{"date", "start", "end", "title": "Staff meeting"}]`, whether or not Will is working that day. If only a start is printed (for example a handwritten "staff meetings 9am"), leave `end` out: meetings last an hour, so `rota.py` makes it 1 hour (`meeting_default_minutes`) and the report says so. If the rota says to attend one of several sessions, add every session with `"choose_one": true`. `rota.py` decides where each goes:
  - **Day off:** its own **red** event (`colorId` 11, Tomato), titled with the start time in capitals, for example **"9 AM STAFF MEETING"**.
  - **Working day, meeting starts before Will's first shift:** its own red event with the meeting's times, then the shift as normal.
  - **Working day, Will is already in when it starts (or it's later that day):** no separate event. It's written into that shift's event ("during this shift" or "after this shift").
  - **Pay:** meetings are paid. On a day off, or outside Will's shift on a working day, the hour is extra. Any part inside a shift is already paid by the shift. "Attend one" sessions count once.
- **Day notes:** lines printed for the day rather than a person (for example "last food 7.30", "bar cls 9", or "eeaao cls" in the Box row, which means the EEAAO person closes Box) go in `"day_notes": {"YYYY-MM-DD": ["Last food 7:30pm", "Bar closes 9pm", "EEAAO closes Box"]}`. They show as a "Today:" line on that day's shift or day-off event.
- **Paid leave:** a day the building is closed and Will is paid anyway (Christmas Day) goes in `"leave": [{"date", "title"}]`, plus `"hours"` once Will says how many it pays. `rota.py` makes an all-day teal "<title> – paid leave" event instead of "Day off – who's in", and counts it in the week only when `hours` is set. When creating it, pass `allDay: true`.
- **`note`** holds codes such as SR, DC, BL or "+". Don't change times because of a code. `rota.py` writes out known codes from `config.json` (SR = stock rotate, DC = deep clean, BL = beer lines, ST = stock take, & = carrying on from a "+" elsewhere). A printed "stock count" is the same job as ST, so record it as `ST`. Unknown codes are kept as printed and flagged in the report. If Will has a code on his own shift, it shows on his event as "Your task".

Then run `python3 rota.py weeks/<file>.json`. It writes `.md` (the table), `.ics` and `.events.json`.

## 4. Check before writing to the calendar

- **Only events that haven't ended yet** go in the calendar. Past weeks are saved with status `history`.
- **Check for duplicates:** list Google Calendar events for those dates and look for "Added by rota-calendar" in the description. Update a matching event instead of creating a new one.
- **Note clashes** with existing events. Don't move anything.
- **Held events** (a `hold` field in `.events.json`) are missing something from the sheet. Never fill the gap yourself.
- **On-command runs:** show Will the table and the events, ask about anything held, and wait for a yes.
- **Scheduled runs:** write only if the dates are certain. Skip held events and list what each one is waiting on in the report. If a shift of Will's itself couldn't be read clearly, write nothing and explain why.

## 5. Write to the calendar

For each entry in `.events.json` (shifts, days off and staff meetings) **without a `hold`**, create the event on the primary calendar with:

- `summary`: copied from the entry (for example "Picture House shift – Bar", "Day off – who's in" or "Staff meeting")
- `startTime` and `endTime`: local time, no timezone offset
- `colorId`: copied from the entry ("3" Grape for shifts, "7" Peacock for days off, "11" Tomato for meetings)
- `description`: copied exactly from `.events.json`
- `notificationLevel`: "NONE"
- the default reminders

After each create, confirm the event exists before moving on. If a create call returns no result, list the events first and only retry the ones that are missing.

## 6. Save

- Add the photo to `processed.json` with its week, its status (`calendared` or `history`) and the calendar event ids, plus `"created"`: its Drive `createdTime`, exactly as Drive gives it. The widget uses that to tell which photos are new.
- Commit `weeks/` and `processed.json` with a message like "Process rota w/c 2026-11-06 (5 shifts, 41h)", then push.
- A normal run is **not** a change to the system, so don't add a `CHANGELOG.md` entry or a Searu post.

## 7. Report

One short message: the week, Will's shifts in a table, the total hours, his next shift, anything flagged, and what went into the calendar.

## Changing the system

If Will asks to change how any of this works, update `rota.py`, `config.json` or this runbook. Then add a numbered update to `CHANGELOG.md` and draft a Searu post (see `CLAUDE.md`).
