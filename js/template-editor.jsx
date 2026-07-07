/* ===========================================================================
   template-editor.jsx — Template editor with photo slots + canvas compositing
   Slot coords are { x, y, w, h } as pixel values on the template canvas.
   Template canvas is always 800×1120 (portrait 5:7) or 800×800 (square) or 1120×800 (landscape).
=========================================================================== */

/* ---- editable text styling ---- */
function midTruncateName(str, front = 14) {
  if (!str) return str;
  const dot = str.lastIndexOf(".");
  const ext = dot > 0 ? str.slice(dot) : "";
  const base = dot > 0 ? str.slice(0, dot) : str;
  if (base.length <= front) return str;
  return base.slice(0, front) + "\u2026" + ext;
}
const FONT_FAMILIES = [
  { label: "Sans", value: "'Helvetica Neue', Arial, sans-serif" },
  { label: "Serif", value: "Georgia, 'Times New Roman', serif" },
  { label: "Mono", value: "'Courier New', monospace" },
  { label: "Display", value: "'Futura', 'Century Gothic', sans-serif" },
  { label: "Script", value: "'Snell Roundhand', 'Brush Script MT', cursive" },
];
const TEXT_COLORS = ["#111111", "#ffffff", "#888888", "#c0392b", "#b8860b", "#2c6e49", "#2a4d8f"];
function mergedTextStyle(field, override) {
  const d = (field && field.style) || {};
  const o = override || {};
  return {
    family: o.family || d.family || "'Helvetica Neue', Arial, sans-serif",
    size: Math.round((d.size || 40) * (o.sizeScale || 1)),
    color: o.color || d.color || "#111111",
    bold: o.bold != null ? o.bold : !!d.bold,
    italic: o.italic != null ? o.italic : !!d.italic,
    letterSpacing: d.letterSpacing,
  };
}
function applyFieldText(ctx, tpl, fieldId, textStyles) {
  const field = (tpl.textFields || []).find(f => f.id === fieldId) || {};
  const s = mergedTextStyle(field, textStyles && textStyles[fieldId]);
  ctx.font = `${s.italic ? "italic " : ""}${s.bold ? "bold " : ""}${s.size}px ${s.family}`;
  ctx.fillStyle = s.color;
  ctx.letterSpacing = (s.letterSpacing != null ? s.letterSpacing : "0px");
  return s;
}

