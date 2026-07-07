/* ===========================================================================
   templates.jsx — Template browser for the Add Photos modal
=========================================================================== */

const TEMPLATES = [
  {
    id: "tpl-editorial-dark",
    name: "Editorial",
    category: "Modern",
    aspect: "portrait",
    textFields: [
      { id: "quote", label: "Quote", placeholder: '"slow down..."', default: '"slow down..."' },
      { id: "tag", label: "Handle", placeholder: "@yourtag", default: "@aluminyze" },
      { id: "meta", label: "Date", placeholder: "June 2024", default: "June 2024" },
    ],
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#111"/>
        <text x="6" y="11" fill="#555" fontSize="4" fontFamily="monospace">June 2024</text>
        <text x="74" y="11" fill="#555" fontSize="4" fontFamily="monospace">STUDIO</text>
        <text x="6" y="26" fill="#ddd" fontSize="8" fontFamily="serif" fontStyle="italic">"slow down"</text>
        <rect x="6" y="30" width="88" height="68" fill="#222"/>
        <line x1="6" y1="30" x2="94" y2="98" stroke="#444" strokeWidth="0.5"/>
        <line x1="94" y1="30" x2="6" y2="98" stroke="#444" strokeWidth="0.5"/>
        <text x="50" y="67" textAnchor="middle" fill="#444" fontSize="5.5" fontFamily="sans-serif">YOUR PHOTO</text>
        <rect x="6" y="102" width="88" height="12" fill="#1a1a1a"/>
        <text x="50" y="110" textAnchor="middle" fill="#444" fontSize="3.5" fontFamily="monospace">LOREM IPSUM DOLOR SIT AMET CONSECTETUR</text>
        <text x="6" y="132" fill="#444" fontSize="4" fontFamily="monospace">20</text>
        <text x="50" y="132" textAnchor="middle" fill="#666" fontSize="4" fontFamily="monospace">@aluminyze</text>
        <text x="94" y="132" textAnchor="end" fill="#444" fontSize="4" fontFamily="monospace">26</text>
      </svg>
    ),
  },
  {
    id: "tpl-cream-editorial",
    name: "Testimonial",
    category: "Classic",
    aspect: "portrait",
    textFields: [
      { id: "headline", label: "Headline", placeholder: "Testimonial", default: "Testimonial" },
      { id: "body", label: "Body text", placeholder: "A short story about this moment.", default: "A short story about this moment." },
      { id: "name", label: "Name", placeholder: "— Jane Doe", default: "— Jane Doe" },
    ],
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#e8dcc8"/>
        <rect x="0" y="0" width="100" height="140" fill="#e8dcc8"/>
        <text x="6" y="22" fill="#111" fontSize="14" fontFamily="serif" fontStyle="italic">Testimonial</text>
        <rect x="8" y="28" width="56" height="60" fill="#ccc" transform="rotate(-3 36 58)"/>
        <line x1="8" y1="28" x2="64" y2="88" stroke="#bbb" strokeWidth="0.5" transform="rotate(-3 36 58)"/>
        <line x1="64" y1="28" x2="8" y2="88" stroke="#bbb" strokeWidth="0.5" transform="rotate(-3 36 58)"/>
        <rect x="50" y="40" width="42" height="40" fill="#d4c8b0"/>
        <line x1="50" y1="40" x2="92" y2="80" stroke="#bbb" strokeWidth="0.5"/>
        <line x1="92" y1="40" x2="50" y2="80" stroke="#bbb" strokeWidth="0.5"/>
        <rect x="6" y="96" width="88" height="22" fill="#1a1a1a" rx="1"/>
        <text x="10" y="103" fill="#e8dcc8" fontSize="3.5" fontFamily="sans-serif">A short story about this moment.</text>
        <text x="10" y="110" fill="#e8dcc8" fontSize="3.5" fontFamily="sans-serif">Your photo tells a thousand words.</text>
        <text x="10" y="117" fill="#888" fontSize="3.5" fontFamily="sans-serif">— Jane Doe</text>
        <text x="50" y="135" textAnchor="middle" fill="#888" fontSize="3.5" fontFamily="sans-serif" letterSpacing="2">ALUMINYZE STUDIO</text>
      </svg>
    ),
  },
  {
    id: "tpl-adventure",
    name: "Adventure",
    category: "Outdoor",
    aspect: "landscape",
    textFields: [
      { id: "location", label: "Location", placeholder: "YOSEMITE, CA", default: "YOSEMITE, CA" },
      { id: "year", label: "Year", placeholder: "2024", default: "2024" },
    ],
    thumbnail: (
      <svg viewBox="0 0 140 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="140" height="100" fill="#0d1117"/>
        <rect x="6" y="6" width="128" height="88" fill="#111820"/>
        <line x1="6" y1="6" x2="134" y2="94" stroke="#8cacd8" strokeWidth="0.3" opacity="0.3"/>
        <line x1="134" y1="6" x2="6" y2="94" stroke="#8cacd8" strokeWidth="0.3" opacity="0.3"/>
        <text x="70" y="48" textAnchor="middle" fill="#8cacd8" fontSize="5" fontFamily="sans-serif" opacity="0.4">YOUR PHOTO</text>
        <line x1="6" y1="6" x2="22" y2="6" stroke="white" strokeWidth="1.5"/>
        <line x1="6" y1="6" x2="6" y2="22" stroke="white" strokeWidth="1.5"/>
        <line x1="134" y1="6" x2="118" y2="6" stroke="white" strokeWidth="1.5"/>
        <line x1="134" y1="6" x2="134" y2="22" stroke="white" strokeWidth="1.5"/>
        <line x1="6" y1="94" x2="22" y2="94" stroke="white" strokeWidth="1.5"/>
        <line x1="6" y1="94" x2="6" y2="78" stroke="white" strokeWidth="1.5"/>
        <line x1="134" y1="94" x2="118" y2="94" stroke="white" strokeWidth="1.5"/>
        <line x1="134" y1="94" x2="134" y2="78" stroke="white" strokeWidth="1.5"/>
        <text x="70" y="88" textAnchor="middle" fill="white" fontSize="6" fontFamily="sans-serif" letterSpacing="4" opacity="0.9">YOSEMITE, CA</text>
        <text x="70" y="17" textAnchor="middle" fill="white" fontSize="5" fontFamily="sans-serif" letterSpacing="2" opacity="0.6">2024</text>
      </svg>
    ),
  },
  {
    id: "tpl-magazine",
    name: "Magazine",
    category: "Modern",
    aspect: "portrait",
    textFields: [
      { id: "headline", label: "Headline", placeholder: "THE MOMENT", default: "THE MOMENT" },
      { id: "subtext", label: "Subtext", placeholder: "A story in one frame.", default: "A story in one frame." },
    ],
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#f0ece4"/>
        <rect x="6" y="6" width="88" height="55" fill="#d4cfc8"/>
        <line x1="6" y1="6" x2="94" y2="61" stroke="#bbb" strokeWidth="0.5"/>
        <line x1="94" y1="6" x2="6" y2="61" stroke="#bbb" strokeWidth="0.5"/>
        <text x="50" y="37" textAnchor="middle" fill="#aaa" fontSize="5" fontFamily="sans-serif">YOUR PHOTO</text>
        <line x1="6" y1="67" x2="94" y2="67" stroke="#111" strokeWidth="0.5"/>
        <text x="6" y="82" fill="#111" fontSize="13" fontFamily="serif" fontWeight="bold">THE</text>
        <text x="6" y="95" fill="#111" fontSize="13" fontFamily="serif" fontWeight="bold">MOMENT</text>
        <line x1="6" y1="100" x2="94" y2="100" stroke="#111" strokeWidth="0.5"/>
        <text x="6" y="110" fill="#777" fontSize="4.5" fontFamily="sans-serif">A story in one frame.</text>
        <text x="6" y="133" fill="#999" fontSize="4" fontFamily="sans-serif">Vol. 01</text>
        <text x="94" y="133" textAnchor="end" fill="#999" fontSize="4" fontFamily="sans-serif">aluminyze</text>
      </svg>
    ),
  },
  {
    id: "tpl-polaroid",
    name: "Polaroid",
    category: "Retro",
    aspect: "portrait",
    textFields: [
      { id: "note", label: "Handwritten note", placeholder: "summer vibes ✦", default: "summer vibes ✦" },
    ],
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#ddd8cf"/>
        <rect x="14" y="10" width="72" height="120" rx="2" fill="white"/>
        <rect x="20" y="16" width="60" height="80" fill="#c8c3bc"/>
        <line x1="20" y1="16" x2="80" y2="96" stroke="#bbb" strokeWidth="0.5"/>
        <line x1="80" y1="16" x2="20" y2="96" stroke="#bbb" strokeWidth="0.5"/>
        <text x="50" y="59" textAnchor="middle" fill="#aaa" fontSize="5" fontFamily="sans-serif">YOUR PHOTO</text>
        <text x="50" y="118" textAnchor="middle" fill="#888" fontSize="8" fontFamily="cursive">summer vibes ✦</text>
      </svg>
    ),
  },
  {
    id: "tpl-nordic",
    name: "Nordic",
    category: "Minimal",
    aspect: "square",
    textFields: [
      { id: "word", label: "Single word", placeholder: "STILL", default: "STILL" },
    ],
    thumbnail: (
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <rect width="120" height="120" fill="#2a3140"/>
        <rect x="10" y="10" width="100" height="100" fill="#1e2535"/>
        <line x1="10" y1="10" x2="110" y2="110" stroke="#8cacd8" strokeWidth="0.4" opacity="0.25"/>
        <line x1="110" y1="10" x2="10" y2="110" stroke="#8cacd8" strokeWidth="0.4" opacity="0.25"/>
        <text x="60" y="56" textAnchor="middle" fill="#8cacd8" fontSize="4" fontFamily="sans-serif" opacity="0.4">YOUR PHOTO</text>
        <text x="60" y="72" textAnchor="middle" fill="#8cacd8" fontSize="20" fontFamily="sans-serif" letterSpacing="8" opacity="0.9">STILL</text>
        <rect x="10" y="10" width="100" height="100" fill="none" stroke="#8cacd8" strokeWidth="0.8" strokeDasharray="4 3" opacity="0.35"/>
      </svg>
    ),
  },
  {
    id: "tpl-wedding",
    name: "Wedding",
    category: "Celebration",
    aspect: "portrait",
    textFields: [
      { id: "names", label: "Names", placeholder: "Sarah & James", default: "Sarah & James" },
      { id: "date", label: "Date", placeholder: "June 14, 2024", default: "June 14, 2024" },
    ],
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#faf7f2"/>
        <text x="50" y="13" textAnchor="middle" fill="#8a6a40" fontSize="5.5" fontFamily="serif" letterSpacing="2">SARAH &amp; JAMES</text>
        <line x1="12" y1="16" x2="88" y2="16" stroke="#c4a882" strokeWidth="0.5"/>
        <rect x="10" y="20" width="80" height="84" fill="#ede5d8"/>
        <line x1="10" y1="20" x2="90" y2="104" stroke="#c4a882" strokeWidth="0.4"/>
        <line x1="90" y1="20" x2="10" y2="104" stroke="#c4a882" strokeWidth="0.4"/>
        <text x="50" y="65" textAnchor="middle" fill="#c4a882" fontSize="5" fontFamily="sans-serif">YOUR PHOTO</text>
        <rect x="10" y="20" width="80" height="84" fill="none" stroke="#c4a882" strokeWidth="0.8"/>
        <line x1="12" y1="108" x2="88" y2="108" stroke="#c4a882" strokeWidth="0.5"/>
        <text x="50" y="118" textAnchor="middle" fill="#8a6a40" fontSize="5" fontFamily="serif" letterSpacing="1">June 14, 2024</text>
        <circle cx="50" cy="130" r="3" fill="#c4a882" opacity="0.5"/>
        <circle cx="41" cy="130" r="1.5" fill="#c4a882" opacity="0.3"/>
        <circle cx="59" cy="130" r="1.5" fill="#c4a882" opacity="0.3"/>
      </svg>
    ),
  },
  {
    id: "tpl-sport",
    name: "Sport",
    category: "Action",
    aspect: "portrait",
    textFields: [
      { id: "name", label: "Name", placeholder: "ALEX RODRIGUEZ", default: "ALEX RODRIGUEZ" },
      { id: "number", label: "Number", placeholder: "7", default: "7" },
    ],
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#0a0a0a"/>
        <polygon points="0,0 50,0 0,70" fill="#121670" opacity="0.9"/>
        <polygon points="100,70 100,140 50,140" fill="#121670" opacity="0.9"/>
        <rect x="8" y="22" width="84" height="92" fill="#1a1a1a"/>
        <line x1="8" y1="22" x2="92" y2="114" stroke="#333" strokeWidth="0.5"/>
        <line x1="92" y1="22" x2="8" y2="114" stroke="#333" strokeWidth="0.5"/>
        <text x="50" y="71" textAnchor="middle" fill="#333" fontSize="5" fontFamily="sans-serif">YOUR PHOTO</text>
        <text x="6" y="136" fill="white" fontSize="6" fontFamily="sans-serif" fontWeight="bold" letterSpacing="0.5">ALEX RODRIGUEZ</text>
        <text x="94" y="14" textAnchor="end" fill="white" fontSize="18" fontFamily="sans-serif" fontWeight="900" opacity="0.8">7</text>
      </svg>
    ),
  },
  {
    id: "tpl-vintage",
    name: "Vintage",
    category: "Retro",
    aspect: "landscape",
    textFields: [
      { id: "title", label: "Title", placeholder: "SOMEWHERE IN TIME", default: "SOMEWHERE IN TIME" },
      { id: "year", label: "Year", placeholder: "2024", default: "2024" },
    ],
    thumbnail: (
      <svg viewBox="0 0 140 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="140" height="100" fill="#1e1409"/>
        <rect x="6" y="6" width="128" height="88" fill="#2a1e0e"/>
        <rect x="10" y="10" width="120" height="80" fill="#111"/>
        <line x1="10" y1="10" x2="130" y2="90" stroke="#d4a853" strokeWidth="0.4"/>
        <line x1="130" y1="10" x2="10" y2="90" stroke="#d4a853" strokeWidth="0.4"/>
        <text x="70" y="53" textAnchor="middle" fill="#d4a853" fontSize="5" fontFamily="sans-serif" opacity="0.4">YOUR PHOTO</text>
        <rect x="6" y="6" width="128" height="88" fill="none" stroke="#d4a853" strokeWidth="1.2"/>
        <rect x="10" y="10" width="120" height="80" fill="none" stroke="#d4a853" strokeWidth="0.4"/>
        <text x="70" y="83" textAnchor="middle" fill="#d4a853" fontSize="7" fontFamily="serif" letterSpacing="3">SOMEWHERE IN TIME</text>
        <text x="70" y="92" textAnchor="middle" fill="#d4a853" fontSize="4" fontFamily="serif" letterSpacing="2" opacity="0.6">2024</text>
      </svg>
    ),
  },
  {
    id: "tpl-minimal-white",
    name: "Clean",
    category: "Minimal",
    aspect: "square",
    textFields: [
      { id: "caption", label: "Caption", placeholder: "A moment worth keeping.", default: "A moment worth keeping." },
    ],
    thumbnail: (
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <rect width="120" height="120" fill="#fafafa"/>
        <rect x="10" y="10" width="100" height="80" fill="#e8e8e8"/>
        <line x1="10" y1="10" x2="110" y2="90" stroke="#ccc" strokeWidth="0.5"/>
        <line x1="110" y1="10" x2="10" y2="90" stroke="#ccc" strokeWidth="0.5"/>
        <text x="60" y="53" textAnchor="middle" fill="#bbb" fontSize="5" fontFamily="sans-serif">YOUR PHOTO</text>
        <line x1="10" y1="96" x2="110" y2="96" stroke="#ddd" strokeWidth="0.5"/>
        <text x="60" y="110" textAnchor="middle" fill="#999" fontSize="5" fontFamily="sans-serif" letterSpacing="0.5">A moment worth keeping.</text>
      </svg>
    ),
  },
  {
    id: "tpl-bold-text",
    name: "Bold Quote",
    category: "Modern",
    aspect: "portrait",
    textFields: [
      { id: "line1", label: "Line 1", placeholder: "MAKE IT", default: "MAKE IT" },
      { id: "line2", label: "Line 2", placeholder: "COUNT", default: "COUNT" },
    ],
    thumbnail: (
      <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="140" fill="#f5f0e8"/>
        <rect x="0" y="55" width="100" height="85" fill="#111"/>
        <rect x="8" y="8" width="64" height="80" fill="#ccc"/>
        <line x1="8" y1="8" x2="72" y2="88" stroke="#bbb" strokeWidth="0.5"/>
        <line x1="72" y1="8" x2="8" y2="88" stroke="#bbb" strokeWidth="0.5"/>
        <text x="50" y="105" textAnchor="middle" fill="#f5f0e8" fontSize="18" fontFamily="sans-serif" fontWeight="900">MAKE IT</text>
        <text x="50" y="126" textAnchor="middle" fill="#f5f0e8" fontSize="18" fontFamily="sans-serif" fontWeight="900">COUNT</text>
      </svg>
    ),
  },
  {
    id: "tpl-family",
    name: "Family",
    category: "Lifestyle",
    aspect: "landscape",
    textFields: [
      { id: "family_name", label: "Family name", placeholder: "The Johnsons", default: "The Johnsons" },
      { id: "year", label: "Year", placeholder: "2024", default: "2024" },
    ],
    thumbnail: (
      <svg viewBox="0 0 140 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="140" height="100" fill="#fdf6ee"/>
        <text x="70" y="12" textAnchor="middle" fill="#8a6a40" fontSize="7" fontFamily="serif" fontStyle="italic">The Johnsons</text>
        <line x1="10" y1="15" x2="130" y2="15" stroke="#c4a882" strokeWidth="0.5"/>
        <rect x="10" y="19" width="120" height="62" fill="#e8dcc8"/>
        <line x1="10" y1="19" x2="130" y2="81" stroke="#c4a882" strokeWidth="0.4"/>
        <line x1="130" y1="19" x2="10" y2="81" stroke="#c4a882" strokeWidth="0.4"/>
        <text x="70" y="53" textAnchor="middle" fill="#c4a882" fontSize="5" fontFamily="sans-serif">YOUR PHOTO</text>
        <rect x="10" y="19" width="120" height="62" fill="none" stroke="#c4a882" strokeWidth="0.8"/>
        <line x1="10" y1="85" x2="130" y2="85" stroke="#c4a882" strokeWidth="0.5"/>
        <text x="70" y="95" textAnchor="middle" fill="#8a6a40" fontSize="5" fontFamily="serif" letterSpacing="2">est. 2024</text>
      </svg>
    ),
  },
];

