/* ===========================================================================
   greeting-card.jsx — greeting card add-on for checkout
   Two-step flow: (1) pick a card design, (2) edit it in a template-style editor
   with multiple clickable text fields + a floating text toolbar (font, size,
   color, bold/italic, emoji) — consistent with the template editor.
   =========================================================================== */
const { cx: gcx, money: gmoney, Icon: GIcon } = window;

const GREETING_CARD_PRICE = 4.95;
const CARD_W = 360, CARD_H = 504; // card-space units (portrait)

const CARD_CATEGORIES = [
  { key: "birthday",    label: "Birthday" },
  { key: "anniversary", label: "Anniversary" },
  { key: "thankyou",    label: "Thank You" },
  { key: "love",        label: "Love" },
  { key: "holiday",     label: "Holiday" },
  { key: "blank",       label: "Blank" },
];

const CARD_FONTS = [
  { label: "Serif",  value: "Georgia, 'Times New Roman', serif" },
  { label: "Sans",   value: "'Helvetica Neue', Arial, sans-serif" },
  { label: "Script", value: "'Snell Roundhand', 'Brush Script MT', cursive" },
  { label: "Mono",   value: "'Courier New', monospace" },
];
const CARD_COLORS = ["#121670", "#ffffff", "#8CACD8", "#111111", "#8a6a40", "#c0392b"];
const CARD_EMOJIS = ["❤️","✨","⭐","🌟","☀️","🌈","🌸","🌿","🔥","💫","🎉","💛","😊","📸","🥂","🎂","🍾","🎈","🤍","💍","🐾","✦","♥","🌷"];

/* helper: merge a field's base style with the user's per-field overrides */
function cardMergedStyle(field, override) {
  const d = (field && field.style) || {};
  const o = override || {};
  return {
    family: o.family || d.family || "Georgia, serif",
    size: Math.round((d.size || 28) * (o.sizeScale || 1)),
    color: o.color || d.color || "#111111",
    bold: o.bold != null ? o.bold : !!d.bold,
    italic: o.italic != null ? o.italic : !!d.italic,
    align: d.align || "center",
  };
}

/* Each template: front (bg + motif + optional photo slot + text fields) and a
   back (message fields). Text fields carry a positioned box (card-space) so the
   editor can drop an inline input exactly where the text sits. */
