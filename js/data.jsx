/* ===========================================================================
   data.jsx — constants, pricing, sample data, helpers
   Everything here is published to window for the other babel files.
=========================================================================== */

const shapes = ["Rectangle", "Square", "Panoramic"];
const finishes = ["Glossy White", "Matte White", "Glossy Silver", "Matte Silver"];
const mounts = ["No Mount", "Fridge Magnet", "Mini Easel", '3/4" Hanger Float Mount', "Aluminum Edge"];
const mountsLarge = ["No Mount", "Easel", "Fridge Magnet", '3/4" Bamboo Float Mount', "Aluminum Float", "Aluminum Edge"];
function mountsForSize(size) { return size === "5×7" ? mounts : mountsLarge; }

const hangware = ["Pre-Installed System", "Hook Mount", "Hook + Wire", "Cleat Mount"];
const finishDetails = {
  "Glossy White": {
    description: "Our bright white glossy surface increases color saturation and highlights the contrast in every photo. It's our most popular finish. The shiny reflective surface brings out the best in portraits, wedding shots, and adds a \"pop\" of depth and color to any photo. It's a great choice if you want the colors in your photo to stay true to the original image file.",
  },
  "Matte White": {
    description: "Our matte white surface offers a flatter tone and slightly less color saturation than our glossy white surface. You can still bring out the best in portraits, wedding shots or any photo where you want a less glossy, glare-free look. It's a great choice if you want the colors in your photo to stay true to the original image file.",
  },
  "Glossy Silver": {
    description: "Our silver gloss produces uniquely luminous prints by highlighting the natural silver tint of the aluminum. Perfect for vibrant photos or white and black images, this glossy finish turns the white points silver, giving off a stylish metallic brilliance.",
  },
  "Matte Silver": {
    description: "Our raw silver matte aluminum surface adds a semi-transparent look to all colors. White becomes silver, while all other colors and details show through with a subtle shine. Although the silver matte shows vibrance when hit by light, you still get minimal glare and less depth.",
  },
};

const RES = (id, url) => (typeof window !== "undefined" && window.__resources && window.__resources[id]) || url;

const hangwareDetails = {
  "Pre-Installed System": { title: "Pre-Installed System", description: "Your print ships ready to hang straight out of the box — seamless, hassle-free setup for home, office, and commercial walls.", accent: "Ready to hang · default", price: 0, image: RES("hPreinstalled", "assets/hardware/preinstalled.webp"), default: true },
  "Hook Mount": { title: "Hook Mount", description: "An easy-to-install precision-leveling wall hook that makes hanging your metal print simple and perfectly aligned.", accent: "Best for quick, level hanging", price: 0, image: RES("hHook", "assets/hardware/hook.webp"), default: false },
  "Hook + Wire": { title: "Hook + Wire", description: "Hang your print like a framed photo. The wire system adds extra stability — a great choice for larger prints.", accent: "Best for larger prints", price: 2.95, image: RES("hHookwire", "assets/hardware/hookwire.webp"), default: false },
  "Cleat Mount": { title: "Cleat Mount", description: "A professional-grade cleat system for secure, level hanging. Ideal for business signage and large-format artwork.", accent: "Best for pro installs", price: 4.95, image: RES("hCleat", "assets/hardware/cleat.webp"), default: false },
};

const sizeGroupsByShape = {
  Rectangle: {
    Small: ["5×7", "8×10", "8×12", "11×14", "11×17", "10×20"],
    Medium: ["16×20", "16×24", "18×24", "20×24", "20×30", "20×40"],
    Large: ["24×30", "24×36", "30×40", "30×45", "30×60", "40×60"],
  },
  Square: {
    Small: ["5×5", "8×8", "12×12"],
    Medium: ["16×16", "20×20", "24×24"],
    Large: ["30×30", "40×40"],
  },
  Panoramic: {
    Small: ["8×24"],
    Medium: ["12×36"],
    Large: ["20×60"],
  },
};