/* ---- Template grid component ---- */
function TemplatesTab({ onSelect }) {
  const [selected, setSelected] = React.useState(null);
  const [activeCategory, setActiveCategory] = React.useState("All");
  const categories = ["All", ...new Set(TEMPLATES.map(t => t.category))];
  const filtered = activeCategory === "All" ? TEMPLATES : TEMPLATES.filter(t => t.category === activeCategory);
  const { cx } = window;

  return (
    <div className="flex flex-col gap-4">
      {/* category filter */}
      <div className="flex gap-1.5 flex-wrap">
        {categories.map(cat => (
          <button key={cat} type="button" onClick={() => setActiveCategory(cat)}
            className={cx("rounded-full px-3 py-1 text-[12px] font-medium transition border",
              activeCategory === cat ? "bg-ink text-white border-ink" : "border-neutral-200 text-neutral-600 hover:border-neutral-400 bg-white")}>
            {cat}
          </button>
        ))}
      </div>

      {/* grid — 2 columns max */}
      <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-1 pb-1" style={{maxHeight: 360}}>
        {filtered.map(tpl => (
          <button key={tpl.id} type="button"
            onClick={() => setSelected(tpl.id === selected ? null : tpl.id)}
            className={cx("group flex flex-col rounded-xl overflow-hidden border-2 transition text-left",
              selected === tpl.id ? "border-ink shadow-md" : "border-neutral-200 hover:border-neutral-400")}>
            <div className={cx("w-full overflow-hidden bg-neutral-100",
              tpl.aspect === "landscape" ? "aspect-[14/10]" : tpl.aspect === "square" ? "aspect-square" : "aspect-[10/14]")}>
              {tpl.thumbnail}
            </div>
            <div className="px-2 py-1.5 bg-white">
              <div className="text-[11px] font-semibold text-neutral-800 truncate">{tpl.name}</div>
              <div className="text-[10px] text-neutral-400">{tpl.category}</div>
            </div>
          </button>
        ))}
      </div>

      {/* footer */}
      <div className="border-t border-neutral-100 pt-3 flex items-center justify-between gap-3">
        <span className="text-[12px] text-neutral-500">
          {selected ? `"${TEMPLATES.find(t => t.id === selected)?.name}" selected — add your photo next` : "Choose a template to get started"}
        </span>
        <button type="button" disabled={!selected}
          onClick={() => selected && onSelect(TEMPLATES.find(t => t.id === selected))}
          className="rounded-xl bg-ink px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed">
          Use template →
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { TEMPLATES, TemplatesTab });