const CARD_TEMPLATES = [
  // ── Birthday ──
  { id: "bday-confetti", category: "birthday", name: "Confetti",
    front: { bg: "#121670", accent: "#8CACD8", motif: "confetti",
      fields: [{ id: "title", default: "Happy\nBirthday!", box: { x: 30, y: 190, w: 300, h: 130 }, style: { family: "Georgia, 'Times New Roman', serif", size: 44, color: "#ffffff", italic: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "Happy Birthday!", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "Georgia, serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Hope your day is full of joy\nand all your favorite things.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "Georgia, serif", size: 20, color: "#333333" } },
      { id: "from", default: "— with love", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "Georgia, serif", size: 20, color: "#555555", italic: true } } ] } },
  { id: "bday-photo", category: "birthday", name: "Photo",
    front: { bg: "#F7E9D8", accent: "#121670", motif: "none",
      photo: { box: { x: 70, y: 96, w: 220, h: 190 } },
      fields: [{ id: "title", default: "Happy Birthday", box: { x: 30, y: 300, w: 300, h: 80 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 32, color: "#121670", bold: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "Happy Birthday!", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Another year of wonderful\nmemories. Here's to many more.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 20, color: "#555555", italic: true } } ] } },
  // ── Anniversary ──
  { id: "anniv-arch", category: "anniversary", name: "Arch",
    front: { bg: "#DAE2F4", accent: "#8CACD8", motif: "arch",
      fields: [{ id: "title", default: "Happy\nAnniversary", box: { x: 30, y: 200, w: 300, h: 120 }, style: { family: "Georgia, 'Times New Roman', serif", size: 40, color: "#121670" } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "Happy Anniversary", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "Georgia, serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Celebrating you and all\nthe years together.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "Georgia, serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "Georgia, serif", size: 20, color: "#555555", italic: true } } ] } },
  { id: "anniv-photo", category: "anniversary", name: "Photo",
    front: { bg: "#121670", accent: "#8CACD8", motif: "none",
      photo: { box: { x: 70, y: 96, w: 220, h: 190 } },
      fields: [{ id: "title", default: "Cheers to us", box: { x: 30, y: 300, w: 300, h: 80 }, style: { family: "Georgia, 'Times New Roman', serif", size: 34, color: "#ffffff", italic: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "Happy Anniversary", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "Georgia, serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "To love, laughter,\nand happily ever after.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "Georgia, serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "Georgia, serif", size: 20, color: "#555555", italic: true } } ] } },
  // ── Thank You ──
  { id: "thanks-clean", category: "thankyou", name: "Clean",
    front: { bg: "#ffffff", accent: "#8CACD8", motif: "rule",
      fields: [{ id: "title", default: "Thank You", box: { x: 30, y: 210, w: 300, h: 90 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 44, color: "#121670", bold: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "Thank you", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Your kindness means more\nthan words can say.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 20, color: "#555555", italic: true } } ] } },
  { id: "thanks-photo", category: "thankyou", name: "Photo",
    front: { bg: "#F7E9D8", accent: "#121670", motif: "none",
      photo: { box: { x: 70, y: 96, w: 220, h: 190 } },
      fields: [{ id: "title", default: "Thank You", box: { x: 30, y: 300, w: 300, h: 80 }, style: { family: "Georgia, 'Times New Roman', serif", size: 34, color: "#121670", italic: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "With gratitude", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "Georgia, serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Thank you for thinking of us.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "Georgia, serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "Georgia, serif", size: 20, color: "#555555", italic: true } } ] } },
  // ── Love ──
  { id: "love-hearts", category: "love", name: "Hearts",
    front: { bg: "#121670", accent: "#8CACD8", motif: "hearts",
      fields: [{ id: "title", default: "With Love", box: { x: 30, y: 210, w: 300, h: 90 }, style: { family: "Georgia, 'Times New Roman', serif", size: 42, color: "#ffffff", italic: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "With all my love", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "Georgia, serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Thinking of you today\nand always.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "Georgia, serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "Georgia, serif", size: 20, color: "#555555", italic: true } } ] } },
  { id: "love-photo", category: "love", name: "Photo",
    front: { bg: "#DAE2F4", accent: "#121670", motif: "none",
      photo: { box: { x: 70, y: 96, w: 220, h: 190 } },
      fields: [{ id: "title", default: "Love You", box: { x: 30, y: 300, w: 300, h: 80 }, style: { family: "Georgia, 'Times New Roman', serif", size: 34, color: "#121670", italic: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "Love you", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "Georgia, serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Every moment with you\nis my favorite.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "Georgia, serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "Georgia, serif", size: 20, color: "#555555", italic: true } } ] } },
  // ── Holiday ──
  { id: "holiday-snow", category: "holiday", name: "Snow",
    front: { bg: "#121670", accent: "#8CACD8", motif: "snow",
      fields: [{ id: "title", default: "Happy\nHolidays", box: { x: 30, y: 200, w: 300, h: 120 }, style: { family: "Georgia, 'Times New Roman', serif", size: 40, color: "#ffffff" } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "Happy Holidays", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "Georgia, serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Wishing you warmth, joy,\nand good company this season.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "Georgia, serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "Georgia, serif", size: 20, color: "#555555", italic: true } } ] } },
  { id: "holiday-photo", category: "holiday", name: "Photo",
    front: { bg: "#F7E9D8", accent: "#121670", motif: "none",
      photo: { box: { x: 70, y: 96, w: 220, h: 190 } },
      fields: [{ id: "title", default: "Season's\nGreetings", box: { x: 30, y: 296, w: 300, h: 90 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 26, color: "#121670", bold: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "Season's Greetings", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 22, color: "#121670", bold: true } },
      { id: "message", default: "From our home to yours —\nhappy holidays.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 20, color: "#555555", italic: true } } ] } },
  // ── Blank ──
  { id: "blank-minimal", category: "blank", name: "Minimal",
    front: { bg: "#ffffff", accent: "#8CACD8", motif: "dot",
      fields: [{ id: "title", default: "Just for You", box: { x: 30, y: 210, w: 300, h: 90 }, style: { family: "Georgia, 'Times New Roman', serif", size: 36, color: "#121670", italic: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "Georgia, serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Write your own message here.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "Georgia, serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "Georgia, serif", size: 20, color: "#555555", italic: true } } ] } },
  { id: "blank-photo", category: "blank", name: "Photo",
    front: { bg: "#DAE2F4", accent: "#121670", motif: "none",
      photo: { box: { x: 70, y: 96, w: 220, h: 190 } },
      fields: [{ id: "title", default: "", box: { x: 30, y: 300, w: 300, h: 80 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 28, color: "#121670", bold: true } }] },
    back: { bg: "#ffffff", fields: [
      { id: "greeting", default: "", box: { x: 30, y: 150, w: 300, h: 44 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 24, color: "#121670", bold: true } },
      { id: "message", default: "Write your own message here.", multiline: true, box: { x: 30, y: 210, w: 300, h: 150 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 20, color: "#333333" } },
      { id: "from", default: "", box: { x: 30, y: 380, w: 300, h: 40 }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 20, color: "#555555", italic: true } } ] } },
];

function makeGreetingCard(tpl) {
  const seed = (side) => Object.fromEntries((tpl[side].fields || []).map(f => [f.id, f.default]));
  return {
    id: "gc-" + Math.random().toString(36).slice(2, 9),
    templateId: tpl.id, category: tpl.category, name: tpl.name, price: GREETING_CARD_PRICE, quantity: 1,
    texts: { front: seed("front"), back: seed("back") },
    styles: { front: {}, back: {} },
    photo: null,
  };
}

function greetingCardSummary(card) {
  const b = (card.texts && card.texts.back) || {};
  const msg = b.greeting || b.message || "Greeting card";
  const clean = String(msg).replace(/\s+/g, " ").trim();
  return clean.length > 38 ? clean.slice(0, 38) + "…" : clean;
}

function gcTplById(id) { return CARD_TEMPLATES.find(t => t.id === id) || CARD_TEMPLATES[0]; }

/* ---- decorative motif (abstract accents only) ---- */
function GiftMotif({ kind, accent }) {
  let body = null;
  const heart = (x, y, s, op) => (
    <g key={"h" + x + "-" + y} transform={"translate(" + x + "," + y + ") scale(" + (s / 24) + ")"} opacity={op == null ? 0.9 : op}>
      <path d="M12,21 C12,21 3,13.5 3,8 C3,5.5 5,4 7,4 C9,4 11,5.5 12,7.5 C13,5.5 15,4 17,4 C19,4 21,5.5 21,8 C21,13.5 12,21 12,21 Z" fill={accent} transform="translate(-12,-12)" />
    </g>
  );
  switch (kind) {
    case "confetti": {
      const pts = [[40,54,6],[92,38,4],[150,60,5],[214,40,5],[270,58,6],[320,44,4],[60,112,4],[300,108,5],[34,150,5],[330,152,4],[180,34,5]];
      body = pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={p[2]} fill={accent} opacity={0.85} />);
      break;
    }
    case "hearts":
      body = [heart(70, 70, 26, 0.9), heart(290, 64, 20, 0.7), heart(180, 40, 16, 0.6), heart(44, 140, 18, 0.5), heart(320, 150, 22, 0.8)];
      break;
    case "snow": {
      const pts = [[50,60,5],[110,40,3],[170,64,4],[230,38,4],[300,58,5],[80,120,3],[260,116,4],[330,150,3],[40,170,4],[180,150,3]];
      body = pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={p[2]} fill="#ffffff" opacity={0.92} />);
      break;
    }
    case "arch":
      body = <path d="M70,474 L70,150 A110,110 0 0 1 290,150 L290,474" fill="none" stroke={accent} strokeWidth="3" opacity="0.85" />;
      break;
    case "rule":
      body = <g stroke={accent} strokeWidth="2" opacity="0.8"><line x1="120" y1="186" x2="240" y2="186" /><line x1="120" y1="322" x2="240" y2="322" /></g>;
      break;
    case "dot":
      body = <circle cx="180" cy="170" r="7" fill={accent} />;
      break;
    default: return null;
  }
  return <svg viewBox="0 0 360 504" width="100%" height="100%" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>{body}</svg>;
}

/* ---- a single card face (front or back); editable drives click-to-edit ---- */
function GreetingCardFace({ card, side = "front", scale = 1, editable = false, selField, onSelectField, inlineRef, onText, onPhotoClick }) {
  const tpl = gcTplById(card.templateId);
  const face = tpl[side] || tpl.front;
  const W = CARD_W * scale, H = CARD_H * scale;
  const texts = (card.texts && card.texts[side]) || {};
  const styles = (card.styles && card.styles[side]) || {};
  const fields = face.fields || [];
  return (
    <div style={{ position: "relative", width: W, height: H, background: face.bg, borderRadius: 8 * scale, overflow: "hidden" }}>
      {side === "front" && face.motif && face.motif !== "none" && <GiftMotif kind={face.motif} accent={face.accent} />}
      {side === "front" && face.photo && (() => {
        const b = face.photo.box, ph = card.photo;
        const pStyle = { position: "absolute", left: b.x * scale, top: b.y * scale, width: b.w * scale, height: b.h * scale, borderRadius: 6 * scale, overflow: "hidden", padding: 0, border: ph ? "none" : (Math.max(1, 2 * scale) + "px dashed rgba(0,0,0,0.28)"), background: ph ? "transparent" : "rgba(255,255,255,0.55)", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center" };
        const inner = ph ? <img src={ph} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          : (editable ? <span style={{ fontSize: 12 * Math.max(scale, 0.7), color: "#6b7280", fontWeight: 600 }}>+ Photo</span> : null);
        if (!editable) return <div style={pStyle}>{inner}</div>;
        return (
          <button type="button" onClick={() => onPhotoClick && onPhotoClick()} onMouseDown={(e) => e.stopPropagation()} style={pStyle}>{inner}</button>
        );
      })()}
      {fields.map(f => {
        const b = f.box, st = cardMergedStyle(f, styles[f.id]);
        const val = texts[f.id] != null ? texts[f.id] : f.default;
        const isSel = editable && selField === f.id;
        const common = { position: "absolute", left: b.x * scale, top: b.y * scale, width: b.w * scale, height: b.h * scale };
        const typo = { fontFamily: st.family, fontSize: st.size * scale, fontWeight: st.bold ? 700 : 400, fontStyle: st.italic ? "italic" : "normal", color: st.color, textAlign: st.align, lineHeight: 1.18 };
        if (isSel) {
          return (
            <div key={f.id} style={{ ...common, outline: "1.5px solid #8CACD8", borderRadius: 3 }} onMouseDown={(e) => e.stopPropagation()}>
              <textarea ref={inlineRef} value={texts[f.id] != null ? texts[f.id] : ""} placeholder={f.default}
                onChange={(e) => onText && onText(f.id, e.target.value)}
                style={{ width: "100%", height: "100%", background: "transparent", border: "none", outline: "none", resize: "none", padding: 0, overflow: "hidden", ...typo }} />
            </div>
          );
        }
        return (
          <div key={f.id} onMouseDown={editable ? (e) => e.stopPropagation() : undefined}
            onClick={editable ? (() => { onSelectField && onSelectField(f.id); setTimeout(() => inlineRef && inlineRef.current && inlineRef.current.focus(), 0); }) : undefined}
            style={{ ...common, display: "flex", alignItems: "center", justifyContent: st.align === "center" ? "center" : (st.align === "right" ? "flex-end" : "flex-start"), whiteSpace: "pre-wrap", overflow: "hidden", cursor: editable ? "text" : "default", borderRadius: 3, ...typo }}>
            {val ? val : (editable ? <span style={{ opacity: 0.32 }}>{f.default || "Tap to edit"}</span> : "")}
          </div>
        );
      })}
    </div>
  );
}

/* ---- floating text toolbar (mirrors the template editor) ---- */
function GreetingCardToolbar({ st, ov, setStyle, fieldId, texts, setText, inlineRef }) {
  const [emojiOpen, setEmojiOpen] = React.useState(false);
  const [colorOpen, setColorOpen] = React.useState(false);
  const bi = "grid h-7 w-7 place-items-center rounded-md text-[14px] transition";
  return (
    <div className="z-30 flex max-w-[92vw] items-center gap-1 sm:gap-1.5 rounded-2xl border border-black/5 bg-white px-2 py-1.5 shadow-xl shadow-black/15 sm:max-w-none sm:px-2.5" onMouseDown={(e) => e.stopPropagation()}>
      <select value={st.family} onChange={(e) => setStyle({ family: e.target.value })} className="h-8 rounded-lg px-2 text-[12px] font-medium text-neutral-700 hover:bg-neutral-100 focus:outline-none cursor-pointer" style={{ fontFamily: st.family }}>
        {CARD_FONTS.map(ff => <option key={ff.label} value={ff.value} style={{ fontFamily: ff.value }}>{ff.label}</option>)}
      </select>
      <span className="h-5 w-px bg-neutral-200" />
      <div className="flex items-center">
        <button type="button" onClick={() => setStyle({ sizeScale: Math.max(0.5, (ov.sizeScale || 1) - 0.08) })} className="grid h-7 w-6 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 text-[15px]">−</button>
        <span className="w-7 text-center text-[12px] tabular-nums text-neutral-700">{st.size}</span>
        <button type="button" onClick={() => setStyle({ sizeScale: Math.min(2.4, (ov.sizeScale || 1) + 0.08) })} className="grid h-7 w-6 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 text-[15px]">+</button>
      </div>
      <span className="h-5 w-px bg-neutral-200" />
      <div className="relative">
        <button type="button" onClick={() => { setColorOpen(o => !o); setEmojiOpen(false); }} title="Text color"
          className={gcx("grid h-7 w-7 place-items-center rounded-md transition", colorOpen ? "bg-neutral-100" : "hover:bg-neutral-100")}>
          <span className="h-5 w-5 rounded-full ring-1 ring-black/20" style={{ background: st.color }} />
        </button>
        {colorOpen && (
          <div className="absolute left-1/2 top-full z-30 mt-1.5 flex -translate-x-1/2 gap-1.5 rounded-xl border border-neutral-200 bg-white p-2 shadow-xl">
            {CARD_COLORS.map(c => (
              <button key={c} type="button" onClick={() => { setStyle({ color: c }); setColorOpen(false); }}
                className={gcx("h-6 w-6 rounded-full transition", st.color === c ? "ring-2 ring-ink ring-offset-1" : "ring-1 ring-black/10")} style={{ background: c }} title={c} />
            ))}
          </div>
        )}
      </div>
      <span className="h-5 w-px bg-neutral-200" />
      <button type="button" onClick={() => setStyle({ bold: !st.bold })} className={gcx(bi, "font-bold", st.bold ? "bg-ink text-white" : "text-neutral-600 hover:bg-neutral-100")}>B</button>
      <button type="button" onClick={() => setStyle({ italic: !st.italic })} className={gcx(bi, "italic", st.italic ? "bg-ink text-white" : "text-neutral-600 hover:bg-neutral-100")} style={{ fontFamily: "Georgia, serif" }}>I</button>
      <span className="h-5 w-px bg-neutral-200" />
      <div className="relative">
        <button type="button" onClick={() => { setEmojiOpen(o => !o); setColorOpen(false); }} className={gcx("grid h-7 w-7 place-items-center rounded-md text-[15px] transition", emojiOpen ? "bg-neutral-100" : "hover:bg-neutral-100")} title="Add emoji">🙂</button>
        {emojiOpen && (
          <div className="absolute right-0 top-full z-30 mt-1.5 w-[232px] rounded-xl border border-neutral-200 bg-white p-2 shadow-xl">
            <div className="grid grid-cols-8 gap-0.5">
              {CARD_EMOJIS.map(em => (
                <button key={em} type="button"
                  onClick={() => {
                    const el = inlineRef && inlineRef.current; const cur = texts[fieldId] || "";
                    if (el && typeof el.selectionStart === "number") {
                      const a = el.selectionStart, b = el.selectionEnd;
                      setText(fieldId, cur.slice(0, a) + em + cur.slice(b));
                      requestAnimationFrame(() => { el.focus(); const p = a + em.length; el.setSelectionRange(p, p); });
                    } else { setText(fieldId, cur + em); }
                  }}
                  className="grid h-7 w-7 place-items-center rounded-md text-[16px] hover:bg-neutral-100">{em}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---- two-step drawer: (1) pick a design, (2) personalize ---- */
function GreetingCardDrawer({ open, initial, library, onSave, onClose }) {
  const [step, setStep] = React.useState(initial ? "edit" : "pick");
  const [cat, setCat] = React.useState((initial && initial.category) || CARD_CATEGORIES[0].key);
  const [card, setCard] = React.useState(initial || null);
  const [side, setSide] = React.useState("front");
  const [selField, setSelField] = React.useState(null);
  const inlineRef = React.useRef(null);
  const fileRef = React.useRef(null);
  const previewRef = React.useRef(null);
  const [fitScale, setFitScale] = React.useState(0.78);

  React.useEffect(() => {
    if (!open) return;
    if (initial) { setCard(initial); setStep("edit"); setCat(initial.category); }
    else { setCard(null); setStep("pick"); }
    setSide("front"); setSelField(null);
  }, [open, initial]);

  // Fit the card preview to its container (no crop / no scroll), capped at the design scale.
  React.useEffect(() => {
    if (!open || step !== "edit") return;
    const el = previewRef.current; if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const availW = Math.max(80, r.width - 48);        // px-6 both sides
      const availH = Math.max(80, r.height - 72 - 24);  // pt-[72px] + pb-6 (toolbar clearance)
      const s = Math.min(availW / CARD_W, availH / CARD_H, 0.78);
      if (isFinite(s) && s > 0) setFitScale(s);
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [open, step, side]);

  if (!open) return null;
  const tpl = card ? gcTplById(card.templateId) : null;

  const pick = (t) => { const c = makeGreetingCard(t); setCard(c); setStep("edit"); setSide("front"); setSelField(((t.front.fields || [])[0] || {}).id || null); };
  const setText = (fieldId, v) => setCard(c => ({ ...c, texts: { ...c.texts, [side]: { ...c.texts[side], [fieldId]: v } } }));
  const setStyle = (patch) => setCard(c => ({ ...c, styles: { ...c.styles, [side]: { ...c.styles[side], [selField]: { ...((c.styles[side] || {})[selField] || {}), ...patch } } } }));
  const onPhotoFile = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setCard(c => ({ ...c, photo: r.result })); r.readAsDataURL(f); e.target.value = ""; };

  const face = tpl ? (tpl[side] || tpl.front) : null;
  const selFieldDef = face && selField ? (face.fields || []).find(f => f.id === selField) : null;
  const st = selFieldDef ? cardMergedStyle(selFieldDef, (card.styles[side] || {})[selField]) : null;
  const ov = selFieldDef ? ((card.styles[side] || {})[selField] || {}) : {};

  return (
    <div className="fixed inset-0 z-[75] flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm anim-fade sm:items-center sm:p-6" onMouseDown={onClose}>
      <div className="flex w-full max-w-[880px] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl anim-sheet sm:rounded-2xl" style={{ maxHeight: "94vh" }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            {step === "edit" && !initial && (
              <button onClick={() => { setStep("pick"); setSelField(null); }} className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 hover:bg-neutral-100" title="Back to designs"><GIcon kind="back" className="h-5 w-5" /></button>
            )}
            <div>
              <div className="text-[15px] font-semibold text-neutral-900">{step === "pick" ? "Choose a greeting card" : "Personalize your card"}</div>
              <div className="text-[12px] text-neutral-500">{step === "pick" ? ("A printed note, included in the box · " + gmoney(GREETING_CARD_PRICE)) : "Tap any text to edit · switch between front & back"}</div>
            </div>
          </div>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 hover:bg-neutral-100"><GIcon kind="close" className="h-5 w-5" /></button>
        </div>

        {step === "pick" ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex gap-1.5 overflow-x-auto px-5 py-3 border-b border-neutral-100">
              {CARD_CATEGORIES.map(c => (
                <button key={c.key} onClick={() => setCat(c.key)} className={gcx("shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition", cat === c.key ? "bg-ink text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200")}>{c.label}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-5 overflow-y-auto p-5 sm:grid-cols-3">
              {CARD_TEMPLATES.filter(t => t.category === cat).map(t => (
                <button key={t.id} onClick={() => pick(t)} className="group flex flex-col items-center gap-2">
                  <div className="overflow-hidden rounded-lg shadow-sm ring-1 ring-black/10 transition group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:ring-2 group-hover:ring-ink" style={{ width: CARD_W * 0.4, height: CARD_H * 0.4 }}>
                    <GreetingCardFace card={makeGreetingCard(t)} side="front" scale={0.4} editable={false} />
                  </div>
                  <div className="text-[12px] font-medium text-neutral-600">{t.name}{t.front.photo ? " · photo" : ""}</div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
            <div ref={previewRef} className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden bg-neutral-50 px-6 pb-6 pt-[72px] sm:min-h-[440px]" onMouseDown={() => setSelField(null)}>
              {selFieldDef && (
                <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", zIndex: 40 }}>
                  <GreetingCardToolbar st={st} ov={ov} setStyle={setStyle} fieldId={selField} texts={card.texts[side]} setText={setText} inlineRef={inlineRef} />
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/*" onChange={onPhotoFile} className="hidden" />
              <div style={{ boxShadow: "0 12px 48px rgba(0,0,0,0.20)", borderRadius: 8 }} onMouseDown={(e) => e.stopPropagation()}>
                <GreetingCardFace card={card} side={side} scale={fitScale} editable={true} selField={selField}
                  onSelectField={setSelField} inlineRef={inlineRef} onText={setText}
                  onPhotoClick={() => fileRef.current && fileRef.current.click()} />
              </div>
            </div>
            <div className="flex w-full flex-col gap-4 border-t border-neutral-100 p-5 lg:w-64 lg:flex-shrink-0 lg:border-l lg:border-t-0">
              <div>
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">Side</div>
                <div className="flex rounded-xl bg-neutral-100 p-1">
                  {["front", "back"].map(s => (
                    <button key={s} onClick={() => { setSide(s); setSelField(null); }} className={gcx("flex-1 rounded-lg py-1.5 text-[13px] font-medium capitalize transition", side === s ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500")}>{s}</button>
                  ))}
                </div>
              </div>
              {tpl.front.photo && (
                <button onClick={() => { setSide("front"); fileRef.current && fileRef.current.click(); }} className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2.5 text-left text-[13px] font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-neutral-500"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-5-5L5 21" /></svg>
                  {card.photo ? "Replace photo" : "Add a photo"}
                </button>
              )}
              <div className="rounded-xl bg-neutral-50 p-3 text-[12px] leading-relaxed text-neutral-500">Tap any line of text on the card to change the wording, font, size, color, and style.</div>
              <div className="mt-auto">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-neutral-500">Greeting card</span>
                  <span className="font-semibold">{gmoney(GREETING_CARD_PRICE)}</span>
                </div>
                <window.ActionButton onClick={() => { onSave && onSave(card); onClose && onClose(); }} className="w-full">{initial ? "Save card" : "Add to order"}</window.ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { GREETING_CARD_PRICE, CARD_W, CARD_H, CARD_CATEGORIES, CARD_TEMPLATES, CARD_FONTS, CARD_COLORS, CARD_EMOJIS, cardMergedStyle, makeGreetingCard, greetingCardSummary, GiftMotif, GreetingCardFace, GreetingCardToolbar, GreetingCardDrawer });