/* ---- Template definitions with slots ---- */
const TEMPLATE_DEFS = [
  {
    id: "tpl-editorial-dark",
    name: "Editorial",
    category: "Modern",
    canvasW: 800, canvasH: 1120,
    slots: [
      { id: "s1", label: "Your photo", x: 40, y: 200, w: 720, h: 560 },
    ],
    textFields: [
      { id: "quote", label: "Quote", default: '"slow down..."', box: { x: 40, y: 112, w: 720, h: 64, align: "left" }, style: { family: "Georgia, 'Times New Roman', serif", size: 52, color: "#dddddd", italic: true } },
      { id: "tag", label: "Handle", default: "@aluminyze", box: { x: 0, y: 1032, w: 800, h: 40, align: "center" }, style: { family: "'Courier New', monospace", size: 26, color: "#555555" } },
      { id: "meta", label: "Date / Info", default: "June 2024", box: { x: 40, y: 36, w: 320, h: 32, align: "left" }, style: { family: "'Courier New', monospace", size: 22, color: "#555555" } },
    ],
    draw(ctx, photos, texts, textStyles) {
      const { canvasW: W, canvasH: H } = this;
      // background
      ctx.fillStyle = "#111111"; ctx.fillRect(0, 0, W, H);
      // top meta
      applyFieldText(ctx, this, "meta", textStyles);
      ctx.fillText(texts.meta || "June 2024", 40, 60);
      ctx.fillStyle = "#555555"; ctx.font = "22px monospace";
      ctx.textAlign = "right"; ctx.fillText("STUDIO", W - 40, 60); ctx.textAlign = "left";
      // quote
      applyFieldText(ctx, this, "quote", textStyles);
      ctx.fillText(texts.quote || '"slow down..."', 40, 160);
      ctx.letterSpacing = "0px";
      // photo slot
      const slot = this.slots[0];
      ctx.fillStyle = "#222222"; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      if (photos.s1) { drawFit(ctx, photos.s1, slot.x, slot.y, slot.w, slot.h); }
      else { drawSlotPlaceholder(ctx, slot, "1"); }
      // caption bar
      ctx.fillStyle = "#1a1a1a"; ctx.fillRect(40, slot.y + slot.h + 20, 720, 80);
      ctx.fillStyle = "#444444"; ctx.font = "22px monospace";
      ctx.fillText("LOREM IPSUM DOLOR SIT AMET, CONSECTETUR ADIPISCING ELT,", 60, slot.y + slot.h + 70);
      // footer
      ctx.fillStyle = "#555555"; ctx.font = "26px monospace";
      ctx.fillText("20", 40, H - 60);
      ctx.textAlign = "right"; ctx.fillText("26", W - 40, H - 60); ctx.textAlign = "left";
      applyFieldText(ctx, this, "tag", textStyles);
      ctx.textAlign = "center"; ctx.fillText(texts.tag || "@aluminyze", W / 2, H - 60);
      ctx.textAlign = "left"; ctx.letterSpacing = "0px";
    },
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#111"/>
        <text x="6" y="11" fill="#555" fontSize="4" fontFamily="monospace">June 2024</text>
        <text x="74" y="11" fill="#555" fontSize="4" fontFamily="monospace">STUDIO</text>
        <text x="6" y="26" fill="#ddd" fontSize="8" fontFamily="serif" fontStyle="italic">"slow down"</text>
        <image href="https://images.unsplash.com/photo-1551524559-8af4e6624178?w=200&q=70" x="6" y="30" width="88" height="68" preserveAspectRatio="xMidYMid slice"/>
        <rect x="6" y="102" width="88" height="12" fill="#1a1a1a"/>
        <text x="50" y="110" textAnchor="middle" fill="#444" fontSize="3.5" fontFamily="monospace">LOREM IPSUM DOLOR SIT AMET</text>
        <text x="6" y="132" fill="#444" fontSize="4" fontFamily="monospace">20</text>
        <text x="50" y="132" textAnchor="middle" fill="#666" fontSize="4" fontFamily="monospace">@aluminyze</text>
        <text x="94" y="132" textAnchor="end" fill="#444" fontSize="4" fontFamily="monospace">26</text>
      </svg>
    ),
  },
  {
    id: "tpl-diptych",
    name: "Diptych",
    category: "Multi-photo",
    canvasW: 800, canvasH: 1120,
    slots: [
      { id: "s1", label: "Left photo", x: 40, y: 120, w: 340, h: 520 },
      { id: "s2", label: "Right photo", x: 420, y: 120, w: 340, h: 520 },
    ],
    textFields: [
      { id: "title", label: "Title", default: "DIPTYCH", box: { x: 0, y: 40, w: 800, h: 56, align: "center" }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 48, color: "#111111", bold: true, letterSpacing: "8px" } },
      { id: "caption", label: "Caption", default: "Two moments, one print.", box: { x: 0, y: 692, w: 800, h: 40, align: "center" }, style: { family: "Georgia, 'Times New Roman', serif", size: 24, color: "#777777" } },
    ],
    draw(ctx, photos, texts, textStyles) {
      const W = this.canvasW, H = this.canvasH;
      ctx.fillStyle = "#fafafa"; ctx.fillRect(0, 0, W, H);
      applyFieldText(ctx, this, "title", textStyles);
      ctx.textAlign = "center"; ctx.fillText(texts.title || "DIPTYCH", W / 2, 80); ctx.textAlign = "left";
      ctx.letterSpacing = "0px";
      const s1 = this.slots[0], s2 = this.slots[1];
      ctx.fillStyle = "#e0e0e0"; ctx.fillRect(s1.x, s1.y, s1.w, s1.h);
      ctx.fillStyle = "#e0e0e0"; ctx.fillRect(s2.x, s2.y, s2.w, s2.h);
      if (photos.s1) drawFit(ctx, photos.s1, s1.x, s1.y, s1.w, s1.h); else drawSlotPlaceholder(ctx, s1, "1");
      if (photos.s2) drawFit(ctx, photos.s2, s2.x, s2.y, s2.w, s2.h); else drawSlotPlaceholder(ctx, s2, "2");
      // divider line
      ctx.strokeStyle = "#ccc"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(W / 2, 120); ctx.lineTo(W / 2, 640); ctx.stroke();
      // caption
      applyFieldText(ctx, this, "caption", textStyles);
      ctx.textAlign = "center"; ctx.fillText(texts.caption || "Two moments, one print.", W / 2, 720); ctx.textAlign = "left";
      ctx.letterSpacing = "0px";
    },
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#fafafa"/>
        <text x="50" y="14" textAnchor="middle" fill="#111" fontSize="8" fontFamily="sans-serif" fontWeight="bold" letterSpacing="2">DIPTYCH</text>
        <image href="https://images.unsplash.com/photo-1522056615691-da7b8106c665?w=200&q=70" x="6" y="18" width="41" height="64" preserveAspectRatio="xMidYMid slice"/>
        <image href="https://images.unsplash.com/photo-1564769662533-4f00a87b4056?w=200&q=70" x="53" y="18" width="41" height="64" preserveAspectRatio="xMidYMid slice"/>
        <text x="50" y="98" textAnchor="middle" fill="#999" fontSize="5" fontFamily="serif">Two moments, one print.</text>
      </svg>
    ),
  },
  {
    id: "tpl-triptych",
    name: "Triptych",
    category: "Multi-photo",
    canvasW: 800, canvasH: 1000,
    slots: [
      { id: "s1", label: "Hero photo (top)", x: 40, y: 80, w: 720, h: 440 },
      { id: "s2", label: "Left detail", x: 40, y: 540, w: 340, h: 380 },
      { id: "s3", label: "Right detail", x: 420, y: 540, w: 340, h: 380 },
    ],
    textFields: [
      { id: "caption", label: "Caption", default: "A journey in three.", box: { x: 0, y: 18, w: 800, h: 38, align: "center" }, style: { family: "Georgia, 'Times New Roman', serif", size: 28, color: "#888888", italic: true } },
    ],
    draw(ctx, photos, texts, textStyles) {
      const W = this.canvasW, H = this.canvasH;
      ctx.fillStyle = "#f5f0e8"; ctx.fillRect(0, 0, W, H);
      const [s1, s2, s3] = this.slots;
      ctx.fillStyle = "#d4cec8";
      ctx.fillRect(s1.x, s1.y, s1.w, s1.h);
      ctx.fillRect(s2.x, s2.y, s2.w, s2.h);
      ctx.fillRect(s3.x, s3.y, s3.w, s3.h);
      if (photos.s1) drawFit(ctx, photos.s1, s1.x, s1.y, s1.w, s1.h); else drawSlotPlaceholder(ctx, s1, "1");
      if (photos.s2) drawFit(ctx, photos.s2, s2.x, s2.y, s2.w, s2.h); else drawSlotPlaceholder(ctx, s2, "2");
      if (photos.s3) drawFit(ctx, photos.s3, s3.x, s3.y, s3.w, s3.h); else drawSlotPlaceholder(ctx, s3, "3");
      applyFieldText(ctx, this, "caption", textStyles);
      ctx.textAlign = "center"; ctx.fillText(texts.caption || "A journey in three.", W / 2, 48); ctx.textAlign = "left";
      ctx.letterSpacing = "0px";
    },
    thumbnail: (
      <svg viewBox="0 0 100 125" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="125" fill="#f5f0e8"/>
        <text x="50" y="10" textAnchor="middle" fill="#888" fontSize="4.5" fontFamily="serif" fontStyle="italic">A journey in three.</text>
        <image href="https://images.unsplash.com/photo-1530870110042-98b2cb110834?w=300&q=70" x="6" y="14" width="88" height="46" preserveAspectRatio="xMidYMid slice"/>
        <image href="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=200&q=70" x="6" y="64" width="41" height="52" preserveAspectRatio="xMidYMid slice"/>
        <image href="https://images.unsplash.com/photo-1522163182402-834f871fd851?w=200&q=70" x="53" y="64" width="41" height="52" preserveAspectRatio="xMidYMid slice"/>
      </svg>
    ),
  },
  {
    id: "tpl-grid-4",
    name: "Grid 2×2",
    category: "Multi-photo",
    canvasW: 800, canvasH: 800,
    slots: [
      { id: "s1", label: "Top left", x: 20, y: 20, w: 370, h: 370 },
      { id: "s2", label: "Top right", x: 410, y: 20, w: 370, h: 370 },
      { id: "s3", label: "Bottom left", x: 20, y: 410, w: 370, h: 370 },
      { id: "s4", label: "Bottom right", x: 410, y: 410, w: 370, h: 370 },
    ],
    textFields: [],
    draw(ctx, photos, texts) {
      const W = this.canvasW, H = this.canvasH;
      ctx.fillStyle = "#1a1a1a"; ctx.fillRect(0, 0, W, H);
      const [s1, s2, s3, s4] = this.slots;
      [s1, s2, s3, s4].forEach(s => { ctx.fillStyle = "#2a2a2a"; ctx.fillRect(s.x, s.y, s.w, s.h); });
      if (photos.s1) drawFit(ctx, photos.s1, s1.x, s1.y, s1.w, s1.h); else drawSlotPlaceholder(ctx, s1, "1");
      if (photos.s2) drawFit(ctx, photos.s2, s2.x, s2.y, s2.w, s2.h); else drawSlotPlaceholder(ctx, s2, "2");
      if (photos.s3) drawFit(ctx, photos.s3, s3.x, s3.y, s3.w, s3.h); else drawSlotPlaceholder(ctx, s3, "3");
      if (photos.s4) drawFit(ctx, photos.s4, s4.x, s4.y, s4.w, s4.h); else drawSlotPlaceholder(ctx, s4, "4");
    },
    thumbnail: (
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="100" fill="#1a1a1a"/>
        <image href="https://images.unsplash.com/photo-1551524559-8af4e6624178?w=200&q=70" x="4" y="4" width="44" height="44" preserveAspectRatio="xMidYMid slice"/>
        <image href="https://images.unsplash.com/photo-1522056615691-da7b8106c665?w=200&q=70" x="52" y="4" width="44" height="44" preserveAspectRatio="xMidYMid slice"/>
        <image href="https://images.unsplash.com/photo-1564769662533-4f00a87b4056?w=200&q=70" x="4" y="52" width="44" height="44" preserveAspectRatio="xMidYMid slice"/>
        <image href="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=200&q=70" x="52" y="52" width="44" height="44" preserveAspectRatio="xMidYMid slice"/>
        <rect x="48" y="0" width="4" height="100" fill="#1a1a1a"/>
        <rect x="0" y="48" width="100" height="4" fill="#1a1a1a"/>
      </svg>
    ),
  },
  {
    id: "tpl-adventure",
    name: "Adventure",
    category: "Outdoor",
    canvasW: 1120, canvasH: 800,
    slots: [
      { id: "s1", label: "Your photo", x: 60, y: 60, w: 1000, h: 680 },
    ],
    textFields: [
      { id: "location", label: "Location", default: "YOSEMITE, CA", box: { x: 0, y: 700, w: 1120, h: 56, align: "center" }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 48, color: "#ffffff", bold: true, letterSpacing: "12px" } },
      { id: "year", label: "Year", default: "2024", box: { x: 0, y: 80, w: 1120, h: 36, align: "center" }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 28, color: "rgba(255,255,255,0.5)", letterSpacing: "6px" } },
    ],
    draw(ctx, photos, texts, textStyles) {
      const W = this.canvasW, H = this.canvasH;
      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, W, H);
      const slot = this.slots[0];
      ctx.fillStyle = "#111820"; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      if (photos.s1) drawFit(ctx, photos.s1, slot.x, slot.y, slot.w, slot.h); else drawSlotPlaceholder(ctx, slot, "1");
      // overlay gradient
      const grad = ctx.createLinearGradient(0, H - 160, 0, H);
      grad.addColorStop(0, "rgba(13,17,23,0)"); grad.addColorStop(1, "rgba(13,17,23,0.9)");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      // corner brackets
      const bW = 50, bH = 50, bT = 4;
      const corners = [[slot.x, slot.y], [slot.x + slot.w, slot.y], [slot.x, slot.y + slot.h], [slot.x + slot.w, slot.y + slot.h]];
      ctx.strokeStyle = "white"; ctx.lineWidth = bT;
      corners.forEach(([cx, cy], i) => {
        const dx = i % 2 === 0 ? 1 : -1, dy = i < 2 ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(cx + dx * bW, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy * bH); ctx.stroke();
      });
      // text
      applyFieldText(ctx, this, "location", textStyles);
      ctx.textAlign = "center"; ctx.fillText(texts.location || "YOSEMITE, CA", W / 2, H - 60); ctx.textAlign = "left"; ctx.letterSpacing = "0px";
      applyFieldText(ctx, this, "year", textStyles);
      ctx.textAlign = "center"; ctx.fillText(texts.year || "2024", W / 2, slot.y + 44); ctx.textAlign = "left"; ctx.letterSpacing = "0px";
    },
    thumbnail: (
      <svg viewBox="0 0 140 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="140" height="100" fill="#0d1117"/>
        <image href="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&q=70" x="6" y="6" width="128" height="88" preserveAspectRatio="xMidYMid slice"/>
        <rect x="6" y="6" width="128" height="88" fill="rgba(0,0,0,0.3)"/>
        <line x1="6" y1="6" x2="22" y2="6" stroke="white" strokeWidth="2"/>
        <line x1="6" y1="6" x2="6" y2="22" stroke="white" strokeWidth="2"/>
        <line x1="134" y1="6" x2="118" y2="6" stroke="white" strokeWidth="2"/>
        <line x1="134" y1="6" x2="134" y2="22" stroke="white" strokeWidth="2"/>
        <line x1="6" y1="94" x2="22" y2="94" stroke="white" strokeWidth="2"/>
        <line x1="6" y1="94" x2="6" y2="78" stroke="white" strokeWidth="2"/>
        <line x1="134" y1="94" x2="118" y2="94" stroke="white" strokeWidth="2"/>
        <line x1="134" y1="94" x2="134" y2="78" stroke="white" strokeWidth="2"/>
        <text x="70" y="88" textAnchor="middle" fill="white" fontSize="6" letterSpacing="4" opacity="0.95">YOSEMITE, CA</text>
      </svg>
    ),
  },
  {
    id: "tpl-polaroid",
    name: "Polaroid",
    category: "Retro",
    canvasW: 800, canvasH: 1000,
    slots: [
      { id: "s1", label: "Your photo", x: 60, y: 60, w: 680, h: 780 },
    ],
    textFields: [
      { id: "note", label: "Note", default: "summer vibes ✦", box: { x: 0, y: 884, w: 800, h: 52, align: "center" }, style: { family: "'Snell Roundhand', 'Brush Script MT', cursive", size: 44, color: "#888888", italic: true } },
    ],
    draw(ctx, photos, texts, textStyles) {
      const W = this.canvasW, H = this.canvasH;
      ctx.fillStyle = "#e0dbd2"; ctx.fillRect(0, 0, W, H);
      // polaroid frame
      ctx.shadowColor = "rgba(0,0,0,0.2)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 4;
      ctx.fillStyle = "white"; ctx.fillRect(50, 50, 700, 900);
      ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      const slot = this.slots[0];
      ctx.fillStyle = "#d4cec8"; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      if (photos.s1) drawFit(ctx, photos.s1, slot.x, slot.y, slot.w, slot.h); else drawSlotPlaceholder(ctx, slot, "1");
      // note
      applyFieldText(ctx, this, "note", textStyles);
      ctx.textAlign = "center"; ctx.fillText(texts.note || "summer vibes ✦", W / 2, 920); ctx.textAlign = "left";
      ctx.letterSpacing = "0px";
    },
    thumbnail: (
      <svg viewBox="0 0 100 125" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="125" fill="#ddd8cf"/>
        <rect x="12" y="8" width="76" height="109" rx="1" fill="white"/>
        <image href="https://images.unsplash.com/photo-1522056615691-da7b8106c665?w=200&q=70" x="18" y="14" width="64" height="82" preserveAspectRatio="xMidYMid slice"/>
        <text x="50" y="108" textAnchor="middle" fill="#888" fontSize="7" fontFamily="cursive">summer vibes ✦</text>
      </svg>
    ),
  },
  {
    id: "tpl-magazine",
    name: "Magazine",
    category: "Modern",
    canvasW: 800, canvasH: 1120,
    slots: [
      { id: "s1", label: "Main photo", x: 40, y: 40, w: 720, h: 480 },
    ],
    textFields: [
      { id: "headline", label: "Headline", default: "THE MOMENT", box: { x: 40, y: 600, w: 720, h: 210, align: "left" }, style: { family: "Georgia, 'Times New Roman', serif", size: 96, color: "#111111", bold: true } },
      { id: "subtext", label: "Subtext", default: "A story in one frame.", box: { x: 40, y: 850, w: 720, h: 42, align: "left" }, style: { family: "'Helvetica Neue', Arial, sans-serif", size: 32, color: "#777777" } },
    ],
    draw(ctx, photos, texts, textStyles) {
      const W = this.canvasW, H = this.canvasH;
      ctx.fillStyle = "#f0ece4"; ctx.fillRect(0, 0, W, H);
      const slot = this.slots[0];
      ctx.fillStyle = "#d4cfc8"; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      if (photos.s1) drawFit(ctx, photos.s1, slot.x, slot.y, slot.w, slot.h); else drawSlotPlaceholder(ctx, slot, "1");
      // divider
      ctx.strokeStyle = "#111"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(40, 560); ctx.lineTo(760, 560); ctx.stroke();
      // headline
      const hs = applyFieldText(ctx, this, "headline", textStyles);
      ctx.fillText(texts.headline?.split(" ")[0] || "THE", 40, 680);
      ctx.fillText(texts.headline?.split(" ").slice(1).join(" ") || "MOMENT", 40, 680 + Math.round(hs.size * 1.15));
      // sub divider
      ctx.letterSpacing = "0px";
      ctx.strokeStyle = "#111"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(40, 820); ctx.lineTo(760, 820); ctx.stroke();
      // subtext
      applyFieldText(ctx, this, "subtext", textStyles);
      ctx.fillText(texts.subtext || "A story in one frame.", 40, 880);
      ctx.letterSpacing = "0px";
      // footer
      ctx.fillStyle = "#aaa"; ctx.font = "24px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Vol. 01  ·  aluminyze", W / 2, H - 40); ctx.textAlign = "left";
    },
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#f0ece4"/>
        <image href="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=200&q=70" x="6" y="6" width="88" height="55" preserveAspectRatio="xMidYMid slice"/>
        <line x1="6" y1="67" x2="94" y2="67" stroke="#111" strokeWidth="0.5"/>
        <text x="6" y="82" fill="#111" fontSize="13" fontFamily="serif" fontWeight="bold">THE</text>
        <text x="6" y="95" fill="#111" fontSize="13" fontFamily="serif" fontWeight="bold">MOMENT</text>
        <line x1="6" y1="100" x2="94" y2="100" stroke="#111" strokeWidth="0.5"/>
        <text x="6" y="110" fill="#777" fontSize="4.5" fontFamily="sans-serif">A story in one frame.</text>
        <text x="6" y="133" fill="#999" fontSize="4" fontFamily="sans-serif">Vol. 01  ·  aluminyze</text>
      </svg>
    ),
  },
  {
    id: "tpl-wedding",
    name: "Wedding",
    category: "Celebration",
    canvasW: 800, canvasH: 1120,
    slots: [
      { id: "s1", label: "Your photo", x: 60, y: 120, w: 680, h: 720 },
    ],
    textFields: [
      { id: "names", label: "Names", default: "Sarah & James", box: { x: 0, y: 40, w: 800, h: 52, align: "center" }, style: { family: "Georgia, 'Times New Roman', serif", size: 42, color: "#8a6a40", italic: true } },
      { id: "date", label: "Date", default: "June 14, 2024", box: { x: 0, y: 906, w: 800, h: 40, align: "center" }, style: { family: "Georgia, 'Times New Roman', serif", size: 32, color: "#8a6a40" } },
    ],
    draw(ctx, photos, texts, textStyles) {
      const W = this.canvasW, H = this.canvasH;
      ctx.fillStyle = "#faf7f2"; ctx.fillRect(0, 0, W, H);
      // top text
      applyFieldText(ctx, this, "names", textStyles);
      ctx.textAlign = "center"; ctx.fillText(texts.names || "Sarah & James", W / 2, 80); ctx.textAlign = "left";
      ctx.letterSpacing = "0px";
      ctx.strokeStyle = "#c4a882"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(60, 96); ctx.lineTo(740, 96); ctx.stroke();
      // photo slot
      const slot = this.slots[0];
      ctx.fillStyle = "#ede5d8"; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      if (photos.s1) drawFit(ctx, photos.s1, slot.x, slot.y, slot.w, slot.h); else drawSlotPlaceholder(ctx, slot, "1");
      ctx.strokeStyle = "#c4a882"; ctx.lineWidth = 2;
      ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
      // bottom
      ctx.beginPath(); ctx.moveTo(60, 870); ctx.lineTo(740, 870); ctx.stroke();
      applyFieldText(ctx, this, "date", textStyles);
      ctx.textAlign = "center"; ctx.fillText(texts.date || "June 14, 2024", W / 2, 940); ctx.textAlign = "left";
      ctx.letterSpacing = "0px";
    },
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#faf7f2"/>
        <text x="50" y="13" textAnchor="middle" fill="#8a6a40" fontSize="5.5" fontFamily="serif" letterSpacing="1">Sarah &amp; James</text>
        <line x1="10" y1="16" x2="90" y2="16" stroke="#c4a882" strokeWidth="0.5"/>
        <image href="https://images.unsplash.com/photo-1522163182402-834f871fd851?w=200&q=70" x="10" y="20" width="80" height="84" preserveAspectRatio="xMidYMid slice"/>
        <rect x="10" y="20" width="80" height="84" fill="none" stroke="#c4a882" strokeWidth="0.8"/>
        <line x1="10" y1="108" x2="90" y2="108" stroke="#c4a882" strokeWidth="0.5"/>
        <text x="50" y="120" textAnchor="middle" fill="#8a6a40" fontSize="5" fontFamily="serif">June 14, 2024</text>
      </svg>
    ),
  },
];

