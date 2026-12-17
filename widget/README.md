# Rota Ticket: the iPhone widget

> **Work in progress: first draft.** The layouts pass Claude's widget checker in every size, but it hasn't been tried on a phone yet. Expect the design and the wording to change.

A Home Screen widget for Mālgefēran, made with Claude's new iPhone widgets. It looks like a cinema ticket, with two buttons underneath:

- **Check Drive** looks in the rota folder for a photo that hasn't been processed yet.
- **Approve** saves my yes to whatever is showing. The next "do my rota" carries it out.

The ticket shows one thing at a time, most important first: what needs my OK, what a run is doing, a new photo, or my next shift.

## Designs (first draft)

The shifts and events in these pictures are made up.

| State | Small, medium and large |
|---|---|
| Results | ![Results](designs/1-results.webp) |
| Working | ![Working](designs/2-working.webp) |
| Needs approval | ![Needs approval](designs/3-approval.webp) |
| New photo | ![New photo](designs/4-new-photo.webp) |
| Extra large, dark mode and Lock Screen | ![Extra large, dark mode and Lock Screen](designs/5-extra-large-dark-lock-screen.webp) |

## How it works

The widget can't start Claude, so the two pass messages through one Drive file, "Mālgefēran widget status":

1. A rota run builds its status with `widget_status.py` and saves it as the file's description.
2. The widget reads that file, and the rota folder, about every 30 minutes (iOS decides exactly when) or when I tap Check Drive.
3. Approve adds an `ok-<id>` property to the file. A run carries out only the request with that id.

Clean rotas still go into the calendar without asking.

## Files

- `widget.js`, `widget.json`: the widget. The copy on my phone comes from the Claude artifact "Rota Ticket", so a change has to be made there too.
- `designs/`: pictures of this draft
- `../widget_status.py`: builds the status text
- `../RUNBOOK.md`: what each run does for the widget

## Still to do

- Try it on an iPhone, in light and dark mode
- Watch one real rota go through all four steps
- Decide whether the twice-daily check should carry out approvals too (for now only "do my rota" does). Until then, the "Approved" ticket wrongly suggests the next scheduled check will do it