const borderThicknessOptions = ['1/4"', '3/8"', '1/2"', '3/4"', '1"'];
const borderThicknessMap = { '1/4"': 10, '3/8"': 16, '1/2"': 22, '3/4"': 30, '1"': 40 };
const borderColors = ["#000000", "#F5F5F5", "#9E9E9E", "#DDD3C1", "#F4E300", "#10C26E", "#81BFAE", "#8D8CC3", "#B2BDD8", "#EDB8BB", "#FB6265"];

const mountDetails = {
  "No Mount": { title: "No Mount", description: "Just the metal print with no mount or hanging option. Ships with a protective film you peel before display.", accent: "Clean, minimal profile", price: 0, image: RES("mNomount", "assets/mounts/nomount.webp") },
  "Fridge Magnet": { title: "Magnet", description: "Personalize your refrigerator or any magnetic surface with your favorite metal photos.", accent: "Best for small, casual display", price: 1.95, image: RES("mMagnet", "assets/mounts/magnet.webp") },
  "Mini Easel": { title: "Easel", description: "A brushed-steel kickstand to display your print on a nightstand, desk, or shelf.", accent: "Best for tabletop display", price: 3.95, image: RES("mEasel", "assets/mounts/easel.webp") },
  '3/4" Hanger Float Mount': { title: "Hanger Float Mount", description: "A recessed wood block that floats the print 3/4\" off the wall for a clean, lifted look.", accent: "Best for easy wall hanging", price: 5.95, image: RES("mFloat", "assets/mounts/float.webp") },
  "Aluminum Edge": { title: "Aluminum Edge", description: "A premium aluminum frame around the edge of your print. Available in 0.75\" and 1.25\" thickness, in Black or Silver.", accent: "Premium framed look", price: 25.95, image: RES("mFloat", "assets/mounts/float.webp") },
  "Easel": { title: "Easel", description: "A brushed-steel kickstand to display your print on a nightstand, desk, or shelf.", accent: "Best for tabletop display", price: 0, image: RES("mEasel", "assets/mounts/easel.webp") },
  '3/4" Bamboo Float Mount': { title: "Bamboo Float Mount", description: "A sustainably sourced bamboo block that floats the print 3/4\" off the wall.", accent: "Best for eco-friendly display", price: 7.95, image: RES("mFloat", "assets/mounts/float.webp") },
  "Aluminum Float": { title: "Aluminum Float", description: "An aluminum mount that floats your print off the wall with a clean metallic edge. Available in 0.75\" and 1.25\" thickness.", accent: "Premium floating look", price: 10.95, image: RES("mFloat", "assets/mounts/float.webp") },
};

const finishUpcharge = {
  "Glossy White": 0,
  "Matte White": 3,
  "Glossy Silver": 8,
  "Matte Silver": 8,
};

/* finish → preview background tone (visible through metal where image is light) */
function getFinishBg(finish) {
  if (finish === "Matte White") return "#efede8";
  if (finish === "Matte Silver") return "#e6e6e6";
  if (finish === "Glossy Silver") return "#dfe2e5";
  return "#f3f3f3";
}
/* finish → CSS for the metallic sheen overlay */
function getFinishSheen(finish) {
  const silver = finish.includes("Silver");
  const matte = finish.includes("Matte");
  if (silver) {
    return {
      backgroundImage: "linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.7) 46%, rgba(255,255,255,0) 60%)",
      opacity: matte ? 0.22 : 0.5,
    };
  }
  return {
    backgroundImage: "linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.55) 48%, rgba(255,255,255,0) 58%)",
    opacity: matte ? 0.1 : 0.28,
  };
}

const FIRST_TIME_DISCOUNT = 0.1;
const BULK_DISCOUNT = 0.08;
const BULK_THRESHOLD = 10;