/* ---- Canvas helpers ---- */
/* accepts either a raw HTMLImageElement OR a photo object { img, cropX, cropY, zoom, rotation, aiStyle, border, borderThickness, borderColor } */
function drawFit(ctx, p, x, y, w, h) {
  if (!p) return;
  const img = p.img ? p.img : p;
  if (!img || !img.naturalWidth) return;
  const zoom = p.zoom || 1, rot = ((p.rotation || 0) * Math.PI) / 180;
  const ox = p.cropX || 0, oy = p.cropY || 0;
  const AI = (window.AI_FILTER && p.aiStyle && window.AI_FILTER[p.aiStyle]) || "none";
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.filter = AI;
  // cover-fit scale (so the photo always fills the slot at zoom 1)
  const baseScale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
  const dw = img.naturalWidth * baseScale, dh = img.naturalHeight * baseScale;
  ctx.translate(x + w / 2 + ox, y + h / 2 + oy);
  ctx.rotate(rot);
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
  // per-photo border drawn inside the slot
  if (p.border) {
    const bpx = (window.PHOTO_BORDER_PX && window.PHOTO_BORDER_PX[p.borderThickness]) || 6;
    ctx.save();
    ctx.strokeStyle = p.borderColor || "#000";
    ctx.lineWidth = bpx;
    ctx.strokeRect(x + bpx / 2, y + bpx / 2, w - bpx, h - bpx);
    ctx.restore();
  }
}
function drawSlotPlaceholder(ctx, slot, num) {
  // clean light fill — the interactive "+ Add photo" affordance is drawn as a DOM overlay on top
  ctx.fillStyle = "#e9e9e9"; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
}

