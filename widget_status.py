#!/usr/bin/env python3
"""Build the status text for the iPhone widget (Rota Ticket).

The widget reads one JSON object from the description of the Drive file
"Mālgefēran widget status" (id in config.json, widget.status_file_id). This script prints that
JSON. The run then saves it with the Google Drive tool update_file (fileId, description).

Usage:
  python3 widget_status.py working 2 --note "8 Dec"      step 2 of 4 is under way
  python3 widget_status.py done                          results: shifts ahead, week total
  python3 widget_status.py done --asks asks.json         results, plus things waiting for Will
  add --calendar <id of Will's main Google calendar>     so a tap on a shift opens its event

Steps: 1 Find the photo, 2 Read the rota, 3 Work out hours, 4 Add to calendar.
--note adds a short note (14 letters at most) for each finished step, in order.

asks.json is a list of {"id", "title", "detail", "answer"}:
  id      short and never reused, e.g. "2026-12-22-gym"
  title   the exact change a yes allows, 40 letters at most, e.g. "Move gym to 10:30 on Tue 22"
  detail  why, 30 letters at most
  answer  true when a yes is not enough (Will has to tell us something). The widget then shows Answer.
"""
import argparse
import base64
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from rota import CONFIG, parse_shift, parse_times

ROOT = Path(__file__).resolve().parent
ZONE = ZoneInfo(CONFIG["timezone"])
MAX_TITLE, MAX_DETAIL = 40, 30  # the widget has room for no more


def length(hours):
    minutes = round(hours * 60)
    return f"{minutes // 60}h" + (f" {minutes % 60}m" if minutes % 60 else "")


def link(event_id, calendar_id):
    """The eid that Google Calendar uses in an event's own web address."""
    short = calendar_id.replace("@gmail.com", "@m")
    return base64.b64encode(f"{event_id} {short}".encode()).decode().rstrip("=")


def photo_times(processed):
    return [f["created"] for f in processed["files"] if f.get("created")]


def build(state, step, notes, asks, now, calendar_id=""):
    processed = json.loads((ROOT / "processed.json").read_text())
    events = {}
    for f in processed["files"]:
        events.update(f.get("events") or {})
    weeks = sorted(p for p in (ROOT / "weeks").glob("????-??-??.json"))
    shifts = []
    for path in weeks[-3:]:
        for raw in json.loads(path.read_text())["shifts"]:
            s = parse_shift(raw)
            start, end = s["start_dt"].replace(tzinfo=ZONE), s["end_dt"].replace(tzinfo=ZONE)
            if end <= now:
                continue
            row = {"d": s["date"], "s": s["start"], "e": s["end"], "a": int(start.timestamp()),
                   "b": int(end.timestamp()), "r": s["role"][:7], "h": length(s["paid"])}
            event = events.get(s["date"])
            if event and calendar_id:
                row["l"] = link(event, calendar_id)
            shifts.append(row)
    table = weeks[-1].with_suffix(".md").read_text()
    total = next((line.split(" - ")[-1].strip("* ") for line in table.splitlines() if line.startswith("**")), "")
    seen = max(photo_times(processed), default=CONFIG["widget"]["seen"])
    return {"v": 1, "at": now.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "state": state, "step": step,
            "notes": notes, "seen": max(seen, CONFIG["widget"]["seen"]), "week": weeks[-1].stem, "total": total,
            "shifts": sorted(shifts, key=lambda x: x["a"])[:14], "asks": asks}


def check_asks(asks):
    ids = [a.get("id") for a in asks]
    if len(ids) != len(set(ids)) or not all(ids):
        raise SystemExit("Each ask needs its own id")
    for a in asks:
        if not a.get("title") or len(a["title"]) > MAX_TITLE or len(a.get("detail", "")) > MAX_DETAIL:
            raise SystemExit(f"{a['id']}: title 1 to {MAX_TITLE} letters, detail {MAX_DETAIL} at most")
    return asks


if __name__ == "__main__":
    args = argparse.ArgumentParser(description="Print the widget's status JSON")
    args.add_argument("state", choices=["working", "done"])
    args.add_argument("step", nargs="?", type=int, default=4, choices=[1, 2, 3, 4])
    args.add_argument("--note", action="append", default=[])
    args.add_argument("--asks")
    args.add_argument("--calendar", default="", help="id of Will's main calendar, so a shift on the widget opens its event")
    a = args.parse_args()
    asks = check_asks(json.loads(Path(a.asks).read_text())) if a.asks else []
    print(json.dumps(build(a.state, a.step, [n[:14] for n in a.note], asks, datetime.now(ZONE), a.calendar), ensure_ascii=False, separators=(",", ":")))