/* ---- pricing ---------------------------------------------------------- */
function areaOf(size) {
  const m = String(size).split("×").map((n) => parseFloat(n));
  if (m.length !== 2 || m.some(isNaN)) return 35;
  return m[0] * m[1];
}
/* round up to nearest .95 for a retail feel */
function retailRound(n) {
  return Math.max(0, Math.floor(n) + 0.95);
}
function unitPrice(item) {
  const base = 11 + areaOf(item.size) * 0.062;
  const finish = finishUpcharge[item.finish] || 0;
  const mount = (mountDetails[item.mount] && mountDetails[item.mount].price) || 0;
  const hang = (hangwareDetails[item.hangware] && hangwareDetails[item.hangware].price) || 0;
  const border = item.border ? 2.5 : 0;
  return retailRound(base + finish) + mount + hang + border;
}
function lineTotal(item) {
  return unitPrice(item) * item.quantity;
}
function aspectClass(shape) {
  if (shape === "Square") return "1 / 1";
  if (shape === "Panoramic") return "16 / 7";
  return "5 / 7";
}

function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}
function money(n) {
  return `$${Number(n).toFixed(2)}`;
}
function uid(prefix = "img") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

/* ---- sample / preloaded library --------------------------------------- */
const SAMPLE_DEFS = [
  { id: "s1", name: "Powder Day", url: RES("s1", "https://images.unsplash.com/photo-1522056615691-da7b8106c665?fit=crop&q=80&w=900&h=1100"), shape: "Rectangle", sizeRange: "Medium", size: "16×20", finish: "Glossy White", mount: "Mini Easel" },
  { id: "s2", name: "Sea Cliff", url: RES("s2", "https://images.unsplash.com/photo-1522163182402-834f871fd851?fit=crop&q=80&w=900&h=1100"), shape: "Rectangle", sizeRange: "Small", size: "11×14", finish: "Glossy Silver", mount: '3/4" Hanger Float Mount' },
  { id: "s3", name: "Deep Blue", url: RES("s3", "https://images.unsplash.com/photo-1544551763-46a013bb70d5?fit=crop&q=80&w=1100&h=1100"), shape: "Square", sizeRange: "Medium", size: "16×16", finish: "Matte White", mount: "Mini Easel", border: true, borderThickness: '3/8"', borderColor: "#F5F5F5" },
  { id: "s4", name: "Send It", url: RES("s4", "https://images.unsplash.com/photo-1564769662533-4f00a87b4056?fit=crop&q=80&w=1100&h=1100"), shape: "Square", sizeRange: "Small", size: "12×12", finish: "Glossy White", mount: "Fridge Magnet" },
  { id: "s5", name: "Barrel", url: RES("s5", "https://images.unsplash.com/photo-1530870110042-98b2cb110834?fit=crop&q=80&w=1500&h=750"), shape: "Panoramic", sizeRange: "Medium", size: "12×36", finish: "Matte Silver", mount: '3/4" Hanger Float Mount' },
  { id: "s6", name: "Air Time", url: RES("s6", "https://images.unsplash.com/photo-1551524559-8af4e6624178?fit=crop&q=80&w=900&h=1100"), shape: "Rectangle", sizeRange: "Small", size: "8×10", finish: "Glossy White", mount: "No Mount" },
];

function makeItem(def, index) {
  const fresh = !!def.fresh;
  return {
    id: def.id || uid(),
    name: def.name || `Upload ${index + 1}`,
    artwork: def.url || def.artwork,
    cropX: def.cropX || 0,
    cropY: def.cropY || 0,
    zoom: def.zoom || 1,
    fileSize: def.fileSize || null,
    cropDone: def.cropDone || false,
    templateId: def.templateId || null,
    templatePhotos: def.templatePhotos || null,
    templateTexts: def.templateTexts || null,
    aiStyle: def.aiStyle || null,
    mode: def.mode || "single",
    cells: def.cells || null,
    selected: index === 0,
    shape: fresh ? null : (def.shape || "Rectangle"),
    orientation: fresh ? "Portrait" : (def.orientation || (def.shape === "Panoramic" ? "Landscape" : "Portrait")),
    sizeRange: fresh ? null : (def.sizeRange || "Small"),
    size: fresh ? null : (def.size || "5×7"),
    finish: fresh ? null : (def.finish || "Glossy White"),
    mount: fresh ? null : (def.mount || '3/4" Hanger Float Mount'),
    edgeThickness: fresh ? null : (def.edgeThickness || null),
    edgeColor: fresh ? null : (def.edgeColor || null),
    hangware: fresh ? null : (def.hangware || "Pre-Installed System"),
    border: def.border || false,
    borderThickness: def.borderThickness || '1/4"',
    borderColor: def.borderColor || "#000000",
    effectsDone: fresh ? false : true,
    fresh,
    userEdited: fresh ? false : !!(def.size && def.finish),
    quantity: def.quantity || 1,
  };
}