/* ---- full library picker (handles large libraries: search + scroll grid) ---- */
function LibraryPickerModal({ open, library, onPick, onClose }) {
  const { cx } = window;
  const [q, setQ] = React.useState("");
  if (!open) return null;
  const lib = library || [];
  const filtered = q ? lib.filter(l => (l.name || "").toLowerCase().includes(q.toLowerCase())) : lib;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-sm p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl anim-sheet sm:max-h-[80vh] sm:rounded-2xl sm:anim-pop" onMouseDown={(e) => e.stopPropagation()}>
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5"><div className="h-1.5 w-10 rounded-full bg-neutral-300"></div></div>
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <span className="text-base font-semibold">Your library</span>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-neutral-500 hover:bg-neutral-100">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div className="px-5 py-3 border-b border-neutral-100">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search photos…"
            className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-[13px] focus:border-ink focus:outline-none" />
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-neutral-400">No photos found.</div>
          ) : (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
              {filtered.map(l => (
                <button key={l.id} type="button" title={l.name} onClick={() => onPick(l)}
                  className="group flex flex-col gap-1 overflow-hidden rounded-xl text-left">
                  <div className="aspect-square overflow-hidden rounded-xl bg-neutral-100 ring-1 ring-black/5 transition group-hover:ring-2 group-hover:ring-ink">
                    <img src={l.artwork} alt={l.name} className="h-full w-full object-cover" />
                  </div>
                  <span className="truncate px-0.5 text-[10px] text-neutral-500">{l.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---- shared per-photo adjust controls (collage cells + template slots) ---- */
function PhotoAdjustControls({ photo, library, onChange, onReplaceDevice, onPickLibrary, onBrowseLibrary, onRemove }) {
  const { cx, Icon } = window;
  const RES = (id, url) => (window.__resources && window.__resources[id]) || url;
  const borderThicknessOptions = window.borderThicknessOptions || ['1/4"', '1/2"', '3/4"'];
  const borderColors = window.borderColors || ["#000000", "#ffffff", "#c0c0c0"];
  const AI_STYLES = [
    { id: null, label: "None", sub: null, preview: RES("aiNonePreview", "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=120&q=80") },
    { id: "cartoon-classic", label: "Cartoon", sub: "Classic", preview: RES("aiCartoonClassic", "uploads/Screenshot 2026-06-24 at 4.44.37 PM.png") },
    { id: "cartoon-funny", label: "Cartoon", sub: "Funny", preview: RES("aiCartoonFunny", "uploads/Screenshot 2026-06-24 at 4.45.07 PM.png") },
  ];
  if (!photo || !photo.url) {
    return (
      <div className="space-y-3">
        <div className="rounded-xl bg-neutral-50 p-3 text-[12px] text-neutral-500">This cell is empty. Add a photo to adjust it.</div>
        <SourcePicker library={library} photo={photo} onReplaceDevice={onReplaceDevice} onPickLibrary={onPickLibrary} onBrowseLibrary={onBrowseLibrary} />
      </div>
    );
  }
  const rotate = (deg) => onChange({ rotation: (((photo.rotation || 0) + deg) % 360 + 360) % 360 });
  return (
    <div className="space-y-4">
      {/* photo name + meta + remove (mirrors the main editor's print header) */}
      <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-3">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-semibold text-neutral-900" title={photo.name || "Photo"}>{midTruncateName(photo.name) || "Photo"}</div>
          <div className="mt-0.5 text-[11px] text-neutral-400">
            <window.PixelDims url={photo.url} fallback="Image" />
          </div>
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} title="Remove photo"
            className="grid h-7 w-7 place-items-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-500">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        )}
      </div>
      {/* position / zoom / rotate */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[12px] text-neutral-500">
          <span className="font-semibold text-neutral-700">Crop & position</span>
          <button type="button" onClick={() => onChange({ cropX: 0, cropY: 0, zoom: 1, rotation: 0 })} className="font-semibold text-neutral-400 hover:text-neutral-700">Reset</button>
        </div>
        <p className="mb-2 text-[11px] text-neutral-400">Drag the photo in the preview to reposition.</p>
        <div className="mb-1 text-[11px] text-neutral-500">Zoom</div>
        <input type="range" min="1" max="2.5" step="0.01" value={photo.zoom || 1}
          onChange={(e) => onChange({ zoom: parseFloat(e.target.value) })}
          className="w-full accent-neutral-900" />
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[11px] text-neutral-500">Rotate</span>
          <button type="button" onClick={() => rotate(-90)} className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-100" title="Rotate left">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
          </button>
          <button type="button" onClick={() => rotate(90)} className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-100" title="Rotate right">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          </button>
        </div>
      </div>

      {/* AI cartoon */}
      <div>
        <div className="mb-1.5 text-[12px] font-semibold text-neutral-700">Effect</div>
        <div className="flex flex-wrap gap-2">
          {AI_STYLES.map(s => {
            const active = (photo.aiStyle ?? null) === s.id;
            return (
              <button key={s.id ?? "none"} type="button" onClick={() => onChange({ aiStyle: s.id })}
                className={cx("flex flex-col items-center gap-1 rounded-xl border-2 p-1.5 transition", active ? "border-ink" : "border-neutral-200 hover:border-neutral-400")}>
                <div className="h-12 w-12 rounded-lg overflow-hidden bg-neutral-100">
                  <img src={s.preview} alt={s.label} draggable={false} className="h-full w-full object-cover" />
                </div>
                <div className="text-center leading-tight">
                  <div className="text-[10px] font-semibold text-neutral-700">{s.label}</div>
                  {s.sub && <div className="text-[9px] text-neutral-400">{s.sub}</div>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* border */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[12px] font-semibold text-neutral-700">Border</span>
          <button type="button" onClick={() => onChange({ border: !photo.border })}
            className={cx("relative h-5 w-9 rounded-full transition", photo.border ? "bg-ink" : "bg-neutral-300")}>
            <span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white transition", photo.border ? "left-[18px]" : "left-0.5")} />
          </button>
        </div>
        {photo.border && (
          <div className="space-y-2">
            <div className="flex gap-1.5">
              {borderThicknessOptions.map(t => (
                <button key={t} type="button" onClick={() => onChange({ borderThickness: t })}
                  className={cx("flex-1 rounded-lg border py-1 text-[11px] font-semibold transition",
                    (photo.borderThickness || '1/4"') === t ? "border-ink bg-neutral-800 text-white" : "border-neutral-200 text-neutral-600 hover:border-neutral-300")}>
                  {t}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              {borderColors.map(c => (
                <button key={c} type="button" onClick={() => onChange({ borderColor: c })}
                  className={cx("h-6 w-6 rounded-full border transition", (photo.borderColor || "#000000") === c ? "ring-2 ring-ink ring-offset-1" : "border-neutral-200")}
                  style={{ background: c, boxShadow: c.toLowerCase() === "#000000" ? "inset 0 0 0 1px rgba(255,255,255,0.35)" : undefined }} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* replace */}
      <div className="space-y-2 border-t border-neutral-100 pt-3">
        <SourcePicker library={library} photo={photo} onReplaceDevice={onReplaceDevice} onPickLibrary={onPickLibrary} onBrowseLibrary={onBrowseLibrary} />
      </div>
    </div>
  );
}

function SourcePicker({ library, photo, onReplaceDevice, onPickLibrary, onBrowseLibrary }) {
  const { cx, Icon } = window;
  const lib = library || [];
  const recents = lib.slice(-6).reverse();
  const [open, setOpen] = React.useState(false);
  const hasPhoto = photo && photo.url;
  return (
    <div className="space-y-2">
      <button type="button" onClick={() => (lib.length ? setOpen(o => !o) : onReplaceDevice())}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white py-2 text-[12px] font-semibold text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50">
        <Icon kind="plus" className="h-3.5 w-3.5" />
        {hasPhoto ? "Replace photo" : "Add photo"}
        {lib.length > 0 && (
          <svg className={cx("ml-0.5 transition", open ? "rotate-180" : "")} width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        )}
      </button>
      {open && lib.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => { onReplaceDevice(); setOpen(false); }}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-neutral-700 hover:text-ink">
              <Icon kind="plus" className="h-3.5 w-3.5" /> Upload
            </button>
            {onBrowseLibrary && (
              <button type="button" onClick={() => { onBrowseLibrary(); setOpen(false); }}
                className="text-[12px] font-semibold text-ink underline-offset-2 hover:underline">Browse library →</button>
            )}
          </div>
          <div>
            <div className="mb-1.5 text-[11px] font-medium text-neutral-400">Recent</div>
            <div className="flex flex-wrap gap-2">
              {recents.map(l => (
                <button key={l.id} type="button" title={l.name} onClick={() => { onPickLibrary(l); setOpen(false); }}
                  className={cx("h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-neutral-100 ring-offset-1 transition",
                    photo && photo.url === l.artwork ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-neutral-300")}>
                  <img src={l.artwork} alt={l.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- Template editor modal ---- */
function TemplateEditor({ template, initialPhotos = {}, initialTexts, initialTextStyles, onClose, onCompose, library = [] }) {
  const tpl = TEMPLATE_DEFS.find(t => t.id === template.id) || TEMPLATE_DEFS[0];
  const [photos, setPhotos] = React.useState(initialPhotos);        // { slotId: { img, url, cropX, cropY, zoom, rotation, aiStyle, border, ... } }
  const [texts, setTexts] = React.useState(() => initialTexts || Object.fromEntries(tpl.textFields.map(f => [f.id, f.default])));
  const [textStyles, setTextStyles] = React.useState(() => initialTextStyles || {});
  const [composing, setComposing] = React.useState(false);
  const [activeSlot, setActiveSlot] = React.useState(tpl.slots[0] ? tpl.slots[0].id : null);
  const [selField, setSelField] = React.useState(null); // selected text field id (for inline edit + toolbar)
  const [emojiOpen, setEmojiOpen] = React.useState(false);
  const [libPicker, setLibPicker] = React.useState(false);
  const inlineRef = React.useRef(null);
  const fileRef = React.useRef(null);
  const previewRef = React.useRef(null);
  const dragRef = React.useRef(null);
  const { cx, makePhotoCell } = window;

  const scale = 0.45; // preview scale factor

  const setSlot = (id, patch) => setPhotos(prev => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }));
  const loadImg = (url, cb) => { const img = new Image(); img.crossOrigin = "anonymous"; img.onload = () => cb(img); img.src = url; };
  const fillSlot = (id, url, name, fileSize) => loadImg(url, (img) => setPhotos(prev => ({ ...prev, [id]: { ...(window.makePhotoCell ? window.makePhotoCell(url, name, fileSize) : { url, name, fileSize, cropX: 0, cropY: 0, zoom: 1, rotation: 0 }), img } })));
  const PW = Math.round(tpl.canvasW * scale), PH = Math.round(tpl.canvasH * scale);

  // draw preview whenever photos/texts change
  React.useEffect(() => {
    if (!previewRef.current) return;
    const ctx = previewRef.current.getContext("2d");
    previewRef.current.width = tpl.canvasW;
    previewRef.current.height = tpl.canvasH;
    // blank the field being edited so the inline input shows in its place ("\u00a0" stays truthy past the || fallback)
    const drawTexts = selField ? { ...texts, [selField]: "\u00a0" } : texts;
    ctx.save(); tpl.draw(ctx, photos, drawTexts, textStyles); ctx.restore();
  }, [photos, texts, textStyles, tpl, selField]);

  const handleSlotClick = (slotId) => {
    setSelField(null);
    setActiveSlot(slotId);
    if (!photos[slotId] || !photos[slotId].url) { fileRef.current && fileRef.current.click(); }
  };

  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => fillSlot(activeSlot, ev.target.result, file.name, file.size);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // drag-to-pan the active slot's photo directly on the preview
  const onSlotDragStart = (e, slotId) => {
    const p = photos[slotId]; if (!p || !p.url) return;
    e.preventDefault();
    dragRef.current = { id: slotId, sx: e.clientX, sy: e.clientY, ox: p.cropX || 0, oy: p.cropY || 0 };
    const move = (ev) => {
      if (!dragRef.current) return;
      const d = dragRef.current;
      // preview is scaled; convert screen delta back to canvas px
      setSlot(d.id, { cropX: d.ox + (ev.clientX - d.sx) / scale, cropY: d.oy + (ev.clientY - d.sy) / scale });
    };
    const up = () => { dragRef.current = null; window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
    window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
  };

  const handleCompose = async () => {
    setComposing(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = tpl.canvasW; canvas.height = tpl.canvasH;
      const ctx = canvas.getContext("2d");
      tpl.draw(ctx, photos, texts, textStyles);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      onCompose({ artwork: dataUrl, name: tpl.name + " template", photos, texts, textStyles });
    } catch(e) { console.error(e); }
    setComposing(false);
  };

  const filledCount = Object.keys(photos).filter(k => photos[k] && photos[k].url).length;
  const canCompose = filledCount > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="flex h-full w-full max-w-5xl flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:rounded-2xl" style={{maxHeight: "100%"}}>
        {/* header */}
        <div className="flex items-center justify-between gap-2 border-b border-neutral-100 px-4 py-3 sm:px-6 sm:py-4 flex-shrink-0">
          <div className="flex min-w-0 items-center gap-2">
            <button onClick={onClose} className="shrink-0 text-neutral-400 hover:text-neutral-700 transition text-sm font-medium">←</button>
            <span className="truncate text-[15px] font-semibold sm:text-base">{tpl.name}</span>
            <span className="hidden shrink-0 text-sm text-neutral-400 sm:inline">· {filledCount}/{tpl.slots.length} added</span>
          </div>
          <button disabled={!canCompose || composing} onClick={handleCompose}
            className="shrink-0 rounded-xl bg-ink px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed">
            {composing ? "Composing…" : "Add to canvas →"}
          </button>
        </div>

        {/* body */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden sm:flex-row">
          {/* preview */}
          <div className="relative flex min-h-[42vh] flex-1 items-center justify-center overflow-auto bg-neutral-100 p-4 sm:min-h-0 sm:p-6"
            onMouseDown={() => { setSelField(null); setEmojiOpen(false); }}>
            {/* floating text toolbar — pinned to top of the preview pane */}
            {selField && (() => {
              const f = (tpl.textFields || []).find(x => x.id === selField); if (!f) return null;
              const st = mergedTextStyle(f, textStyles[selField]);
              const ov = textStyles[selField] || {};
              const setStyle = (patch) => setTextStyles(prev => ({ ...prev, [selField]: { ...(prev[selField] || {}), ...patch } }));
              return (
                <div className="z-30 flex items-center gap-1.5 rounded-2xl border border-black/5 bg-white px-2.5 py-1.5 shadow-xl shadow-black/15"
                  onMouseDown={(e) => e.stopPropagation()}
                  style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)" }}>
                  {/* font */}
                  <select value={st.family} onChange={e => setStyle({ family: e.target.value })}
                    className="h-8 rounded-lg px-2 text-[12px] font-medium text-neutral-700 hover:bg-neutral-100 focus:outline-none cursor-pointer" style={{ fontFamily: st.family }}>
                    {FONT_FAMILIES.map(ff => <option key={ff.label} value={ff.value} style={{ fontFamily: ff.value }}>{ff.label}</option>)}
                  </select>
                  <span className="h-5 w-px bg-neutral-200" />
                  {/* size */}
                  <div className="flex items-center">
                    <button type="button" onClick={() => setStyle({ sizeScale: Math.max(0.5, (ov.sizeScale || 1) - 0.08) })} className="grid h-7 w-6 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 text-[15px]">−</button>
                    <span className="w-7 text-center text-[12px] tabular-nums text-neutral-700">{st.size}</span>
                    <button type="button" onClick={() => setStyle({ sizeScale: Math.min(2.2, (ov.sizeScale || 1) + 0.08) })} className="grid h-7 w-6 place-items-center rounded-md text-neutral-600 hover:bg-neutral-100 text-[15px]">+</button>
                  </div>
                  <span className="h-5 w-px bg-neutral-200" />
                  {/* color */}
                  <div className="flex items-center gap-1">
                    {TEXT_COLORS.slice(0, 5).map(c => (
                      <button key={c} type="button" onClick={() => setStyle({ color: c })}
                        className={cx("h-5 w-5 rounded-full transition", st.color === c ? "ring-2 ring-ink ring-offset-1" : "ring-1 ring-black/10")}
                        style={{ background: c }} title={c} />
                    ))}
                  </div>
                  <span className="h-5 w-px bg-neutral-200" />
                  {/* B / I */}
                  <button type="button" onClick={() => setStyle({ bold: !st.bold })}
                    className={cx("grid h-7 w-7 place-items-center rounded-md text-[14px] font-bold transition", st.bold ? "bg-ink text-white" : "text-neutral-600 hover:bg-neutral-100")}>B</button>
                  <button type="button" onClick={() => setStyle({ italic: !st.italic })}
                    className={cx("grid h-7 w-7 place-items-center rounded-md text-[14px] italic transition", st.italic ? "bg-ink text-white" : "text-neutral-600 hover:bg-neutral-100")} style={{ fontFamily: "Georgia, serif" }}>I</button>
                  <span className="h-5 w-px bg-neutral-200" />
                  {/* emoji */}
                  <div className="relative">
                    <button type="button" onClick={() => setEmojiOpen(o => !o)}
                      className={cx("grid h-7 w-7 place-items-center rounded-md text-[15px] transition", emojiOpen ? "bg-neutral-100" : "hover:bg-neutral-100")} title="Add emoji">🙂</button>
                    {emojiOpen && (
                      <div className="absolute right-0 top-full z-30 mt-1.5 w-[232px] rounded-xl border border-neutral-200 bg-white p-2 shadow-xl">
                        <div className="grid grid-cols-8 gap-0.5">
                          {["❤️","✨","⭐","🌟","☀️","🌈","🌸","🌿","🔥","💫","🎉","💛","😊","📸","🥂","🌊","🏔️","🍃","🤍","💍","🎂","🐾","✦","♥"].map(em => (
                            <button key={em} type="button"
                              onClick={() => {
                                const el = inlineRef.current; const cur = texts[selField] || "";
                                if (el && typeof el.selectionStart === "number") {
                                  const a = el.selectionStart, b = el.selectionEnd;
                                  const next = cur.slice(0, a) + em + cur.slice(b);
                                  setTexts(prev => ({ ...prev, [selField]: next }));
                                  requestAnimationFrame(() => { el.focus(); const p = a + em.length; el.setSelectionRange(p, p); });
                                } else {
                                  setTexts(prev => ({ ...prev, [selField]: cur + em }));
                                }
                              }}
                              className="grid h-7 w-7 place-items-center rounded-md text-[16px] hover:bg-neutral-100">{em}</button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
            <div className="relative" style={{width: PW, height: PH, flexShrink: 0}}>
              <canvas ref={previewRef} style={{width: PW, height: PH, display: "block", borderRadius: 6, boxShadow: "0 8px 40px rgba(0,0,0,0.2)"}} />
              {/* clickable slot overlays */}
              {tpl.slots.map(slot => {
                const filled = photos[slot.id] && photos[slot.id].url;
                const sel = activeSlot === slot.id;
                return (
                <button key={slot.id} onClick={() => handleSlotClick(slot.id)}
                  onMouseDown={filled ? (e) => { setActiveSlot(slot.id); onSlotDragStart(e, slot.id); } : undefined}
                  className={cx("absolute border-2 transition group",
                    filled ? (sel ? "border-accent cursor-grab active:cursor-grabbing" : "border-transparent hover:border-accent cursor-pointer")
                           : (sel ? "border-accent bg-neutral-200/40" : "border-dashed border-neutral-400 hover:border-accent hover:bg-neutral-200/50"))}
                  style={{ left: slot.x * scale, top: slot.y * scale, width: slot.w * scale, height: slot.h * scale, background: "transparent" }}
                  title={filled ? "Drag to reposition" : `Click to upload: ${slot.label}`}>
                  {!filled && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 transition rounded-sm">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-white/80 shadow-sm ring-1 ring-black/5 transition group-hover:bg-white">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                      </span>
                      <span className="text-[11px] font-semibold text-neutral-500 group-hover:text-neutral-700">Add photo</span>
                    </div>
                  )}
                  {filled && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/30 rounded-sm">
                      <span className="rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-neutral-800 shadow">{sel ? "Drag to move" : "Select"}</span>
                    </div>
                  )}
                </button>
                );
              })}

              {/* text field overlays — click to select & edit inline */}
              {(tpl.textFields || []).filter(f => f.box).map(f => {
                const b = f.box, st = mergedTextStyle(f, textStyles[f.id]);
                const isSel = selField === f.id;
                return (
                  <div key={f.id} className={cx("absolute transition", isSel ? "ring-1 ring-accent" : "hover:ring-1 hover:ring-accent/50 cursor-text")}
                    style={{ left: b.x * scale, top: b.y * scale, width: b.w * scale, height: b.h * scale, borderRadius: 3 }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => { setSelField(f.id); setActiveSlot(null); setTimeout(() => inlineRef.current && inlineRef.current.focus(), 0); }}>
                    {isSel && (
                      <input ref={inlineRef} value={texts[f.id] || ""} placeholder={f.default}
                        onChange={e => setTexts(prev => ({ ...prev, [f.id]: e.target.value }))}
                        style={{
                          width: "100%", height: "100%", background: "transparent", border: "none", outline: "none", padding: 0,
                          fontFamily: st.family, fontSize: st.size * scale, fontWeight: st.bold ? 700 : 400,
                          fontStyle: st.italic ? "italic" : "normal", color: st.color,
                          textAlign: b.align || "left", letterSpacing: st.letterSpacing || "normal",
                          lineHeight: (b.h * scale) + "px",
                        }} />
                    )}
                  </div>
                );
              })}

            </div>
          </div>

          {/* right panel */}
          <div className="flex w-full flex-col overflow-y-auto border-t border-neutral-100 sm:w-72 sm:flex-shrink-0 sm:border-l sm:border-t-0">
            {/* per-photo adjust controls — only when the selected slot has a photo */}
            {activeSlot && photos[activeSlot] && photos[activeSlot].url ? (
              <div className="p-4 border-b border-neutral-100">
                <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Adjust photo</div>
                <PhotoAdjustControls
                  photo={photos[activeSlot]}
                  library={library}
                  onChange={(patch) => setSlot(activeSlot, patch)}
                  onReplaceDevice={() => fileRef.current && fileRef.current.click()}
                  onPickLibrary={(l) => fillSlot(activeSlot, l.artwork, l.name, l.fileSize)}
                  onBrowseLibrary={() => setLibPicker(true)}
                  onRemove={() => setPhotos(prev => { const n = { ...prev }; delete n[activeSlot]; return n; })}
                />
              </div>
            ) : (
              <div className="p-6 text-center text-[12px] text-neutral-400">
                Tap a photo on the layout to adjust it, or tap an empty slot to add one. Tap any text to edit it.
              </div>
            )}

            {/* text fields are edited inline on the image — tap any text to style it */}
          </div>
        </div>

        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
      <LibraryPickerModal open={libPicker} library={library}
        onPick={(l) => { if (activeSlot) fillSlot(activeSlot, l.artwork, l.name, l.fileSize); setLibPicker(false); }}
        onClose={() => setLibPicker(false)} />
    </div>
  );
}

/* ---- Template grid (shown in Add Photos modal) ---- */
function TemplatesTab({ onSelect }) {
  const [selected, setSelected] = React.useState(null);
  const [activeCategory, setActiveCategory] = React.useState("All");
  const categories = ["All", ...new Set(TEMPLATE_DEFS.map(t => t.category))];
  const filtered = activeCategory === "All" ? TEMPLATE_DEFS : TEMPLATE_DEFS.filter(t => t.category === activeCategory);
  const { cx } = window;
  const selTpl = TEMPLATE_DEFS.find(t => t.id === selected);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1.5 flex-wrap">
        {categories.map(cat => (
          <button key={cat} type="button" onClick={() => setActiveCategory(cat)}
            className={cx("rounded-full px-3 py-1 text-[12px] font-medium transition border",
              activeCategory === cat ? "bg-ink text-white border-ink" : "border-neutral-200 text-neutral-600 hover:border-neutral-400 bg-white")}>
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-1 pb-1" style={{maxHeight: 340}}>
        {filtered.map(tpl => {
          const aspectClass = tpl.canvasW > tpl.canvasH ? "aspect-[14/10]" : tpl.canvasW === tpl.canvasH ? "aspect-square" : "aspect-[10/14]";
          return (
            <button key={tpl.id} type="button"
              onClick={() => setSelected(tpl.id === selected ? null : tpl.id)}
              className={cx("group flex flex-col rounded-xl overflow-hidden border-2 transition text-left",
                selected === tpl.id ? "border-ink shadow-md" : "border-neutral-200 hover:border-neutral-400")}>
              <div className={cx("w-full overflow-hidden bg-neutral-100", aspectClass)}>
                {tpl.thumbnail}
              </div>
              <div className="px-2 py-1.5 bg-white">
                <div className="text-[11px] font-semibold text-neutral-800 truncate">{tpl.name}</div>
                <div className="text-[10px] text-neutral-400">{tpl.slots.length} photo slot{tpl.slots.length > 1 ? "s" : ""}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="border-t border-neutral-100 pt-3 flex items-center justify-between gap-3">
        <span className="text-[12px] text-neutral-500">
          {selTpl ? `"${selTpl.name}" — ${selTpl.slots.length} photo slot${selTpl.slots.length > 1 ? "s" : ""}` : "Choose a template to get started"}
        </span>
        <button type="button" disabled={!selected}
          onClick={() => selected && onSelect(TEMPLATE_DEFS.find(t => t.id === selected))}
          className="rounded-xl bg-ink px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed">
          Use template →
        </button>
      </div>
    </div>
  );
}

/* ---- Full-screen collage editor (mirrors the template editor shell) ---- */
function CollageEditor({ item, library = [], onCommit, onClose }) {
  const { cx, CollageGrid, collageLayout } = window;
  const [cells, setCells] = React.useState(() => (item && item.cells ? item.cells.map(c => c ? { ...c } : null) : [null, null]));
  const [sel, setSel] = React.useState(0);
  const [libPicker, setLibPicker] = React.useState(false);
  const fileRef = React.useRef(null);
  const drag = React.useRef(null);

  const count = Math.max(2, cells.length || 2);
  const setCell = (i, patch) => setCells(prev => {
    const next = prev.slice();
    while (next.length <= i) next.push(null);
    next[i] = patch === null ? null : { ...(next[i] || (window.makePhotoCell ? window.makePhotoCell(null) : { cropX: 0, cropY: 0, zoom: 1 })), ...patch };
    return next;
  });
  const fillCell = (i, url, name, fileSize) => setCell(i, window.makePhotoCell ? window.makePhotoCell(url, name, fileSize) : { url, name, fileSize, cropX: 0, cropY: 0, zoom: 1, rotation: 0 });

  const onDragStart = (e, i) => {
    const c = cells[i]; if (!c || !c.url) return;
    e.preventDefault();
    drag.current = { i, sx: e.clientX, sy: e.clientY, ox: c.cropX || 0, oy: c.cropY || 0 };
    const move = (ev) => {
      if (!drag.current) return;
      const d = drag.current;
      setCell(d.i, { cropX: d.ox + (ev.clientX - d.sx), cropY: d.oy + (ev.clientY - d.sy) });
    };
    const up = () => { drag.current = null; window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
    window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
  };

  const handleFile = (e) => {
    const file = (e.target.files || [])[0]; e.target.value = "";
    if (!file) return;
    const r = new FileReader();
    r.onload = () => fillCell(sel, r.result, file.name, file.size);
    r.readAsDataURL(file);
  };

  // preview frame matches print aspect
  const ar = item.shape === "Square" ? 1
    : item.shape === "Panoramic" ? (item.orientation === "Portrait" ? 16 / 7 : 7 / 16)
    : (item.orientation === "Landscape" ? 5 / 7 : 7 / 5);
  let PW = 420, PH = PW * ar;
  if (PH > 560) { PH = 560; PW = PH / ar; }
  if (PW > 560) { PW = 560; PH = PW * ar; }

  const filledCount = cells.filter(c => c && c.url).length;
  const selCell = cells[sel] || null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="flex h-full w-full max-w-5xl flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:rounded-2xl" style={{ maxHeight: "100%" }}>
        {/* header */}
        <div className="flex items-center justify-between gap-2 border-b border-neutral-100 px-4 py-3 sm:px-6 sm:py-4 flex-shrink-0">
          <div className="flex min-w-0 items-center gap-2">
            <button onClick={onClose} className="shrink-0 text-neutral-400 hover:text-neutral-700 transition text-sm font-medium">←</button>
            <span className="text-[15px] font-semibold sm:text-base">Edit collage</span>
            <span className="hidden shrink-0 text-sm text-neutral-400 sm:inline">· {filledCount}/{count} added</span>
          </div>
          <button onClick={() => { onCommit(cells); onClose(); }}
            className="shrink-0 rounded-xl bg-ink px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-neutral-800">Done →</button>
        </div>

        {/* body */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden sm:flex-row">
          {/* preview */}
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-neutral-100 p-3 sm:p-6">
            <div className="relative overflow-hidden rounded-[6px] shadow-lg shadow-black/15 ring-1 ring-black/10" style={{ width: "auto", height: PH, maxWidth: "100%", maxHeight: "100%", aspectRatio: `${PW} / ${PH}`, flexShrink: 1 }}>
              <CollageGrid item={{ ...item, cells }} edit={{ index: sel, onSelect: (i) => { setSel(i); const c = cells[i]; if (!c || !c.url) setTimeout(() => fileRef.current && fileRef.current.click(), 0); }, onDragStart }} />
            </div>
          </div>

          {/* right panel */}
          <div className="flex max-h-[40vh] w-full flex-col overflow-y-auto border-t border-neutral-100 sm:max-h-none sm:w-72 sm:flex-shrink-0 sm:border-l sm:border-t-0">
            {/* per-photo adjust — only when the selected cell has a photo */}
            {selCell && selCell.url ? (
              <div className="p-4">
                <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Adjust photo</div>
                <PhotoAdjustControls
                  photo={selCell}
                  library={library}
                  onChange={(patch) => setCell(sel, patch)}
                  onReplaceDevice={() => fileRef.current && fileRef.current.click()}
                  onPickLibrary={(l) => fillCell(sel, l.artwork, l.name, l.fileSize)}
                  onBrowseLibrary={() => setLibPicker(true)}
                  onRemove={() => setCell(sel, null)}
                />
              </div>
            ) : (
              <div className="p-6 text-center text-[12px] text-neutral-400">
                Tap a photo on the collage to adjust it, or tap an empty cell to add one.
              </div>
            )}
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
      <LibraryPickerModal open={libPicker} library={library}
        onPick={(l) => { fillCell(sel, l.artwork, l.name, l.fileSize); setLibPicker(false); }}
        onClose={() => setLibPicker(false)} />
    </div>
  );
}

Object.assign(window, { TEMPLATE_DEFS, TemplatesTab, TemplateEditor, CollageEditor, PhotoAdjustControls });
