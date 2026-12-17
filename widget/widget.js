// Mālgefēran: a cinema ticket that says what the rota run is doing. Two keys: Check Drive, Approve.
// Each rota run writes 1 JSON object into the description of STATUS. Approve writes 1 property "ok-<id>" onto that file.
const STATUS = "1fIxNbI4rbC33lNvNEcOdnT4f-ad4MJ6g", FOLDER = "1yZulk-CSy8iuz_5lY0UTfhmNN-yLpOo-";
const RUNS = ["08:37", "17:37"];   // when the scheduled rota check starts, UK time
const STEPS = ["Find the photo", "Read the rota", "Work out hours", "Add to calendar"];
const DOING = ["Finding the photo", "Reading the rota", "Adding up hours", "Adding events"];
const EVERY = 30, STUCK = 45 * 60000;

const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const GROUND = { light: "#5B1E78", dark: "#240C31" }, PAPER = { light: "#F7EEFC", dark: "#552A6E" };
const INK = "#FFFFFF", GRAY = "#FFFFFFC7", PINK = { light: "#2B0F3A", dark: "#FFFFFF" }, PGRAY = { light: "#2B0F3ABF", dark: "#FFFFFFBF" };
const ALERT = { light: "#B3261E", dark: "#FFB4A9" };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const p = (s, font, weight, o = {}) => t(s, font, weight, { color: PINK, ...o });

const wd = (x, ctx) => sayDay(dayOf(x.d), ctx.locale, { weekday: "short" }) + " " + partsOf(dayOf(x.d)).n;
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const num = v => (Number.isFinite(v) ? v : 0);
const list = v => (Array.isArray(v) ? v.filter(x => x && typeof x === "object") : []);
const hour = (s, ctx) => { if (!ctx.units || ctx.units.hours !== 12) return s; const [h, m] = s.split(":"); return (+h % 12 || 12) + (m === "00" ? "" : ":" + m) + (+h < 12 ? "am" : "pm"); };
const span = (x, ctx) => hour(x.s, ctx) + "–" + hour(x.e, ctx);