const SAMPLE_ITEMS = [];

/* ---- collage layouts: photo count → set of selectable CSS-grid presets -----
   Each variant is { count, cols, rows, areas, letters }. The user picks one and
   can rotate it 90° steps. Supports 2–16 photos. */
const COLLAGE_LETTERS = "abcdefghijklmnop"; // up to 16
function matrixToLayout(m, n) {
  const C = m[0].length;
  const areas = m.map(row => '"' + row.map(idx => COLLAGE_LETTERS[idx]).join(" ") + '"').join(" ");
  return {
    count: n,
    cols: Array(C).fill("1fr").join(" "),
    rows: Array(m.length).fill("1fr").join(" "),
    areas,
    letters: Array.from({ length: n }, (_, i) => COLLAGE_LETTERS[i]),
  };
}
/* even grid with `c` columns; trailing empties merge into the last cell (stays rectangular) */
function gridMatrix(n, c) {
  const r = Math.ceil(n / c);
  const m = [];
  for (let i = 0; i < r; i++) {
    const row = [];
    for (let j = 0; j < c; j++) {
      const p = i * c + j;
      row.push(p < n ? p : n - 1);
    }
    m.push(row);
  }
  return m;
}
function collageVariants(count) {
  const n = Math.max(2, Math.min(16, count || 2));
  const out = []; const seen = new Set();
  const push = (m) => { const L = matrixToLayout(m, n); if (!seen.has(L.areas)) { seen.add(L.areas); out.push(L); } };
  // curated "feature" layouts for small counts
  if (n === 2) { push([[0], [1]]); push([[0, 1]]); }
  else if (n === 3) { push([[0, 0], [1, 2]]); push([[0], [1], [2]]); push([[0, 1, 2]]); push([[0, 1], [0, 2]]); }
  else if (n === 4) { push([[0, 1], [2, 3]]); push([[0, 0, 1], [0, 0, 2], [3, 3, 3]]); push([[0, 1, 2, 3]]); push([[0], [1], [2], [3]]); }
  else if (n === 5) { push([[0, 0, 1], [0, 0, 2], [3, 4, 4]]); push([[0, 1], [2, 3], [4, 4]]); }
  else if (n === 6) { push([[0, 1, 2], [3, 4, 5]]); push([[0, 0, 1], [0, 0, 2], [3, 4, 5]]); push([[0, 1], [2, 3], [4, 5]]); }
  // generated even grids for every count
  const root = Math.round(Math.sqrt(n));
  const cset = new Set([root, Math.ceil(Math.sqrt(n)), Math.floor(Math.sqrt(n)), Math.ceil(n / root)]);
  if (n <= 6) { cset.add(n); cset.add(2); }
  [...cset].filter(c => c >= 1 && c <= n).sort((a, b) => a - b).forEach(c => push(gridMatrix(n, c)));
  return out;
}
function collageLayout(shape, orientation, count, rotation, variantIndex) {
  const variants = collageVariants(count);
  const idx = Math.max(0, Math.min(variants.length - 1, variantIndex || 0));
  let L = variants[idx];
  const rot = ((((rotation || 0) % 360) + 360) % 360);
  if (rot) L = rotateCollageLayout(L, rot);
  return L;
}

/* rotate a grid layout by 90° steps (rotates the arrangement, not the print) */
function rotateCollageLayout(L, rot) {
  let m = L.areas.split('"').map(s => s.trim()).filter(Boolean).map(r => r.split(/\s+/));
  let c = L.cols.split(/\s+/);
  let r = L.rows.split(/\s+/);
  const T = (mat) => mat[0].map((_, i) => mat.map(row => row[i]));
  if (rot === 90) {
    m = m[0].map((_, i) => m.map(row => row[i])).map(col => col.slice().reverse());
    const nc = r.slice().reverse(), nr = c; c = nc; r = nr;
  } else if (rot === 180) {
    m = m.slice().reverse().map(row => row.slice().reverse());
    c = c.slice().reverse(); r = r.slice().reverse();
  } else if (rot === 270) {
    m = T(m).reverse();
    const nc = r, nr = c.slice().reverse(); c = nc; r = nr;
  }
  const areas = m.map(row => '"' + row.join(" ") + '"').join(" ");
  return { ...L, cols: c.join(" "), rows: r.join(" "), areas };
}

function pricing(items, shippingCost = 0) {
  const subtotal = items.reduce((s, it) => s + lineTotal(it), 0);
  const itemCount = items.reduce((s, it) => s + (it.quantity || 1), 0);
  const discount = subtotal * FIRST_TIME_DISCOUNT;
  const bulkQualified = itemCount >= BULK_THRESHOLD;
  const bulkDiscount = bulkQualified ? subtotal * BULK_DISCOUNT : 0;
  const total = Math.max(0, subtotal - discount - bulkDiscount + shippingCost);
  return { subtotal, discount, bulkDiscount, shipping: shippingCost, total, itemCount, bulkQualified, remainingToBulk: Math.max(0, BULK_THRESHOLD - itemCount) };
}

function summarizeItem(it) {
  if (!it) return [];
  const lines = [];
  if (it.size) lines.push(`Size: ${it.size.replace("\u00d7", " \u00d7 ")}″ ${it.shape || ""}`);
  if (it.finish) lines.push(`Finish: ${it.finish}`);
  if (it.effectsDone && it.effects && it.effects.length) lines.push(`Effects: ${it.effects.join(", ")}`);
  if (it.mount) lines.push(`Mount: ${it.mount}`);
  if (it.hangware) lines.push(`Hardware: ${it.hangware}`);
  if (it.border && it.borderThickness) lines.push(`Border: ${it.borderThickness}`);
  if (it.quantity && it.quantity > 1) lines.push(`Qty: ${it.quantity}`);
  return lines;
}

/* ---- shared per-photo effects (used by collage cells + template slots) ---- */
const AI_FILTER = {
  "cartoon-classic": "saturate(1.8) contrast(1.4) brightness(1.05)",
  "cartoon-funny": "saturate(2.4) contrast(1.6) hue-rotate(15deg) brightness(1.1)",
};
/* border thickness → px for the small in-cell / in-slot preview & composite */
const PHOTO_BORDER_PX = { '1/4"': 6, '1/2"': 12, '3/4"': 18 };
function photoFilter(p) { return p && p.aiStyle && AI_FILTER[p.aiStyle] ? AI_FILTER[p.aiStyle] : "none"; }
function makePhotoCell(url, name, fileSize) {
  return { url, name: name || null, fileSize: fileSize || null, cropX: 0, cropY: 0, zoom: 1, rotation: 0, aiStyle: null, border: false, borderThickness: '1/4"', borderColor: "#000000" };
}

Object.assign(window, {
  shapes, finishes, finishDetails, mounts, mountsLarge, mountsForSize, hangware, hangwareDetails, sizeGroupsByShape,
  borderThicknessOptions, borderThicknessMap, borderColors,
  mountDetails, finishUpcharge,
  getFinishBg, getFinishSheen,
  FIRST_TIME_DISCOUNT, BULK_DISCOUNT, BULK_THRESHOLD,
  areaOf, unitPrice, lineTotal, aspectClass, pricing, collageLayout, collageVariants,
  cx, money, uid, makeItem, SAMPLE_ITEMS, SAMPLE_DEFS,
  AI_FILTER, PHOTO_BORDER_PX, photoFilter, makePhotoCell,
});