const clock = (ctx) => { const q = {}; for (const { type, value } of formatOf("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ctx.now))) q[type] = value; return q.hour + ":" + q.minute; };
const nextRun = ctx => { const now = clock(ctx); return "Next rota run " + hour(RUNS.find(x => x > now) || RUNS[0], ctx); };

// What the widget says now. The order is the order of what matters.
const viewOf = ctx => {
  const s = ctx.state, now = ctx.now, open = [...s.asks.filter(a => !a.ok && !a.answer), ...s.asks.filter(a => !a.ok && a.answer)], i = open.length ? s.pick % open.length : 0, q = open[i], ahead = s.shifts.filter(x => x.b * 1000 > now), next = ahead[0];
  const v = { open, ahead, next, rest: ahead.slice(1) };
  if (!s.at) return { ...v, kind: "empty", label: ctx.loadError ? "Not loaded" : "Opening", big: ctx.loadError ? "No status now" : "One moment", meta: "Picture House rota", icon: ctx.loadError ? "cloud-slash" : "ticket" };
  if (q) return { ...v, kind: "needs", label: open.length > 1 ? (q.answer ? "Answer " : "Your OK ") + (i + 1) + " of " + open.length : q.answer ? "Needs an answer" : "Needs your OK", big: q.title, meta: q.detail, icon: "warning-circle", ask: q, others: open.filter(a => a !== q) };
  if (s.mode === "working") { const stuck = now - s.at > STUCK;
    return { ...v, kind: "working", label: stuck ? "Rota run stopped" : "Working on rota", big: DOING[s.step - 1] || DOING[0], meta: "Step " + s.step + " of " + STEPS.length, icon: stuck ? "warning-circle" : "hourglass", stuck }; }
  if (s.asks.length) return { ...v, kind: "approved", label: "Approved", big: "Ready to run", meta: nextRun(ctx), icon: "check-circle" };
  if (s.fresh) return { ...v, kind: "fresh", label: "New in Drive", big: s.fresh > 1 ? s.fresh + " rota photos" : "New rota photo", meta: nextRun(ctx), icon: "image" };
  if (next) return { ...v, kind: "shift", label: next.a * 1000 <= now ? "On shift now" : dayOf(next.d) === dayOf(now, ctx.timeZone) ? "Shift today" : "Next shift", big: span(next, ctx), meta: next.r, shift: next };
  return { ...v, kind: "none", label: "Rota is done", big: "No shifts ahead", meta: "Waits for a new photo", icon: "ticket" };
};

// The ticket: 1 Path with 2 bites, and a dashed tear line between them. side: the tear runs down, else across.
const ticket = (w, h, at, side, ...kids) => {
  const r = 14, b = 7, k = 0.5523 * b, X = x => x / w, Y = y => y / h, L = (x, y) => ["L", X(x), Y(y)], Q = (a, c, x, y) => ["Q", X(a), Y(c), X(x), Y(y)];
  const C = (a, c, d, e, x, y) => ["C", X(a), Y(c), X(d), Y(e), X(x), Y(y)];
  const top = side ? [L(at - b, 0), C(at - b, k, at - k, b, at, b), C(at + k, b, at + b, k, at + b, 0)] : [];
  const bottom = side ? [L(at + b, h), C(at + b, h - k, at + k, h - b, at, h - b), C(at - k, h - b, at - b, h - k, at - b, h)] : [];
  const right = side ? [] : [L(w, at - b), C(w - k, at - b, w - b, at - k, w - b, at), C(w - b, at + k, w - k, at + b, w, at + b)];
  const left = side ? [] : [L(0, at + b), C(k, at + b, b, at + k, b, at), C(b, at - k, k, at - b, 0, at - b)];
  const d = [["M", X(r), 0], ...top, L(w - r, 0), Q(w, 0, w, r), ...right, L(w, h - r), Q(w, h, w - r, h), ...bottom, L(r, h), Q(0, h, 0, h - r), ...left, L(0, r), Q(0, 0, r, 0), ["Z"]];
  const tear = side ? [["M", X(at), Y(b + 5)], ["L", X(at), Y(h - b - 5)]] : [["M", X(b + 5), Y(at)], ["L", X(w - b - 5), Y(at)]];
  return ZStack({ align: "topLeading", width: w, height: h }, Path({ d, fill: PAPER, width: w, height: h }),
    Path({ d: tear, stroke: { color: PINK, opacity: 0.35 }, lineWidth: 1.5, dash: [3, 4], width: w, height: h }), kids);
};
const stubOf = (v, ctx, tall) => v.shift
  ? VStack({ spacing: 0 }, p(sayDay(dayOf(v.shift.d), ctx.locale, { weekday: "short" }), 15, "semibold", { privacy: true }), p(partsOf(dayOf(v.shift.d)).n, tall ? 34 : 28, "bold", { privacy: true }))
  : Icon(v.icon, { font: tall ? 34 : 28, style: "fill", color: v.kind === "needs" || v.stuck ? ALERT : PINK, label: v.kind === "needs" ? "Needs you" : v.kind === "working" ? "Rota run" : v.kind === "approved" ? "Approved" : v.kind === "fresh" ? "New photo" : "Rota" });
const hero = (v, ctx, w, h, tall) => {
  const stub = tall ? 84 : 76, words = v.kind === "needs", more = words && v.open.length > 1, full = w - stub - 28, wide = full - (more ? 44 : 0), small = words && !tall ? 13 : 15;
  const after = !tall && v.kind === "shift" && v.rest[0] ? "Then " + wd(v.rest[0], ctx) + ", " + span(v.rest[0], ctx) : v.meta;
  const body = ticket(w, h, stub, true, HStack({ spacing: 0, width: w, height: h }, VStack({ width: stub, height: h }, stubOf(v, ctx, tall)),
    VStack({ align: "leading", spacing: words ? 6 : 2, width: full, height: h, frameAlign: "leading", margin: { leading: 16 } },
      HStack({ spacing: 8, width: full }, VStack({ align: "leading", spacing: words ? 6 : 2, width: wide },
        p(v.label, small, "regular", { color: words || v.stuck ? ALERT : PGRAY, width: wide, frameAlign: "leading" }),
        p(v.big, words ? (tall ? 17 : 13) : 28, "bold", { accentable: true, privacy: true, lineLimit: words ? 2 : 1, minScale: words ? undefined : 0.7, textAlign: "leading", width: wide, frameAlign: "leading" })),
        more ? Button({ action: "next" }, Icon("caret-right", { label: "Next one", font: 17, weight: "semibold", color: PINK, width: 36, height: 36, background: { color: PINK, opacity: 0.14 }, clip: "circle" })) : null),
      p(after, small, "regular", { color: PGRAY, privacy: true, minScale: 0.8, width: full, frameAlign: "leading" }))));
  return v.shift && v.shift.l ? Link("https://www.google.com/calendar/event?eid=" + encodeURIComponent(v.shift.l), { label: "Open this shift" }, body) : body;
};
const heroSmall = (v, ctx, w, h) => {
  const words = v.kind === "needs", wide = w - 24, top = v.shift ? (v.label === "On shift now" ? "Now, " : v.label === "Shift today" ? "Today, " : "Shift ") + wd(v.shift, ctx) : v.kind === "needs" ? (v.ask.answer ? "Your answer" : "Needs your OK") : v.kind === "working" ? (v.stuck ? "Run stopped" : "Rota, " + v.meta.toLowerCase().replace("step ", "").replace(" of ", " of ")) : v.label;
  const big = v.shift ? hour(v.shift.s, ctx) : v.big, low = v.shift ? "to " + hour(v.shift.e, ctx) + " · " + v.shift.r : "";
  const body = ticket(w, h, 28, false, VStack({ align: "leading", spacing: 0, width: wide, height: h, margin: { leading: 12 } },
    p(top, 13, "regular", { color: PGRAY, privacy: !!v.shift, width: wide, height: 28, frameAlign: "leading" }),
    VStack({ align: "leading", spacing: 0, width: wide, height: h - 28, frameAlign: "leading" },
      p(big, v.shift ? 28 : words ? 13 : 17, "bold", { accentable: true, privacy: true, lineLimit: v.shift ? 1 : words ? 3 : 2, lineGap: 0, textAlign: "leading", width: wide, frameAlign: "leading" }),
      low ? p(low, 13, "regular", { color: PGRAY, privacy: true, width: wide, frameAlign: "leading" }) : null)));
  return v.shift && v.shift.l ? Link("https://www.google.com/calendar/event?eid=" + encodeURIComponent(v.shift.l), { label: "Open this shift" }, body) : body;
};

// The 2 keys: Check Drive at the left, Approve at the right. Approve is dim when no yes is due.
const face = (label, icon, full, w, h) => HStack({ spacing: 6, width: w, height: h, clip: "capsule", background: full ? INK : undefined, border: full ? undefined : { color: "#FFFFFF66", width: 1 } },
  icon ? Icon(icon, { font: 17, weight: "semibold", color: full ? GROUND : INK }) : null, t(label, w < 100 ? 13 : 15, "semibold", { color: full ? GROUND : INK, padding: { trailing: icon ? 4 : 0 } }));
const ring = (icon, label) => Icon(icon, { label, font: 17, weight: "semibold", color: INK, width: 36, height: 36, border: { color: "#FFFFFF66", width: 1 }, clip: "circle" });
const keys = (v, ctx, w) => {
  const s = ctx.state, small = ctx.family === "small", h = small ? 36 : 40, half = small ? w - 44 : Math.floor((w - 8) / 2), yes = v.kind === "needs" && !v.ask.answer;
  const armed = !!s.armed && yes && s.armed.id === v.ask.id && s.armed.until > ctx.now, none = s.none > ctx.now;
  const left = Button({ action: "check" }, small && yes ? ring("magnifying-glass", "Check Drive") : face(none ? (small ? "None new" : "No new rota") : small ? "Check" : "Check Drive", small && none ? null : none ? "check" : "magnifying-glass", !yes, half, h));
  const right = Button({ action: "approve", args: { id: yes ? v.ask.id : "" }, hidden: !yes }, small && !yes ? ring("check", "Approve, nothing waits") : face(armed ? "Tap again" : "Approve", null, yes, half, h));
  const next = small && v.open.length > 1 ? Button({ action: "next" }, ring("caret-right", "Next one")) : null;
  return HStack({ spacing: 8, width: w, height: h }, small && yes ? [right, next || left] : [left, next || right]);
};

const head = s => Header({ height: 32 }, t(s, 17, "semibold", { minScale: 0.8, ...LEFT }));
const shiftRow = (x, ctx, h) => { const row = HStack({ spacing: 8, height: h, ...LEFT },
  t(wd(x, ctx), 15, "semibold", { privacy: true, width: 60, frameAlign: "leading" }),
  t(span(x, ctx), 15, "regular", { privacy: true, minScale: 0.85, ...LEFT }), t(x.r, 15, "regular", { color: GRAY, privacy: true, width: 40, minScale: 0.7, frameAlign: "leading" }),
  t(x.h, 15, "regular", { color: GRAY, privacy: true, width: 62, frameAlign: "trailing" }));
  return x.l ? Link("https://www.google.com/calendar/event?eid=" + encodeURIComponent(x.l), row) : row; };
const askRow = (a, h) => HStack({ spacing: 12, height: h, ...LEFT }, Icon("question", { label: "Waits for you", font: 17, color: INK }), VStack({ align: "leading", spacing: 4, ...LEFT }, t(a.title, 13, "semibold", { privacy: true, ...LEFT }), t(a.detail, 13, "regular", { color: GRAY, privacy: true, ...LEFT })));
const stepRow = (name, i, ctx, h) => { const s = ctx.state, work = s.mode === "working", done = !work || i + 1 < s.step, on = work && i + 1 === s.step;
  return HStack({ spacing: 12, height: h, ...LEFT }, Icon(done ? "check-circle" : on ? "hourglass" : "circle", { font: 17, style: done || on ? "fill" : undefined, color: done || on ? INK : GRAY, label: done ? "Done" : on ? "Under way" : "Not yet" }),
    t(name, 15, on ? "semibold" : "regular", { color: done || on ? INK : GRAY, ...LEFT }), t(s.notes.split("\n")[i] || "", 15, "regular", { color: GRAY, privacy: true, width: 110, frameAlign: "trailing" })); };
const rowsList = (v, ctx, kind, fit, h) => { const s = ctx.state;
  const rows = kind === "steps" ? STEPS : kind === "asks" ? v.others : v.kind === "shift" ? v.rest : v.ahead, rh = kind === "asks" ? Math.min(60, Math.floor((h - 32) / (fit - 2))) : Math.min(44, Math.floor((h - 32) / Math.min(Math.max(rows.length, 4), fit)));
  if (!rows.length) return VStack({ align: "leading", spacing: 6, padding: { horizontal: 4 }, ...FULL, frameAlign: "leading" }, t("No more shifts", 17, "semibold"), t("The next rota fills this", 15, "regular", { color: GRAY }));
  const title = kind === "steps" ? (s.mode === "working" ? "This run" : "Last run") : kind === "asks" ? rows.length + " more to check" : s.week && s.total && rows[0].d >= s.week ? "Week of " + sayDay(dayOf(s.week), ctx.locale, { day: "numeric", month: "short" }) + ": " + s.total : "Shifts ahead";
  return List({ id: kind, spacing: 0, padding: { horizontal: 4 } }, head(title), rows.map((x, i) => (kind === "steps" ? stepRow(x, i, ctx, rh) : kind === "asks" ? askRow(x, rh) : shiftRow(x, ctx, rh)))); };
// The week as 7 columns. A day off is a dot on the base line.
const week = (ctx, w, h) => { const s = ctx.state, first = dayOf(s.week), bar = h - 44; if (!Number.isFinite(first)) return null;
  const days = Array.from({ length: 7 }, (_, i) => { const x = s.shifts.filter(y => dayOf(y.d) === first + i), hours = x.reduce((n, y) => n + (y.b - y.a) / 3600, 0); return { i, hours, at: x[0] }; });
  return HStack({ align: "bottom", spacing: 0, width: w, height: h, label: "Shifts by day" }, days.map(d => VStack({ spacing: 4, maxWidth: "infinity", height: h, frameAlign: "bottom" },
    t(d.at ? hour(d.at.s, ctx) : "Off", 13, "semibold", { color: d.at ? INK : GRAY, privacy: true, height: 18 }),
    ZStack({ align: "bottom", width: 24, height: bar - 8, frameAlign: "bottom" }, Capsule({ privacy: true, width: 24, height: Math.max(24, Math.min(1, d.hours / 12) * (bar - 8)), fill: d.at ? PAPER : "#FFFFFF33" })),
    t(sayDay(first + d.i, ctx.locale, { weekday: "short" }), 13, "regular", { color: GRAY, height: 18 })))); };

widget = {
  layout: 2,
  initialState: { at: 0, mode: "done", step: 0, notes: "", week: "", total: "", shifts: [], asks: [], fresh: 0, none: 0, armed: null, pick: 0 },
  refreshMinutes: EVERY,
  async load(ctx) {
    const s = ctx.state, file = (await connector.call("get_file_metadata", { fileId: STATUS, excludeContentSnippets: true })).data;
    let d = null; try { d = JSON.parse(file.description); } catch {}
    if (!d || typeof d !== "object" || !Date.parse(d.at)) throw new Error("The status file has no status");
    const seen = Date.parse(d.seen) ? d.seen : d.at;
    const found = (await connector.call("search_files", { query: "parentId = '" + FOLDER + "' and mimeType contains 'image/' and createdTime > '" + seen + "'", pageSize: 10, excludeContentSnippets: true })).data;
    if (!found || (found.files !== undefined && !Array.isArray(found.files))) throw new Error("search_files gave another shape");
    const yes = list(file.appProperties).map(x => x.name);
    s.fresh = list(found.files).filter(f => f.createdTime > seen).length;
    s.at = Date.parse(d.at); s.mode = d.state === "working" ? "working" : "done"; s.step = Math.min(Math.max(Math.round(num(d.step)), 1), STEPS.length);
    s.notes = (Array.isArray(d.notes) ? d.notes : []).slice(0, STEPS.length).map(x => str(x, 14)).join("\n"); s.week = str(d.week, 10); s.total = str(d.total, 8);
    s.shifts = list(d.shifts).slice(0, 14).map(x => ({ d: str(x.d, 10), s: str(x.s, 5), e: str(x.e, 5), a: num(x.a), b: num(x.b), r: str(x.r, 7), h: str(x.h, 7), l: str(x.l, 200) })).filter(x => x.d && x.s && x.e && x.b).sort((x, y) => x.a - y.a);
    s.asks = list(d.asks).slice(0, 8).filter(a => str(a.id, 40)).map(a => ({ id: str(a.id, 40), title: str(a.title, 40), detail: str(a.detail, 30), answer: a.answer === true, ok: yes.includes("ok-" + str(a.id, 40)) })); if (!s.asks.some(a => !a.ok)) s.pick = 0;
  },
  timeline(ctx) {
    const s = ctx.state, now = ctx.now, at = [...s.shifts.flatMap(x => [x.a * 1000 - 7200000, x.a * 1000, x.b * 1000]).filter(x => x > now && x < now + 2 * DAY).map(x => ({ at: x, state: {} })), ...midnights(now, 2)];
    if (s.none > now) at.push({ at: s.none, state: { none: 0 } });
    if (s.armed && s.armed.until > now) at.push({ at: s.armed.until, state: { armed: null } });
    if (s.mode === "working" && s.at + STUCK > now) at.push({ at: s.at + STUCK + 1000, state: {} });
    return at.sort((x, y) => x.at - y.at).slice(0, 12);
  },
  relevantNow: ctx => ctx.state.asks.some(a => !a.ok) || ctx.state.shifts.some(x => ctx.now >= x.a * 1000 - 7200000 && ctx.now < x.a * 1000),
  actions: {
    async check(ctx) { await widget.load(ctx); ctx.state.none = ctx.state.fresh ? 0 : ctx.now + 60000; },
    async next(ctx) { ctx.state.pick += 1; ctx.state.armed = null; },
    async approve(ctx, args) {
      const s = ctx.state, a = s.asks.find(x => args && x.id === args.id && !x.ok && !x.answer);
      if (!a) return;
      try { await connector.call("update_file", { fileId: STATUS, upsertAppProperties: [{ name: "ok-" + a.id, value: new Date(ctx.now).toISOString() }] }); }
      catch (e) { if (!e.confirm) throw e; s.armed = { id: a.id, until: ctx.now + 20000 }; return; }
      a.ok = true; s.armed = null; s.pick = 0;
    },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, v = viewOf(ctx), w = W - 32, room = H - 32;
    const base = { containerBackground: { linear: [GROUND, GROUND] }, tint: INK, color: INK, lineGap: 3, fullBleed: true, padding: 16, align: "leading", spacing: 0, ...FULL };
    if (f === "small") return VStack({ ...base, spacing: 8 }, heroSmall(v, ctx, w, room - 44), keys(v, ctx, w));
    if (f === "medium") return VStack({ ...base, spacing: 8 }, hero(v, ctx, w, room - 48, false), keys(v, ctx, w));
    const kind = v.kind === "working" ? "steps" : v.open.length > 1 ? "asks" : "shifts";
    if (f === "large") { const h = room - 104 - 40 - 20;
      return VStack({ ...base, spacing: 10 }, hero(v, ctx, w, 104, true), VStack({ width: w, height: h }, rowsList(v, ctx, kind, 4, h)), keys(v, ctx, w)); }
    if (f === "extraLarge") { const h = 192, g = room - 104 - 40 - h - 36;
      return VStack({ ...base, spacing: 12 }, hero(v, ctx, w, 104, true), VStack({ width: w, height: h }, rowsList(v, ctx, kind, 5, h)), VStack({ width: w, height: g }, week(ctx, w, g)), keys(v, ctx, w)); }
    const c = Math.floor((w - 32) / 2), h = 182, g = room - 104 - 40 - 24;
    return HStack({ ...base, spacing: 32, align: "top" }, VStack({ spacing: 12, width: c, height: room }, hero(v, ctx, c, 104, true), VStack({ width: c, height: g }, week(ctx, c, g)), keys(v, ctx, c)),
      VStack({ spacing: 0, width: c, height: room }, VStack({ width: c, height: h }, rowsList(v, ctx, kind === "steps" ? "shifts" : kind, 4, h)), VStack({ width: c, height: room - h }, rowsList(v, ctx, "steps", 4, room - h))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = viewOf(ctx); return v.shift ? VStack({ spacing: 0 }, Text(sayDay(dayOf(v.shift.d), ctx.locale, { weekday: "short" }), { font: 13, lineLimit: 1, privacy: true }), Text(hour(v.shift.s, ctx), { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6, privacy: true })) : Icon(v.icon, { font: 28, style: "fill", label: v.label }); },
    rectangular: ctx => { const v = viewOf(ctx), ask = v.kind === "needs"; return VStack({ align: "leading", spacing: 0, ...LEFT }, Text(ask ? "Rota needs you" : v.label, { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(v.shift ? wd(v.shift, ctx) + ", " + v.shift.r : v.big, { font: ask ? 13 : 15, lineLimit: ask ? 2 : 1, textAlign: "leading", privacy: true }), ask ? null : Text(v.shift ? v.big : v.meta, { font: 15, lineLimit: 1, minScale: 0.7, color: "secondary", privacy: true })); },
    inline: ctx => { const v = viewOf(ctx); return Text(v.shift ? "Shift " + sayDay(dayOf(v.shift.d), ctx.locale, { weekday: "short" }) + " " + span(v.shift, ctx) : v.kind === "needs" ? "Rota needs your OK" : v.kind === "working" ? "Rota: " + v.meta.toLowerCase() : v.kind === "fresh" ? "New rota photo" : "Rota: " + v.label.toLowerCase(), { lineLimit: 1, privacy: true }); },
  },
};
