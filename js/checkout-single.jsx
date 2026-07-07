/* ── checkout-single.jsx — optimized for fastest experience ── */
const { cx, money, Icon, Wordmark, ActionButton, TextInput, Field, PrintFrame, CollageGrid,
        unitPrice, lineTotal, FIRST_TIME_DISCOUNT, BULK_DISCOUNT, BULK_THRESHOLD, summarizeItem } = window;

/* pricing() comes from data.jsx (global) — do not redefine here */

/* thumbnail that renders a collage composite for collage items, else the photo */
function ItemThumb({ it, className = "", style }) {
  const collage = it && it.mode === "collage" && Array.isArray(it.cells) && it.cells.some(c => c && c.url);
  return (
    <div className={cx("relative overflow-hidden", className)} style={style}>
      {collage
        ? <CollageGrid item={it} />
        : <img src={it.artwork} alt={it.name} crossOrigin="anonymous" className="h-full w-full object-cover" />}
    </div>
  );
}

function ReviewSidebar() { return null; }

/* ── delivery date helper ── */
function getDeliveryDate(method) {
  const d = new Date();
  const add = (days) => {
    let count = 0;
    while (count < days) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) count++; }
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };
  if (method === "overnight") return `by ${add(1)}`;
  if (method === "express") return `by ${add(3)}`;
  return `by ${add(7)}`;
}

/* ── shipping carriers, grouped into Standard / Rush / Express ── */
function bizDate(days) {
  const d = new Date();
  let count = 0;
  while (count < days) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) count++; }
  return d.toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric" });
}
const SHIP_GROUPS = [
  { key: "standard", label: "Standard", options: [
    { id: "standard-0", carrier: "FedEx", name: "Ground Home Delivery", price: 0, days: 7 },
    { id: "standard-1", carrier: "USPS", name: "Priority Mail", price: 5.99, days: 5 },
  ] },
  { key: "rush", label: "Rush (faster production)", options: [
    { id: "rush-0", carrier: "FedEx", name: "Ground Home Delivery", price: 11.38, days: 6 },
    { id: "rush-1", carrier: "USPS", name: "Priority Mail", price: 17.37, days: 4 },
  ] },
  { key: "express", label: "Express (faster production & shipping)", options: [
    { id: "express-0", carrier: "USPS", name: "Express Mail", price: 70.26, days: 4 },
    { id: "express-1", carrier: "UPS", name: "3 Day Select", price: 77.67, days: 5 },
    { id: "express-2", carrier: "UPS", name: "2nd Day Air", price: 89.33, days: 4 },
    { id: "express-3", carrier: "UPS", name: "Next Day Air Saver", price: 177.61, days: 3 },
    { id: "express-4", carrier: "UPS", name: "Next Day Air", price: 194.57, days: 3 },
  ] },
];
const ALL_SHIP = SHIP_GROUPS.flatMap(g => g.options);
const shipById = (id) => ALL_SHIP.find(o => o.id === id) || ALL_SHIP[0];

/* ── card type detection ── */
function getCardType(num) {
  const n = num.replace(/\s/g, "");
  if (/^4/.test(n)) return "visa";
  if (/^5[1-5]|^2[2-7]/.test(n)) return "mastercard";
  if (/^3[47]/.test(n)) return "amex";
  if (/^6/.test(n)) return "discover";
  return null;
}
function CardTypeIcon({ type }) {
  if (!type) return null;
  const labels = { visa: "VISA", mastercard: "MC", amex: "AMEX", discover: "DISC" };
  const colors = { visa: "#1A1F71", mastercard: "#EB001B", amex: "#007BC1", discover: "#FF6600" };
  return (
    <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: colors[type] }}>
      {labels[type]}
    </span>
  );
}

/* ── US states dropdown ── */
const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];

function StateSelect({ value, onChange, onBlur, error }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-neutral-600">State</label>
      <div className="relative">
        <select value={value} onChange={onChange} onBlur={onBlur}
          className={cx("w-full appearance-none rounded-lg border px-3 py-2.5 text-sm bg-white transition focus:outline-none focus:ring-2 pr-8",
            error ? "border-red-400 focus:ring-red-200" : "border-neutral-300 focus:ring-neutral-200 focus:border-neutral-500")}>
          <option value="">—</option>
          {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </span>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
function Input({ label, error, autoComplete, inputMode, placeholder, value, onChange, onBlur, type = "text", className = "" }, ref) {
  return (
    <div className={cx("flex flex-col gap-1", className)}>
      <label className="text-xs font-medium text-neutral-600">{label}</label>
      <input
        ref={ref}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        className={cx(
          "rounded-lg border px-3 py-2.5 text-sm transition focus:outline-none focus:ring-2",
          error ? "border-red-400 focus:ring-red-200" : "border-neutral-300 focus:ring-neutral-200 focus:border-neutral-500"
        )}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
Input = React.forwardRef(Input);

function FormSection({ title, children }) {
  return (
    <div className="space-y-4">
      <h3 className="text-base font-semibold brand-h">{title}</h3>
      {children}
    </div>
  );
}

function OrderSummaryPanel({ items, p, onPlaceOrder, loading, promoCode, setPromoCode, buttonLabel, onUpdateQty, onEditItem }) {
  const remaining = Math.max(0, BULK_THRESHOLD - p.itemCount);
  return (
    <div className="space-y-5">
      {/* place order — top */}
      <div>
        <ActionButton onClick={onPlaceOrder} disabled={loading} className="w-full">
          <span className="inline-flex items-center gap-2">
            {loading ? "Placing order…" : (buttonLabel || `Place order · ${money(p.total)}`)}
            {!loading && <Icon kind="arrow" className="h-4 w-4" />}
          </span>
        </ActionButton>
        <p className="mt-2 text-center text-[11px] text-neutral-500">Secure checkout · SSL encrypted</p>
      </div>

      {/* bulk nudge */}
      {remaining > 0 && (
        <div className="rounded-xl border border-[#DAE2F4] bg-[#f0f3ff] px-4 py-3 text-sm">
          <span className="font-semibold" style={{ color: "#121670" }}>Add {remaining} more photo{remaining === 1 ? "" : "s"}</span>
          <span className="text-neutral-700"> to unlock bulk discount — save an extra {Math.round(BULK_DISCOUNT * 100)}%</span>
        </div>
      )}

      {/* promo code */}
      {setPromoCode && (
        <div>
          <p className="text-xs font-semibold text-neutral-600 mb-2">Promo or greeting card</p>
          <div className="flex gap-2">
            <input type="text" value={promoCode || ""} onChange={e => setPromoCode(e.target.value)} placeholder="Enter code"
              className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#DAE2F4]" />
            <button className="px-3 py-2 text-sm font-medium border border-neutral-300 rounded-lg hover:bg-neutral-50 transition">Apply</button>
          </div>
        </div>
      )}

      {/* items */}
      <div className="space-y-3">
        {items.map((it) => (
          <div key={it.id} className="flex gap-3">
            <div className="relative flex-shrink-0">
              <ItemThumb it={it} className="h-14 w-14 rounded-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{it.name}</div>
              {summarizeItem && summarizeItem(it).map((line, i) => (
                <div key={i} className="text-xs text-neutral-500 leading-relaxed">{line}</div>
              ))}
              {onUpdateQty && (
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="inline-flex items-center gap-0.5 rounded-lg border border-neutral-300 px-0.5">
                    <button onClick={() => onUpdateQty(it.id, -1)} className="grid h-6 w-6 place-items-center rounded text-neutral-600 hover:bg-neutral-100 transition text-base leading-none">−</button>
                    <span className="min-w-[18px] text-center text-xs font-medium">{it.quantity || 1}</span>
                    <button onClick={() => onUpdateQty(it.id, 1)} className="grid h-6 w-6 place-items-center rounded text-neutral-600 hover:bg-neutral-100 transition text-base leading-none">+</button>
                  </div>
                  {onEditItem && (
                    <button onClick={() => onEditItem(it.id)} className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-2 h-7 text-xs font-medium text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-50">
                      <Icon kind="edit" className="h-3.5 w-3.5" />Edit
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="text-sm font-semibold flex-shrink-0">{money(lineTotal(it))}</div>
          </div>
        ))}
      </div>

      {/* totals */}
      <div className="space-y-2 border-t border-neutral-200 pt-4 text-sm">
        <div className="flex justify-between text-neutral-600">
          <span>Subtotal ({p.itemCount} item{p.itemCount === 1 ? "" : "s"})</span>
          <span>{money(p.subtotal)}</span>
        </div>
        {p.discount > 0 && (
          <div className="flex justify-between font-medium" style={{ color: "#121670" }}>
            <span>1st-time discount</span>
            <span>−{money(p.discount)}</span>
          </div>
        )}
        {p.bulkDiscount > 0 && (
          <div className="flex justify-between font-medium" style={{ color: "#121670" }}>
            <span>Bulk discount</span>
            <span>−{money(p.bulkDiscount)}</span>
          </div>
        )}
        <div className="flex justify-between text-neutral-600">
          <span>Shipping</span>
          <span>{p.shipping > 0 ? money(p.shipping) : <span className="text-green-700 font-medium">Free</span>}</span>
        </div>
        <div className="flex justify-between border-t border-neutral-200 pt-3 font-semibold text-base">
          <span>Total</span>
          <span style={{ color: "#121670" }}>{money(p.total)}</span>
        </div>
      </div>
    </div>
  );
}

function CartView({ items: initialItems, onClose, onProceed }) {
  const [localItems, setLocalItems] = React.useState(initialItems);
  const [promoCode, setPromoCode] = React.useState("");
  const p = pricing(localItems, 0);

  const updateQty = (id, delta) => setLocalItems(prev => prev.map(it => it.id === id ? { ...it, quantity: Math.max(1, (it.quantity || 1) + delta) } : it));
  const removeItem = (id) => setLocalItems(prev => prev.filter(it => it.id !== id));

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white">
      <div className="flex items-center border-b border-[#ececec] px-6 py-3.5">
        <button onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-neutral-600 transition hover:bg-neutral-100">
          <Icon kind="back" className="h-5 w-5" />
        </button>
        <div className="ml-4 text-xl font-semibold brand-h">Your cart</div>
        <div className="ml-2 text-sm text-neutral-500">({localItems.length} item{localItems.length === 1 ? "" : "s"})</div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* items list */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto max-w-2xl">
            <div className="flex justify-between border-b border-neutral-200 pb-2 text-xs font-semibold text-neutral-500 uppercase tracking-wide">
              <span>Product</span><span>Price</span>
            </div>
            {localItems.map((it) => (
              <div key={it.id} className="flex gap-4 border-b border-neutral-100 py-5">
                <ItemThumb it={it} className="h-24 w-24 rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[15px]">{it.name}</div>
                  <div className="text-sm text-neutral-600 mt-0.5">{it.size ? `${it.size.replace("×", " × ")}″` : "—"} · {it.finish || "Standard"}</div>
                  {it.mount && <div className="text-sm text-neutral-600">{it.mount}</div>}
                  <div className="mt-3 flex items-center gap-4">
                    <div className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-1">
                      <button onClick={() => updateQty(it.id, -1)} className="grid h-8 w-8 place-items-center rounded text-neutral-600 hover:bg-neutral-100 transition text-lg">−</button>
                      <span className="min-w-[24px] text-center text-sm font-medium">{it.quantity || 1}</span>
                      <button onClick={() => updateQty(it.id, 1)} className="grid h-8 w-8 place-items-center rounded text-neutral-600 hover:bg-neutral-100 transition text-lg">+</button>
                    </div>
                    <button onClick={() => removeItem(it.id)} className="text-sm text-neutral-500 hover:text-red-500 transition">Remove</button>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 font-semibold">{money(lineTotal(it))}</div>
              </div>
            ))}
          </div>
        </div>

        {/* summary sidebar — promo code lives here */}
        <div className="hidden md:flex w-80 flex-col border-l border-[#ececec] bg-neutral-50 overflow-y-auto scroll-darker">
          <div className="p-6">
            <OrderSummaryPanel
              items={localItems} p={p}
              onPlaceOrder={() => onProceed(localItems)}
              buttonLabel="Proceed to checkout"
              promoCode={promoCode}
              setPromoCode={setPromoCode}
            />
          </div>
        </div>
      </div>

      {/* mobile bottom */}
      <div className="md:hidden border-t border-neutral-200 p-4">
        <div className="flex justify-between text-sm font-semibold mb-3">
          <span>Total</span><span style={{ color: "#121670" }}>{money(p.total)}</span>
        </div>
        <ActionButton onClick={() => onProceed(localItems)} className="w-full">
          <span className="inline-flex items-center gap-2">Proceed to checkout <Icon kind="arrow" className="h-4 w-4" /></span>
        </ActionButton>
      </div>
    </div>
  );
}

/* ── CheckoutFlow (optimized single-page) ── */
function CheckoutFlow({ items: initialItems, onClose, onPlaced, onEditItem, onAddAnother, library, greetingCards: greetingCardsProp, setGreetingCards: setGreetingCardsProp }) {
  const [localItems, setLocalItems] = React.useState(initialItems);
  const updateQty = (id, delta) => setLocalItems(prev => prev.map(it => it.id === id ? { ...it, quantity: Math.max(1, (it.quantity || 1) + delta) } : it));
  const [loading, setLoading] = React.useState(false);
  const [signedIn, setSignedIn] = React.useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = React.useState(false);
  React.useEffect(() => {
    if (!accountMenuOpen) return;
    const onDoc = (e) => { if (!e.target.closest("[data-checkout-account-root]")) setAccountMenuOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [accountMenuOpen]);
  const [editingSection, setEditingSection] = React.useState(null); // "contact" | "shipping" | "payment" | null
  // signed-in address book — multiple saved addresses, one marked default
  const [savedAddresses, setSavedAddresses] = React.useState([]);
  const [selectedAddressId, setSelectedAddressId] = React.useState(null);
  const [addingAddress, setAddingAddress] = React.useState(false);
  const [newAddr, setNewAddr] = React.useState({ label: "", name: "", address: "", apt: "", city: "", state: "", zip: "", phone: "", makeDefault: false });
  const [summaryOpen, setSummaryOpen] = React.useState(false);
  const cardNumRef = React.useRef(null);
  const cardExpRef = React.useRef(null);
  const cardCvcRef = React.useRef(null);
  const cardNameRef = React.useRef(null);

  const [form, setForm] = React.useState({
    email: "", newsletter: false,
    name: "", address: "", apt: "", city: "", state: "", zip: "", phone: "",
    shipMethod: "standard-0",
    paymentMethod: "card",
    cardNum: "", cardExp: "", cardCvc: "", cardName: "",
    billSame: true,
    whiteLabel: false,
    billName: "", billAddress: "", billApt: "", billCity: "", billState: "", billZip: "",
  });
  const [errors, setErrors] = React.useState({});
  const [touched, setTouched] = React.useState({});
  const [expressOpen, setExpressOpen] = React.useState(false);
  const [noteOpen, setNoteOpen] = React.useState(true);
  const [promoOpen, setPromoOpen] = React.useState(false);
  const [localGreetingCards, setLocalGreetingCards] = React.useState([]);
  // Use lifted state from parent when provided so cards survive checkout unmount/remount; fall back to local.
  const greetingCards = greetingCardsProp != null ? greetingCardsProp : localGreetingCards;
  const setGreetingCards = setGreetingCardsProp || setLocalGreetingCards;
  const [cardDrawerOpen, setCardDrawerOpen] = React.useState(false);
  const [editingCardIdx, setEditingCardIdx] = React.useState(null);
  const previewCard = React.useMemo(() => (window.makeGreetingCard ? window.makeGreetingCard((window.CARD_TEMPLATES || []).find(t => t.id === "bday-confetti") || (window.CARD_TEMPLATES || [])[0]) : null), []);

  const shipCost = shipById(form.shipMethod).price;
  const addressReady = !!(form.name && form.address && form.city && form.state && form.zip);
  const whiteLabelFee = form.whiteLabel ? 1 : 0;
  const greetingCardsTotal = greetingCards.reduce((s, c) => s + (c.price || GREETING_CARD_PRICE) * (c.quantity || 1), 0);
  const greetingCardCount = greetingCards.reduce((s, c) => s + (c.quantity || 1), 0);
  const p = React.useMemo(() => { const base = pricing(localItems, shipCost); return { ...base, greetingCardsTotal, total: base.total + whiteLabelFee + greetingCardsTotal }; }, [localItems, shipCost, whiteLabelFee, greetingCardsTotal]);
  const selectedAddr = savedAddresses.find(a => a.id === selectedAddressId) || null;

  const saveCard = (card) => {
    setGreetingCards(prev => {
      if (editingCardIdx != null) { const next = prev.slice(); next[editingCardIdx] = card; return next; }
      return [...prev, card];
    });
    setCardDrawerOpen(false); setEditingCardIdx(null);
  };
  const editCard = (idx) => { setEditingCardIdx(idx); setCardDrawerOpen(true); };
  const removeCard = (idx) => setGreetingCards(prev => prev.filter((_, i) => i !== idx));
  const updateCardQty = (idx, delta) => setGreetingCards(prev => prev.map((c, i) => i === idx ? { ...c, quantity: Math.max(1, (c.quantity || 1) + delta) } : c));

  // "Make it a gift" merchandising block — shared between guest and signed-in checkout.
  const giftBlock = (
    greetingCards.length === 0 ? (
      <div className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="shrink-0" style={{ transform: "rotate(-5deg)" }}>
          <div className="overflow-hidden rounded-lg ring-1 ring-black/10" style={{ width: 56, height: 78, boxShadow: "0 7px 18px rgba(18,22,112,0.20)" }}>
            {window.GreetingCardFace && previewCard ? <window.GreetingCardFace card={previewCard} editable={false} scale={56/360} /> : null}
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold text-neutral-900">Make it a gift</div>
          <div className="mt-0.5 text-[13px] leading-snug text-neutral-500">Add a personalized card with your own message — {money(GREETING_CARD_PRICE)}.</div>
        </div>
        <button onClick={() => { setEditingCardIdx(null); setCardDrawerOpen(true); }}
          className="shrink-0 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]" style={{ background: "#121670" }}>
          Add a card
        </button>
      </div>
    ) : (
      <div className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="flex shrink-0 -space-x-3">
          {greetingCards.slice(0, 3).map((c) => (
            <div key={c.id} className="overflow-hidden rounded-md ring-2 ring-white" style={{ width: 38, height: 53, boxShadow: "0 3px 8px rgba(18,22,112,0.18)" }}>
              {window.GreetingCardFace ? <window.GreetingCardFace card={c} editable={false} scale={38/360} /> : null}
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold text-neutral-900">{greetingCards.length} greeting card{greetingCards.length === 1 ? "" : "s"} added</div>
          <div className="mt-0.5 text-[13px] leading-snug text-neutral-500">Shown in your order summary — edit or remove them there.</div>
        </div>
        <button onClick={() => { setEditingCardIdx(null); setCardDrawerOpen(true); }}
          className="shrink-0 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 shadow-sm transition hover:bg-neutral-50 active:scale-[0.98]">
          Add another
        </button>
      </div>
    )
  );

  // shared renderer for the grouped shipping methods (Standard / Rush / Express).
  // Express collapses to its first option behind a "View more" toggle.
  const renderShipGroups = (radioName) => {
    const expressExpanded = expressOpen;
    const ShipRow = (opt) => (
      <label key={opt.id} className={cx("flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition",
        form.shipMethod === opt.id ? "border-neutral-800 bg-neutral-50" : "border-neutral-200 hover:border-neutral-300")}>
        <input type="radio" name={radioName} value={opt.id} checked={form.shipMethod === opt.id} onChange={() => set("shipMethod", opt.id)} className="accent-black" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold">{opt.carrier} — {opt.name}</div>
          <div className="text-xs text-neutral-500">Estimated delivery {bizDate(opt.days)} · {opt.days} business days</div>
        </div>
        <div className="text-sm font-semibold whitespace-nowrap" style={{ color: opt.price === 0 ? "#1a8a3d" : "inherit" }}>{opt.price === 0 ? "FREE" : money(opt.price)}</div>
      </label>
    );
    return SHIP_GROUPS.map(group => {
      const isExpress = group.key === "express";
      const shown = isExpress && !expressExpanded ? group.options.slice(0, 1) : group.options;
      const hiddenCount = group.options.length - shown.length;
      return (
        <div key={group.key} className="space-y-2">
          <div className="text-[12px] font-medium text-neutral-400">{group.label}</div>
          {shown.map(ShipRow)}
          {isExpress && hiddenCount > 0 && (
            <button type="button" onClick={() => setExpressOpen(true)}
              className="w-full rounded-xl border border-dashed border-neutral-300 py-2.5 text-sm font-medium text-neutral-600 transition hover:border-neutral-400 hover:text-ink">
              View {hiddenCount} more option{hiddenCount === 1 ? "" : "s"}
            </button>
          )}
          {isExpress && expressExpanded && (
            <button type="button" onClick={() => setExpressOpen(false)}
              className="w-full rounded-xl py-2 text-sm font-medium text-neutral-500 transition hover:text-ink">
              Show fewer options
            </button>
          )}
        </div>
      );
    });
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const touch = (k) => setTouched(t => ({ ...t, [k]: true }));

  const validate = (fields = null) => {
    const errs = {};
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Valid email required";
    if (!form.name) errs.name = "Full name required";
    if (!form.address) errs.address = "Address required";
    if (!form.city) errs.city = "City required";
    if (!form.state) errs.state = "State required";
    if (!form.zip) errs.zip = "ZIP required";
    if (form.paymentMethod === "card") {
      if (!form.cardNum || form.cardNum.replace(/\D/g,"").length < 13) errs.cardNum = "Valid card number required";
      if (!form.cardExp || !/^\d{2}\/\d{2}$/.test(form.cardExp)) errs.cardExp = "MM/YY required";
      if (!form.cardCvc || form.cardCvc.length < 3) errs.cardCvc = "CVC required";
      if (!form.cardName) errs.cardName = "Name on card required";
    }
    if (fields) {
      const subset = {};
      fields.forEach(f => { if (errs[f]) subset[f] = errs[f]; });
      return subset;
    }
    return errs;
  };

  const blurValidate = (field) => {
    touch(field);
    const errs = validate();
    setErrors(prev => ({ ...prev, [field]: errs[field] || null }));
  };

  const err = (k) => touched[k] ? errors[k] : null;

  // ── address book helpers (signed-in) ──
  const applyAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setForm(f => ({ ...f, name: addr.name, address: addr.address, apt: addr.apt || "", city: addr.city, state: addr.state, zip: addr.zip, phone: addr.phone || f.phone }));
  };
  const setDefaultAddress = (id) => setSavedAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));
  const saveNewAddress = () => {
    if (!newAddr.name || !newAddr.address || !newAddr.city || !newAddr.state || !newAddr.zip) return;
    const addr = { id: "addr-" + Date.now(), label: newAddr.label.trim() || "New address", name: newAddr.name, address: newAddr.address, apt: newAddr.apt, city: newAddr.city, state: newAddr.state, zip: newAddr.zip, phone: newAddr.phone, isDefault: !!newAddr.makeDefault };
    setSavedAddresses(prev => { const next = addr.isDefault ? prev.map(a => ({ ...a, isDefault: false })) : prev.slice(); return [...next, addr]; });
    applyAddress(addr);
    setAddingAddress(false);
    setNewAddr({ label: "", name: "", address: "", apt: "", city: "", state: "", zip: "", phone: "", makeDefault: false });
  };

  const handleCardNum = (v) => {
    const digits = v.replace(/\D/g,"").slice(0,16);
    const formatted = digits.replace(/(\d{4})(?=\d)/g,"$1 ");
    set("cardNum", formatted);
    if (digits.length === 16) cardExpRef.current?.focus();
  };
  const handleCardExp = (v) => {
    let d = v.replace(/\D/g,"").slice(0,4);
    if (d.length >= 2) d = d.slice(0,2) + "/" + d.slice(2);
    set("cardExp", d);
    if (d.length === 5) cardCvcRef.current?.focus();
  };
  const handleCardCvc = (v) => {
    const d = v.replace(/\D/g,"").slice(0,4);
    set("cardCvc", d);
    if (d.length >= 3) cardNameRef.current?.focus();
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      setTouched(Object.fromEntries(Object.keys(errs).map(k => [k, true])));
      setTimeout(() => {
        const el = document.querySelector('.border-red-400');
        if (el) el.closest('div').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onPlaced && onPlaced({ ...form, items: localItems, greetingCards, orderNum: "ALZ-" + Math.floor(Math.random()*1000000), total: p.total });
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white">
      {/* header */}
      <div className="flex items-center justify-between border-b border-[#ececec] px-6 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onClose} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-neutral-600 transition hover:bg-neutral-100">
            <Icon kind="back" className="h-5 w-5" />
          </button>
          <div className="text-lg font-semibold brand-h">Checkout</div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative ml-auto" data-checkout-account-root>
            {!signedIn ? (
              <button type="button" onClick={() => {
                setSignedIn(true);
                setForm(f => ({
                  ...f,
                  email: "alex.johnson@gmail.com", newsletter: true,
                  name: "Alex Johnson",
                  address: "2847 Sunset Blvd", apt: "Apt 4B",
                  city: "Los Angeles", state: "CA", zip: "90028", phone: "(310) 555-0182",
                  shipMethod: "standard-0",
                  paymentMethod: "card",
                  cardNum: "4242 4242 4242 4242", cardExp: "09/27", cardCvc: "123", cardName: "Alex Johnson",
                  billSame: true,
                }));
                setSavedAddresses([
                  { id: "addr-home", label: "Home", name: "Alex Johnson", address: "2847 Sunset Blvd", apt: "Apt 4B", city: "Los Angeles", state: "CA", zip: "90028", phone: "(310) 555-0182", isDefault: true },
                  { id: "addr-work", label: "Work", name: "Alex Johnson", address: "600 Congress Ave", apt: "Suite 1400", city: "Austin", state: "TX", zip: "78701", phone: "(512) 555-0147", isDefault: false },
                ]);
                setSelectedAddressId("addr-home");
              }} title="Sign in for faster checkout"
                className="inline-flex h-10 items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 lg:px-3">
                <Icon kind="user" className="h-4 w-4" /><span className="hidden sm:inline">Sign in</span>
              </button>
            ) : (
              <>
                <button type="button" onClick={() => setAccountMenuOpen(o => !o)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 sm:px-3">
                  <span>Alex</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-400"><path d="M6 9l6 6 6-6"/></svg>
                </button>
                {accountMenuOpen && (
                  <div className="absolute right-0 top-full z-40 mt-2 w-60 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl">
                    <div className="px-3 py-2">
                      <div className="text-sm font-semibold text-neutral-900">Alex Johnson</div>
                      <div className="text-[12px] text-neutral-500">alex.johnson@gmail.com</div>
                    </div>
                    <div className="my-1 h-px bg-neutral-100" />
                    <button type="button" onClick={() => { setSignedIn(false); setAccountMenuOpen(false); setSavedAddresses([]); setSelectedAddressId(null); setAddingAddress(false); setEditingSection(null); }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-neutral-700 transition hover:bg-neutral-50">
                      <Icon kind="back" className="h-4 w-4 text-neutral-400" />Sign out
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
          {onAddAnother && (
            <button onClick={onClose} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 h-9 text-sm font-medium text-neutral-600 transition hover:bg-neutral-50 hover:text-ink">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
              <span className="hidden sm:inline">Continue shopping</span>
            </button>
          )}
        </div>{/* end right section */}
      </div>
      <div className="lg:hidden border-b border-[#ececec] bg-neutral-50">
        <button type="button" onClick={() => setSummaryOpen((v) => !v)} className="flex w-full items-center justify-between px-6 py-3 text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-neutral-700">
            <Icon kind="bag" className="h-4 w-4" />
            {summaryOpen ? "Hide order summary" : "Show order summary"}
            <span aria-hidden="true" className="text-neutral-400" style={{ transform: summaryOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
          </span>
          <span className="font-semibold" style={{ color: "#121670" }}>{money(p.total)}</span>
        </button>
        {summaryOpen ? (
          <div className="px-6 pb-4 space-y-4">
            {/* items with qty controls */}
            <div className="space-y-3">
              {localItems.map((it) => (
                <div key={it.id} className="flex gap-3">
                  <ItemThumb it={it} className="h-14 w-14 rounded-lg flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{it.name}</div>
                    {summarizeItem && summarizeItem(it).map((line, i) => (
                      <div key={i} className="text-xs text-neutral-500 leading-relaxed">{line}</div>
                    ))}
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="inline-flex items-center gap-0.5 rounded-lg border border-neutral-300 bg-white px-0.5">
                        <button onClick={() => (it.quantity || 1) <= 1 ? setLocalItems(prev => prev.filter(i => i.id !== it.id)) : updateQty(it.id, -1)} className="grid h-7 w-7 place-items-center rounded text-neutral-600 transition active:bg-neutral-100 text-base leading-none">
                          {(it.quantity || 1) <= 1 ? <Icon kind="trash" className="h-3.5 w-3.5" /> : "−"}
                        </button>
                        <span className="min-w-[20px] text-center text-xs font-medium">{it.quantity || 1}</span>
                        <button onClick={() => updateQty(it.id, 1)} className="grid h-7 w-7 place-items-center rounded text-neutral-600 transition active:bg-neutral-100 text-base leading-none">+</button>
                      </div>
                      {onEditItem && (
                        <button onClick={() => onEditItem(it.id)} title="Edit this print" className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2 h-7 text-xs font-medium text-neutral-700 transition active:bg-neutral-100">
                          <Icon kind="edit" className="h-3.5 w-3.5" />Edit
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-sm font-semibold flex-shrink-0">{money(lineTotal(it))}</div>
                </div>
              ))}
            </div>
            {greetingCards.length > 0 && (
              <div className="space-y-3">
                {greetingCards.map((c, i) => (
                  <div key={c.id} className="flex gap-3">
                    <div className="flex-shrink-0 overflow-hidden rounded-lg ring-1 ring-black/10" style={{ width: 56, height: 78 }}>
                      {window.GreetingCardFace ? <window.GreetingCardFace card={c} editable={false} scale={56/360} /> : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{c.name} card</div>
                      <div className="truncate text-xs text-neutral-500">“{greetingCardSummary(c)}”</div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="inline-flex items-center gap-0.5 rounded-lg border border-neutral-300 bg-white px-0.5">
                          <button onClick={() => (c.quantity || 1) <= 1 ? removeCard(i) : updateCardQty(i, -1)} className="grid h-7 w-7 place-items-center rounded text-neutral-600 transition active:bg-neutral-100 text-base leading-none">
                            {(c.quantity || 1) <= 1 ? <Icon kind="trash" className="h-3.5 w-3.5" /> : "−"}
                          </button>
                          <span className="min-w-[20px] text-center text-xs font-medium">{c.quantity || 1}</span>
                          <button onClick={() => updateCardQty(i, 1)} className="grid h-7 w-7 place-items-center rounded text-neutral-600 transition active:bg-neutral-100 text-base leading-none">+</button>
                        </div>
                        <button onClick={() => editCard(i)} className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2 h-7 text-xs font-medium text-neutral-700 transition active:bg-neutral-100">
                          <Icon kind="edit" className="h-3.5 w-3.5" />Edit
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-semibold flex-shrink-0">{money((c.price || GREETING_CARD_PRICE) * (c.quantity || 1))}</div>
                  </div>
                ))}
              </div>
            )}
            {/* promo */}
            <div className="flex gap-2">
              <input type="text" placeholder="Promo or greeting card" className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-200" />
              <button className="px-3 py-2 text-sm font-medium border border-neutral-300 rounded-lg bg-white transition active:bg-neutral-100">Apply</button>
            </div>
            {/* totals */}
            <div className="space-y-1.5 border-t border-neutral-200 pt-3 text-sm">
              <div className="flex justify-between text-neutral-600"><span>{greetingCards.length > 0 ? `Metal prints (${p.itemCount})` : "Subtotal"}</span><span>{money(p.subtotal)}</span></div>
              {p.discount > 0 && <div className="flex justify-between font-medium" style={{ color: "#121670" }}><span>1st-time discount</span><span>−{money(p.discount)}</span></div>}
              {p.bulkDiscount > 0 && <div className="flex justify-between font-medium" style={{ color: "#121670" }}><span>Bulk discount</span><span>−{money(p.bulkDiscount)}</span></div>}
              {greetingCards.length > 0 && <div className="flex justify-between text-neutral-600"><span>Greeting card{greetingCardCount === 1 ? "" : "s"} ({greetingCardCount})</span><span>{money(p.greetingCardsTotal)}</span></div>}
              <div className="flex justify-between text-neutral-600"><span>Shipping</span><span>{p.shipping > 0 ? money(p.shipping) : "Free"}</span></div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* form */}
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-md space-y-8 px-6 py-8">

            {signedIn ? (
              /* ── Signed-in: collapsed sections ── */
              <div className="space-y-0 divide-y divide-neutral-100">
                {[
                  {
                    key: "contact", title: "Contact",
                    summary: form.email,
                  },
                  {
                    key: "shipping", title: "Ship to",
                    summary: `${selectedAddr && selectedAddr.label ? selectedAddr.label + " · " : ""}${form.address}${form.apt ? `, ${form.apt}` : ""}, ${form.city}, ${form.state} ${form.zip}`,
                  },
                  {
                    key: "delivery", title: "Shipping",
                    summary: `${shipById(form.shipMethod).carrier} — ${shipById(form.shipMethod).name} · ${shipById(form.shipMethod).price === 0 ? "FREE" : money(shipById(form.shipMethod).price)}`,
                  },
                  {
                    key: "payment", title: "Payment",
                    summary: <span className="inline-flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 324.68" width="38" height="13" aria-label="Visa"><path fill="#1434cb" d="m651.19.5c-70.93,0-134.32,36.77-134.32,104.69,0,77.9,112.42,83.28,112.42,122.42,0,16.48-18.88,31.23-51.14,31.23-45.77,0-79.98-20.61-79.98-20.61l-14.64,68.55s39.41,17.41,91.73,17.41c77.55,0,138.58-38.57,138.58-107.66,0-82.32-112.89-87.54-112.89-123.86,0-12.91,15.5-27.05,47.66-27.05,36.29,0,65.89,14.99,65.89,14.99l14.33-66.2S696.61.5,651.18.5h0ZM2.22,5.5L.5,15.49s29.84,5.46,56.72,16.36c34.61,12.49,37.07,19.77,42.9,42.35l63.51,244.83h85.14L379.93,5.5h-84.94l-84.28,213.17-34.39-180.7c-3.15-20.68-19.13-32.48-38.68-32.48,0,0-135.41,0-135.41,0Zm411.87,0l-66.63,313.53h81L494.85,5.5h-80.76Zm451.76,0c-19.53,0-29.88,10.46-37.47,28.73l-118.67,284.8h84.94l16.43-47.47h103.48l9.99,47.47h74.95L934.12,5.5h-68.27Zm11.05,84.71l25.18,117.65h-67.45l42.28-117.65h0Z"/></svg>
                      <span>ending in {form.cardNum.slice(-4)}</span>
                    </span>,
                  },
                ].map(sec => (
                  <div key={sec.key}>
                    {sec.key === "delivery" ? (
                      <div className="py-5 space-y-3">
                        <div className="font-semibold text-base mb-2">{sec.title}</div>
                        {renderShipGroups("ship2")}
                      </div>
                    ) : editingSection === sec.key ? (
                      <div className="py-5 space-y-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold text-base">{sec.title}</div>
                          <button onClick={() => setEditingSection(null)} className="text-sm text-neutral-500 underline underline-offset-2 hover:text-neutral-900 transition">Done</button>
                        </div>
                        {sec.key === "contact" && (
                          <Input label="Email" type="email" autoComplete="email" value={form.email} onChange={e => set("email", e.target.value)} />
                        )}
                        {sec.key === "shipping" && (
                          <div className="space-y-3">
                            {savedAddresses.map(addr => {
                              const selected = selectedAddressId === addr.id;
                              return (
                                <div key={addr.id} className={cx("rounded-xl border p-3 transition", selected ? "border-neutral-800 bg-neutral-50" : "border-neutral-200 hover:border-neutral-300")}>
                                  <label className="flex items-start gap-3 cursor-pointer">
                                    <input type="radio" name="savedAddr" checked={selected} onChange={() => applyAddress(addr)} className="mt-1 accent-black" />
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm font-semibold">{addr.label}</span>
                                        {addr.isDefault && <span className="rounded-full bg-[#DAE2F4] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide" style={{ color: "#121670" }}>Default</span>}
                                      </div>
                                      <div className="text-sm text-neutral-700 mt-0.5">{addr.name}</div>
                                      <div className="text-[13px] text-neutral-500 leading-snug">{addr.address}{addr.apt ? `, ${addr.apt}` : ""}, {addr.city}, {addr.state} {addr.zip}</div>
                                    </div>
                                  </label>
                                  {!addr.isDefault && (
                                    <div className="pl-7 pt-1.5">
                                      <button type="button" onClick={() => setDefaultAddress(addr.id)} className="text-[12px] font-medium text-neutral-500 underline underline-offset-2 hover:text-neutral-900 transition">Set as default</button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                            {!addingAddress ? (
                              <button type="button" onClick={() => setAddingAddress(true)}
                                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-neutral-300 py-2.5 text-sm font-medium text-neutral-600 transition hover:border-neutral-400 hover:text-ink">
                                <Icon kind="plus" className="h-4 w-4" />Add a new address
                              </button>
                            ) : (
                              <div className="rounded-xl border border-neutral-200 p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                  <div className="text-sm font-semibold">New address</div>
                                  <button type="button" onClick={() => setAddingAddress(false)} className="grid h-7 w-7 place-items-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"><Icon kind="close" className="h-4 w-4" /></button>
                                </div>
                                <Input label="Label (e.g. Home, Office)" value={newAddr.label} onChange={e => setNewAddr(a => ({ ...a, label: e.target.value }))} />
                                <Input label="Full name" autoComplete="name" value={newAddr.name} onChange={e => setNewAddr(a => ({ ...a, name: e.target.value }))} />
                                <Input label="Address" autoComplete="address-line1" value={newAddr.address} onChange={e => setNewAddr(a => ({ ...a, address: e.target.value }))} />
                                <Input label="Apt / Suite (optional)" autoComplete="address-line2" value={newAddr.apt} onChange={e => setNewAddr(a => ({ ...a, apt: e.target.value }))} />
                                <div className="grid grid-cols-3 gap-3">
                                  <Input label="City" value={newAddr.city} onChange={e => setNewAddr(a => ({ ...a, city: e.target.value }))} />
                                  <StateSelect value={newAddr.state} onChange={e => setNewAddr(a => ({ ...a, state: e.target.value }))} />
                                  <Input label="ZIP" inputMode="numeric" value={newAddr.zip} onChange={e => setNewAddr(a => ({ ...a, zip: e.target.value.replace(/\D/g,"").slice(0,5) }))} />
                                </div>
                                <label className="flex items-center gap-2 text-sm cursor-pointer text-neutral-700">
                                  <input type="checkbox" className="accent-black" checked={newAddr.makeDefault} onChange={e => setNewAddr(a => ({ ...a, makeDefault: e.target.checked }))} />
                                  <span>Set as default address</span>
                                </label>
                                <button type="button" onClick={saveNewAddress}
                                  className="w-full rounded-lg bg-ink py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800">Save address</button>
                              </div>
                            )}
                          </div>
                        )}
                        {sec.key === "payment" && (
                          <div className="space-y-3">
                            <Input label="Card number" inputMode="numeric" value={form.cardNum} onChange={e => set("cardNum", e.target.value)} />
                            <div className="grid grid-cols-2 gap-3">
                              <Input label="Expiry" inputMode="numeric" value={form.cardExp} onChange={e => set("cardExp", e.target.value)} />
                              <Input label="CVC" inputMode="numeric" value={form.cardCvc} onChange={e => set("cardCvc", e.target.value)} />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between py-4">
                        <div>
                          <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-0.5">{sec.title}</div>
                          <div className="text-sm text-neutral-800">{sec.summary}</div>
                        </div>
                        <button onClick={() => setEditingSection(sec.key)} className="text-sm font-medium underline underline-offset-2 text-neutral-500 hover:text-neutral-900 transition ml-4 flex-shrink-0">Edit</button>
                      </div>
                    )}
                  </div>
                ))}

                {/* order note */}
                <div className="pt-5">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-neutral-600">Order note <span className="text-neutral-400 font-normal">(optional)</span></label>
                    <textarea rows={2} placeholder="Special instructions, gift message…" value={form.note || ""} onChange={e => set("note", e.target.value)}
                      className="rounded-lg border border-neutral-300 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-neutral-200 focus:border-neutral-500" />
                  </div>
                </div>

                {/* make it a gift — also for signed-in customers */}
                <div className="pt-5">{giftBlock}</div>
              </div>
            ) : (
              <>
            {/* express checkout — hero */}
            <div>
              {/* order note — always open */}
              <div className="rounded-xl border border-neutral-200 overflow-hidden mb-4">
                <div className="px-4 pt-3 pb-1 text-sm font-medium text-neutral-700 flex items-center gap-2">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                  Add order note <span className="text-[12px] font-normal text-neutral-400">(optional)</span>
                </div>
                <div className="px-4 pb-3">
                  <textarea rows={2} placeholder="Gift message, special instructions, installation notes…"
                    value={form.note || ""} onChange={e => set("note", e.target.value)}
                    className="w-full rounded-lg border border-neutral-200 px-3 py-2.5 text-sm resize-none transition focus:outline-none focus:ring-2 focus:ring-neutral-200 focus:border-neutral-500" />
                </div>
              </div>

              {/* make it a gift — prominent merchandising block (all viewports) */}
              <div className="mb-4">{giftBlock}</div>
                <div className="border-t border-neutral-100 my-3" />
              <p className="text-center text-sm font-medium text-neutral-600 mb-4">Express checkout</p>
              <div className="grid grid-cols-4 gap-3">
                {/* Apple Pay */}
                <button className="rounded-xl bg-black py-3.5 hover:opacity-90 transition shadow-sm flex items-center justify-center">
                  <svg viewBox="0 0 512 210.2" height="20" fill="white" xmlns="http://www.w3.org/2000/svg"><path d="M93.6,27.1C87.6,34.2,78,39.8,68.4,39c-1.2-9.6,3.5-19.8,9-26.1c6-7.3,16.5-12.5,25-12.9C103.4,10,99.5,19.8,93.6,27.1 M102.3,40.9c-13.9-0.8-25.8,7.9-32.4,7.9c-6.7,0-16.8-7.5-27.8-7.3c-14.3,0.2-27.6,8.3-34.9,21.2c-15,25.8-3.9,64,10.6,85c7.1,10.4,15.6,21.8,26.8,21.4c10.6-0.4,14.8-6.9,27.6-6.9c12.9,0,16.6,6.9,27.8,6.7c11.6-0.2,18.9-10.4,26-20.8c8.1-11.8,11.4-23.3,11.6-23.9c-0.2-0.2-22.4-8.7-22.6-34.3c-0.2-21.4,17.5-31.6,18.3-32.2C123.3,42.9,107.7,41.3,102.3,40.9 M182.6,11.9v155.9h24.2v-53.3h33.5c30.6,0,52.1-21,52.1-51.4c0-30.4-21.1-51.2-51.3-51.2H182.6z M206.8,32.3h27.9c21,0,33,11.2,33,30.9c0,19.7-12,31-33.1,31h-27.8V32.3z M336.6,169c15.2,0,29.3-7.7,35.7-19.9h0.5v18.7h22.4V90.2c0-22.5-18-37-45.7-37c-25.7,0-44.7,14.7-45.4,34.9h21.8c1.8-9.6,10.7-15.9,22.9-15.9c14.8,0,23.1,6.9,23.1,19.6v8.6l-30.2,1.8c-28.1,1.7-43.3,13.2-43.3,33.2C298.4,155.6,314.1,169,336.6,169z M343.1,150.5c-12.9,0-21.1-6.2-21.1-15.7c0-9.8,7.9-15.5,23-16.4l26.9-1.7v8.8C371.9,140.1,359.5,150.5,343.1,150.5z M425.1,210.2c23.6,0,34.7-9,44.4-36.3L512,54.7h-24.6l-28.5,92.1h-0.5l-28.5-92.1h-25.3l41,113.5l-2.2,6.9c-3.7,11.7-9.7,16.2-20.4,16.2c-1.9,0-5.6-0.2-7.1-0.4v18.7C417.3,210,423.3,210.2,425.1,210.2z"/></svg>
                </button>
                {/* Google Pay */}
                <button className="rounded-xl bg-white border border-neutral-200 py-3.5 hover:bg-neutral-50 transition shadow-sm flex items-center justify-center">
                  <svg viewBox="0 0 80 38.1" height="20" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#4285F4" d="M25.9,17.7c0-0.9-0.1-1.8-0.2-2.7H13.2v5.1h7.1c-0.3,1.6-1.2,3.1-2.6,4v3.3H22C24.5,25.1,25.9,21.7,25.9,17.7z"/>
                    <path fill="#34A853" d="M13.2,30.6c3.6,0,6.6-1.2,8.8-3.2l-4.3-3.3c-1.2,0.8-2.7,1.3-4.5,1.3c-3.4,0-6.4-2.3-7.4-5.5H1.4v3.4C3.7,27.8,8.2,30.6,13.2,30.6z"/>
                    <path fill="#FBBC04" d="M5.8,19.9c-0.6-1.6-0.6-3.4,0-5.1v-3.4H1.4c-1.9,3.7-1.9,8.1,0,11.9L5.8,19.9z"/>
                    <path fill="#EA4335" d="M13.2,9.4c1.9,0,3.7,0.7,5.1,2l0,0l3.8-3.8c-2.4-2.2-5.6-3.5-8.8-3.4c-5,0-9.6,2.8-11.8,7.3l4.4,3.4C6.8,11.7,9.8,9.4,13.2,9.4z"/>
                    <path fill="#3C4043" d="M37.8,19.7V29h-3V6h7.8c1.9,0,3.7,0.7,5.1,2c1.4,1.2,2.1,3,2.1,4.9c0,1.9-0.7,3.6-2.1,4.9c-1.4,1.3-3.1,2-5.1,2L37.8,19.7L37.8,19.7z M37.8,8.8v8h5c1.1,0,2.2-0.4,2.9-1.2c1.6-1.5,1.6-4,0.1-5.5c0,0-0.1-0.1-0.1-0.1c-0.8-0.8-1.8-1.3-2.9-1.2L37.8,8.8L37.8,8.8z"/>
                    <path fill="#3C4043" d="M56.7,12.8c2.2,0,3.9,0.6,5.2,1.8s1.9,2.8,1.9,4.8V29H61v-2.2h-0.1c-1.2,1.8-2.9,2.7-4.9,2.7c-1.7,0-3.2-0.5-4.4-1.5c-1.1-1-1.8-2.4-1.8-3.9c0-1.6,0.6-2.9,1.8-3.9c1.2-1,2.9-1.4,4.9-1.4c1.8,0,3.2,0.3,4.3,1v-0.7c0-1-0.4-2-1.2-2.6c-0.8-0.7-1.8-1.1-2.9-1.1c-1.7,0-3,0.7-3.9,2.1l-2.6-1.6C51.8,13.8,53.9,12.8,56.7,12.8z M52.9,24.2c0,0.8,0.4,1.5,1,1.9c0.7,0.5,1.5,0.8,2.3,0.8c1.2,0,2.4-0.5,3.3-1.4c1-0.9,1.5-2,1.5-3.2c-0.9-0.7-2.2-1.1-3.9-1.1c-1.2,0-2.2,0.3-3,0.9C53.3,22.6,52.9,23.3,52.9,24.2z"/>
                    <path fill="#3C4043" d="M80,13.3l-9.9,22.7h-3l3.7-7.9l-6.5-14.7h3.2l4.7,11.3h0.1l4.6-11.3H80z"/>
                  </svg>
                </button>
                {/* PayPal */}
                <button className="rounded-xl bg-[#FFC439] py-3.5 hover:opacity-90 transition shadow-sm flex items-center justify-center">
                  <svg viewBox="0 0 124 33" height="20" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#253B80" d="M46.211,6.749h-6.839c-0.468,0-0.866,0.34-0.939,0.802l-2.766,17.537c-0.055,0.346,0.213,0.658,0.564,0.658h3.265c0.468,0,0.866-0.34,0.939-0.803l0.746-4.73c0.072-0.463,0.471-0.803,0.938-0.803h2.165c4.505,0,7.105-2.18,7.784-6.5c0.306-1.89,0.013-3.375-0.872-4.415C50.224,7.353,48.5,6.749,46.211,6.749z"/>
                    <path fill="#253B80" d="M66.654,13.075h-3.275c-0.279,0-0.52,0.204-0.563,0.481l-0.145,0.916l-0.229-0.332c-0.709-1.029-2.29-1.373-3.868-1.373c-3.619,0-6.71,2.741-7.312,6.586c-0.313,1.918,0.132,3.752,1.22,5.031c0.998,1.176,2.426,1.666,4.125,1.666c2.916,0,4.533-1.875,4.533-1.875l-0.146,0.91c-0.055,0.348,0.213,0.66,0.562,0.66h2.95c0.469,0,0.865-0.34,0.939-0.803l1.77-11.209C67.271,13.388,67.004,13.075,66.654,13.075z"/>
                    <path fill="#253B80" d="M84.096,13.075h-3.291c-0.314,0-0.609,0.156-0.787,0.417l-4.539,6.686l-1.924-6.425c-0.121-0.402-0.492-0.678-0.912-0.678h-3.234c-0.393,0-0.666,0.384-0.541,0.754l3.625,10.638l-3.408,4.811c-0.268,0.379,0.002,0.9,0.465,0.9h3.287c0.312,0,0.604-0.152,0.781-0.408L84.564,13.97C84.826,13.592,84.557,13.075,84.096,13.075z"/>
                    <path fill="#179BD7" d="M94.992,6.749h-6.84c-0.467,0-0.865,0.34-0.938,0.802l-2.766,17.537c-0.055,0.346,0.213,0.658,0.562,0.658h3.51c0.326,0,0.605-0.238,0.656-0.562l0.785-4.971c0.072-0.463,0.471-0.803,0.938-0.803h2.164c4.506,0,7.105-2.18,7.785-6.5c0.307-1.89,0.012-3.375-0.873-4.415C99.004,7.353,97.281,6.749,94.992,6.749z"/>
                    <path fill="#179BD7" d="M115.434,13.075h-3.273c-0.281,0-0.52,0.204-0.562,0.481l-0.145,0.916l-0.23-0.332c-0.709-1.029-2.289-1.373-3.867-1.373c-3.619,0-6.709,2.741-7.311,6.586c-0.312,1.918,0.131,3.752,1.219,5.031c1,1.176,2.426,1.666,4.125,1.666c2.916,0,4.533-1.875,4.533-1.875l-0.146,0.91c-0.055,0.348,0.213,0.66,0.564,0.66h2.949c0.467,0,0.865-0.34,0.938-0.803l1.771-11.209C116.053,13.388,115.785,13.075,115.434,13.075z"/>
                    <path fill="#179BD7" d="M119.295,7.23l-2.807,17.858c-0.055,0.346,0.213,0.658,0.562,0.658h2.822c0.469,0,0.867-0.34,0.939-0.803l2.768-17.536c0.055-0.346-0.213-0.659-0.562-0.659h-3.16C119.578,6.749,119.338,6.953,119.295,7.23z"/>
                    <path fill="#253B80" d="M7.266,29.154l0.523-3.322l-1.165-0.027H1.061L4.927,1.292C4.939,1.218,4.978,1.149,5.035,1.1c0.057-0.049,0.13-0.076,0.206-0.076h9.38c3.114,0,5.263,0.648,6.385,1.927c0.526,0.6,0.861,1.227,1.023,1.917c0.17,0.724,0.173,1.589,0.007,2.644l-0.012,0.077v0.676l0.526,0.298c0.443,0.235,0.795,0.504,1.065,0.812c0.45,0.513,0.741,1.165,0.864,1.938c0.127,0.795,0.085,1.741-0.123,2.812c-0.24,1.232-0.628,2.305-1.152,3.183c-0.482,0.809-1.096,1.48-1.825,2c-0.696,0.494-1.523,0.869-2.458,1.109c-0.906,0.236-1.939,0.355-3.072,0.355h-0.73c-0.522,0-1.029,0.188-1.427,0.525c-0.399,0.344-0.663,0.814-0.744,1.328l-0.055,0.299l-0.924,5.855l-0.042,0.215c-0.011,0.068-0.03,0.102-0.058,0.125c-0.025,0.021-0.061,0.035-0.096,0.035H7.266z"/>
                    <path fill="#179BD7" d="M23.048,7.667L23.048,7.667L23.048,7.667c-0.028,0.179-0.06,0.362-0.096,0.55c-1.237,6.351-5.469,8.545-10.874,8.545H9.326c-0.661,0-1.218,0.48-1.321,1.132l0,0l0,0L6.596,26.83l-0.399,2.533c-0.067,0.428,0.263,0.814,0.695,0.814h4.881c0.578,0,1.069-0.42,1.16-0.99l0.048-0.248l0.919-5.832l0.059-0.32c0.09-0.572,0.582-0.992,1.16-0.992h0.73c4.729,0,8.431-1.92,9.513-7.476c0.452-2.321,0.218-4.259-0.978-5.622C24.022,8.286,23.573,7.945,23.048,7.667z"/>
                    <path fill="#222D65" d="M21.754,7.151c-0.189-0.055-0.384-0.105-0.584-0.15c-0.201-0.044-0.407-0.083-0.619-0.117c-0.742-0.12-1.555-0.177-2.426-0.177h-7.352c-0.181,0-0.353,0.041-0.507,0.115C9.927,6.985,9.675,7.306,9.614,7.699L8.05,17.605l-0.045,0.289c0.103-0.652,0.66-1.132,1.321-1.132h2.752c5.405,0,9.637-2.195,10.874-8.545c0.037-0.188,0.068-0.371,0.096-0.55c-0.313-0.166-0.652-0.308-1.017-0.429C21.941,7.208,21.848,7.179,21.754,7.151z"/>
                    <path fill="#253B80" d="M9.614,7.699c0.061-0.393,0.313-0.714,0.652-0.876c0.155-0.074,0.326-0.115,0.507-0.115h7.352c0.871,0,1.684,0.057,2.426,0.177c0.212,0.034,0.418,0.073,0.619,0.117c0.2,0.045,0.395,0.095,0.584,0.15c0.094,0.028,0.187,0.057,0.278,0.086c0.365,0.121,0.704,0.264,1.017,0.429c0.368-2.347-0.003-3.945-1.272-5.392C20.378,0.682,17.853,0,14.622,0h-9.38c-0.66,0-1.223,0.48-1.325,1.133L0.01,25.898c-0.077,0.49,0.301,0.932,0.795,0.932h5.791l1.454-9.225L9.614,7.699z"/>
                  </svg>
                </button>
                {/* Shop Pay */}
                <button className="rounded-xl py-3.5 hover:opacity-90 transition shadow-sm flex items-center justify-center" style={{ background: "#5433EB" }}>
                  <svg viewBox="0 0 683 164" height="18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M454.942 0C441.175 0 430.015 11.1602 430.015 24.927V138.295C430.015 152.062 441.175 163.222 454.942 163.222H658.072C671.839 163.222 682.999 152.062 682.999 138.295V24.927C682.999 11.1602 671.839 0 658.072 0H454.942ZM490.023 113.902V85.1661H508.1C524.616 85.1661 533.399 75.9057 533.399 61.872C533.399 47.8383 524.616 39.4371 508.1 39.4371H478.376V113.902H490.023ZM490.023 50.5114H505.427C516.119 50.5114 521.37 54.9029 521.37 62.2539C521.37 69.6049 516.31 73.9964 505.904 73.9964H490.023V50.5114ZM553.933 115.429C562.811 115.429 568.635 111.515 571.308 104.832C572.071 112.279 576.558 116.098 586.296 113.52L586.391 105.596C582.477 105.978 581.714 104.546 581.714 100.441V80.9655C581.714 69.5094 574.172 62.7312 560.233 62.7312C546.486 62.7312 538.562 69.6049 538.562 81.2519H549.255C549.255 75.7148 553.169 72.3734 560.042 72.3734C567.298 72.3734 570.639 75.5239 570.544 80.9655V83.4477L558.229 84.7842C544.386 86.3117 536.748 91.5624 536.748 100.727C536.748 108.269 542.095 115.429 553.933 115.429ZM556.319 106.837C550.305 106.837 547.918 103.591 547.918 100.345C547.918 95.9539 552.882 93.9491 562.62 92.8035L570.257 91.9443C569.78 100.345 564.148 106.837 556.319 106.837ZM621.754 117.625C616.885 129.463 609.057 132.995 596.837 132.995H591.586V123.258H597.219C603.902 123.258 607.148 121.157 610.68 115.143L589.009 64.2587H601.038L616.504 101.396L630.251 64.2587H641.993L621.754 117.625Z" fill="white"/>
                    <path d="M57.3945 71.7445C41.4471 68.2852 34.3427 66.9315 34.3427 60.7862C34.3427 55.0063 39.1506 52.127 48.7662 52.127C57.2228 52.127 63.4043 55.8228 67.9545 63.0638C68.2979 63.6225 69.0062 63.8159 69.5857 63.5151L87.5292 54.4476C88.1731 54.1253 88.4092 53.3088 88.0443 52.6857C80.5965 39.7721 66.8384 32.7029 48.7233 32.7029C24.9203 32.7029 10.132 44.4347 10.132 63.0853C10.132 82.8962 28.1398 87.9027 44.1086 91.3621C60.0774 94.8215 67.2033 96.1751 67.2033 102.32C67.2033 108.466 62.0091 111.366 51.6423 111.366C42.0696 111.366 34.9652 106.983 30.6725 98.4742C30.3505 97.8511 29.5993 97.5933 28.9769 97.9156L11.0764 106.79C10.4539 107.112 10.1964 107.864 10.5183 108.509C17.6227 122.797 32.1964 130.833 51.6637 130.833C76.454 130.833 91.4355 119.295 91.4355 100.064C91.4355 80.8335 73.3418 75.2469 57.3945 71.7875V71.7445Z" fill="white"/>
                    <path d="M153.551 32.7032C143.377 32.7032 134.384 36.3129 127.924 42.7375C127.516 43.1243 126.85 42.845 126.85 42.2863V1.26785C126.85 0.558781 126.292 0.00012207 125.584 0.00012207H103.133C102.425 0.00012207 101.867 0.558781 101.867 1.26785V128.578C101.867 129.287 102.425 129.845 103.133 129.845H125.584C126.292 129.845 126.85 129.287 126.85 128.578V72.7332C126.85 61.9468 135.114 53.6743 146.253 53.6743C157.393 53.6743 165.463 61.7749 165.463 72.7332V128.578C165.463 129.287 166.021 129.845 166.729 129.845H189.18C189.889 129.845 190.447 129.287 190.447 128.578V72.7332C190.447 49.2695 175.079 32.7246 153.551 32.7246V32.7032Z" fill="white"/>
                    <path d="M235.991 29.0505C223.8 29.0505 212.381 32.7893 204.182 38.1825C203.624 38.5477 203.431 39.2998 203.774 39.8799L213.669 56.7901C214.034 57.3917 214.806 57.6066 215.407 57.2413C221.632 53.4811 228.758 51.5258 236.034 51.5688C255.63 51.5688 270.032 65.4063 270.032 83.6917C270.032 99.2697 258.506 110.808 243.889 110.808C231.977 110.808 223.714 103.868 223.714 94.0698C223.714 88.4618 226.096 83.8636 232.299 80.619C232.943 80.2753 233.179 79.4802 232.793 78.8571L223.456 63.0428C223.156 62.5271 222.512 62.2907 221.932 62.5056C209.419 67.1468 200.641 78.3199 200.641 93.3178C200.641 116.008 218.691 132.94 243.868 132.94C273.273 132.94 294.414 112.549 294.414 83.3049C294.414 51.9556 269.817 29.0505 235.991 29.0505Z" fill="white"/>
                    <path d="M360.069 32.5311C348.714 32.5311 338.584 36.7211 331.179 44.1126C330.771 44.5208 330.106 44.22 330.106 43.6613V34.7658C330.106 34.0567 329.548 33.498 328.839 33.498H306.968C306.26 33.498 305.702 34.0567 305.702 34.7658V161.882C305.702 162.591 306.26 163.15 306.968 163.15H329.419C330.127 163.15 330.685 162.591 330.685 161.882V120.198C330.685 119.639 331.351 119.36 331.758 119.725C339.142 126.601 348.908 130.619 360.09 130.619C386.426 130.619 406.966 109.282 406.966 81.5642C406.966 53.8461 386.404 32.5096 360.09 32.5096L360.069 32.5311ZM355.84 109.089C340.859 109.089 329.505 97.1637 329.505 81.3923C329.505 65.6209 340.837 53.6957 355.84 53.6957C370.843 53.6957 382.155 65.4275 382.155 81.3923C382.155 97.357 370.994 109.089 355.819 109.089H355.84Z" fill="white"/>
                  </svg>
                </button>
              </div>
              <div className="flex items-center gap-3 mt-5 mb-1">
                <div className="flex-1 h-px bg-neutral-200" />
                <span className="text-xs text-neutral-500 font-medium">OR PAY MANUALLY</span>
                <div className="flex-1 h-px bg-neutral-200" />
              </div>
            </div>

            {/* contact */}
            <FormSection title="Contact">
              <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com"
                value={form.email} onChange={e => set("email", e.target.value)} onBlur={() => blurValidate("email")} error={err("email")} />
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" className="accent-black" checked={form.newsletter} onChange={e => set("newsletter", e.target.checked)} />
                <span>Email me with news and offers</span>
              </label>
            </FormSection>

            {/* delivery (address) */}
            <FormSection title="Shipping Address">
              <Input label="Full name" autoComplete="name" placeholder="Jane Smith"
                value={form.name} onChange={e => set("name", e.target.value)} onBlur={() => blurValidate("name")} error={err("name")} />
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-neutral-600">Company <span className="text-neutral-400 font-normal">(optional)</span></label>
                <input type="text" autoComplete="organization" placeholder="Acme Inc." value={form.company || ""} onChange={e => set("company", e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-200 focus:border-neutral-500" />
              </div>
              <Input label="Address" autoComplete="address-line1" placeholder="123 Main St"
                value={form.address} onChange={e => set("address", e.target.value)} onBlur={() => blurValidate("address")} error={err("address")} />
              <Input label="Apt / Suite (optional)" autoComplete="address-line2"
                value={form.apt} onChange={e => set("apt", e.target.value)} />
              <div className="grid grid-cols-3 gap-3">
                <Input label="City" autoComplete="address-level2" className="col-span-1"
                  value={form.city} onChange={e => set("city", e.target.value)} onBlur={() => blurValidate("city")} error={err("city")} />
                <StateSelect value={form.state} onChange={e => set("state", e.target.value)} onBlur={() => blurValidate("state")} error={err("state")} />
                <Input label="ZIP" autoComplete="postal-code" inputMode="numeric"
                  value={form.zip} onChange={e => set("zip", e.target.value.replace(/\D/g,"").slice(0,5))} onBlur={() => blurValidate("zip")} error={err("zip")} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-neutral-600">Phone <span className="text-red-500">*</span></label>
                <input type="tel" autoComplete="tel" required value={form.phone} onChange={e => set("phone", e.target.value)}
                  className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-200 focus:border-neutral-500" />
              </div>

              {/* delivery */}
              {/* shipping methods */}
              <div className="space-y-3 pt-1">
                <h3 className="text-base font-semibold brand-h">Production and Shipping</h3>

                {/* delivery timeline — only after address filled */}
                {addressReady && (() => {
                  const ship = shipById(form.shipMethod);
                  const today = new Date();
                  const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                  const addBiz = (days) => { const d = new Date(today); let added = 0; while (added < days) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) added++; } return d; };
                  const shipStart = addBiz(1);
                  const deliveryEnd = addBiz(1 + ship.days);
                  const steps = [
                    { label: "Production", sub: "Today", icon: "M12 2a10 10 0 110 20A10 10 0 0112 2zm0 5v5l3 3" },
                    { label: "Ships", sub: fmt(shipStart), icon: "M1 3h15v13H1zM16 8h4l3 3v5h-7V8zM5.5 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18.5 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" },
                    { label: "Delivered", sub: fmt(deliveryEnd), icon: "M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" },
                  ];
                  return (
                    <div className="rounded-xl border border-neutral-100 bg-neutral-50 px-5 py-3 my-3">
                      <div className="flex items-start justify-between">
                      {steps.map((s, i) => (
                        <React.Fragment key={i}>
                          <div className="flex flex-col items-center gap-1 min-w-0 flex-1">
                            <div className="grid h-8 w-8 place-items-center rounded-full" style={{ background: i === 0 ? "#EEF1FA" : i === 1 ? "#FDF5EE" : "#EEF7EE", color: i === 0 ? "#121670" : i === 1 ? "#7a4a10" : "#1a6a2a" }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={s.icon} /></svg>
                            </div>
                            <div className="text-center">
                              <div className="text-[12px] font-semibold text-neutral-800">{s.label}</div>
                              <div className="text-[11px] text-neutral-400">{s.sub}</div>
                            </div>
                          </div>
                          {i < steps.length - 1 && (
                            <div className="flex-shrink-0 mt-4" style={{ width: 28 }}>
                              <svg width="28" height="10" viewBox="0 0 28 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <line x1="1" y1="5" x2="20" y2="5" stroke="#d1d5db" strokeWidth="1" strokeLinecap="round"/>
                                <path d="M19.5 2.5L26 5L19.5 7.5Z" fill="#d1d5db" stroke="#d1d5db" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
                              </svg>
                            </div>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                    </div>
                  );
                })()}
                <p className="text-[13px] font-semibold text-neutral-900 mt-2">Delivery dates are estimates and not guaranteed.</p>

                {!(form.name && form.address && form.city && form.state && form.zip) ? (
                  <div className="rounded-xl bg-neutral-100 px-4 py-5 text-center text-sm text-neutral-500">
                    Enter your shipping address to view available shipping methods.
                  </div>
                ) : renderShipGroups("ship")}
              </div>
            </FormSection>
            <FormSection title="Payment">
              <div className="flex gap-3 mb-2">
                {[{ val: "card", label: "Card" }, { val: "paypal", label: "PayPal" }].map(opt => (
                  <label key={opt.val} className={cx("flex flex-1 items-center justify-start gap-2.5 rounded-xl border px-4 py-2.5 cursor-pointer transition text-sm font-medium",
                    form.paymentMethod === opt.val ? "border-neutral-800 bg-neutral-50" : "border-neutral-200 hover:border-neutral-300")}>
                    <input type="radio" name="pay" value={opt.val} checked={form.paymentMethod === opt.val} onChange={() => set("paymentMethod", opt.val)} className="accent-black" />
                    {opt.val === "card" ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span>Card</span>
                        <span className="inline-flex items-center gap-1">
                          {/* Visa */}
                          <svg width="26" height="16" viewBox="0 0 36 24" aria-label="Visa"><rect width="36" height="24" rx="3" fill="#1434CB"/><text x="18" y="16.5" textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="700" fontStyle="italic" fontSize="10" fill="#fff" letterSpacing="0.5">VISA</text></svg>
                          {/* Mastercard */}
                          <svg width="26" height="16" viewBox="0 0 36 24" aria-label="Mastercard"><rect width="36" height="24" rx="3" fill="#fff" stroke="#e6e6e6"/><circle cx="15" cy="12" r="6" fill="#EB001B"/><circle cx="21" cy="12" r="6" fill="#F79E1B" fillOpacity="0.9"/></svg>
                          {/* Amex */}
                          <svg width="26" height="16" viewBox="0 0 36 24" aria-label="Amex"><rect width="36" height="24" rx="3" fill="#1F72CD"/><text x="18" y="15" textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="7" fill="#fff" letterSpacing="0.3">AMEX</text></svg>
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center">
                        <svg width="62" height="16" viewBox="0 0 124 33" aria-label="PayPal" xmlns="http://www.w3.org/2000/svg">
                          <path fill="#253B80" d="M46.211,6.749h-6.839c-0.468,0-0.866,0.34-0.939,0.802l-2.766,17.537c-0.055,0.346,0.213,0.658,0.564,0.658h3.265c0.468,0,0.866-0.34,0.939-0.803l0.746-4.73c0.072-0.463,0.471-0.803,0.938-0.803h2.165c4.505,0,7.105-2.18,7.784-6.5c0.306-1.89,0.013-3.375-0.872-4.415C50.224,7.353,48.5,6.749,46.211,6.749z"/>
                          <path fill="#253B80" d="M66.654,13.075h-3.275c-0.279,0-0.52,0.204-0.563,0.481l-0.145,0.916l-0.229-0.332c-0.709-1.029-2.29-1.373-3.868-1.373c-3.619,0-6.71,2.741-7.312,6.586c-0.313,1.918,0.132,3.752,1.22,5.031c0.998,1.176,2.426,1.666,4.125,1.666c2.916,0,4.533-1.875,4.533-1.875l-0.146,0.91c-0.055,0.348,0.213,0.66,0.562,0.66h2.95c0.469,0,0.865-0.34,0.939-0.803l1.77-11.209C67.271,13.388,67.004,13.075,66.654,13.075z"/>
                          <path fill="#253B80" d="M84.096,13.075h-3.291c-0.314,0-0.609,0.156-0.787,0.417l-4.539,6.686l-1.924-6.425c-0.121-0.402-0.492-0.678-0.912-0.678h-3.234c-0.393,0-0.666,0.384-0.541,0.754l3.625,10.638l-3.408,4.811c-0.268,0.379,0.002,0.9,0.465,0.9h3.287c0.312,0,0.604-0.152,0.781-0.408L84.564,13.97C84.826,13.592,84.557,13.075,84.096,13.075z"/>
                          <path fill="#179BD7" d="M94.992,6.749h-6.84c-0.467,0-0.865,0.34-0.938,0.802l-2.766,17.537c-0.055,0.346,0.213,0.658,0.562,0.658h3.51c0.326,0,0.605-0.238,0.656-0.562l0.785-4.971c0.072-0.463,0.471-0.803,0.938-0.803h2.164c4.506,0,7.105-2.18,7.785-6.5c0.307-1.89,0.012-3.375-0.873-4.415C99.004,7.353,97.281,6.749,94.992,6.749z"/>
                          <path fill="#179BD7" d="M115.434,13.075h-3.273c-0.281,0-0.52,0.204-0.562,0.481l-0.145,0.916l-0.23-0.332c-0.709-1.029-2.289-1.373-3.867-1.373c-3.619,0-6.709,2.741-7.311,6.586c-0.312,1.918,0.131,3.752,1.219,5.031c1,1.176,2.426,1.666,4.125,1.666c2.916,0,4.533-1.875,4.533-1.875l-0.146,0.91c-0.055,0.348,0.213,0.66,0.564,0.66h2.949c0.467,0,0.865-0.34,0.938-0.803l1.771-11.209C116.053,13.388,115.785,13.075,115.434,13.075z"/>
                          <path fill="#179BD7" d="M119.295,7.23l-2.807,17.858c-0.055,0.346,0.213,0.658,0.562,0.658h2.822c0.469,0,0.867-0.34,0.939-0.803l2.768-17.536c0.055-0.346-0.213-0.659-0.562-0.659h-3.16C119.578,6.749,119.338,6.953,119.295,7.23z"/>
                          <path fill="#253B80" d="M7.266,29.154l0.523-3.322l-1.165-0.027H1.061L4.927,1.292C4.939,1.218,4.978,1.149,5.035,1.1c0.057-0.049,0.13-0.076,0.206-0.076h9.38c3.114,0,5.263,0.648,6.385,1.927c0.526,0.6,0.861,1.227,1.023,1.917c0.17,0.724,0.173,1.589,0.007,2.644l-0.012,0.077v0.676l0.526,0.298c0.443,0.235,0.795,0.504,1.065,0.812c0.45,0.513,0.741,1.165,0.864,1.938c0.127,0.795,0.085,1.741-0.123,2.812c-0.24,1.232-0.628,2.305-1.152,3.183c-0.482,0.809-1.096,1.48-1.825,2c-0.696,0.494-1.523,0.869-2.458,1.109c-0.906,0.236-1.939,0.355-3.072,0.355h-0.73c-0.522,0-1.029,0.188-1.427,0.525c-0.399,0.344-0.663,0.814-0.744,1.328l-0.055,0.299l-0.924,5.855l-0.042,0.215c-0.011,0.068-0.03,0.102-0.058,0.125c-0.025,0.021-0.061,0.035-0.096,0.035H7.266z"/>
                          <path fill="#179BD7" d="M23.048,7.667c-0.028,0.179-0.06,0.362-0.096,0.55c-1.237,6.351-5.469,8.545-10.874,8.545H9.326c-0.661,0-1.218,0.48-1.321,1.132L6.596,26.83l-0.399,2.533c-0.067,0.428,0.263,0.814,0.695,0.814h4.881c0.578,0,1.069-0.42,1.16-0.99l0.048-0.248l0.919-5.832l0.059-0.32c0.09-0.572,0.582-0.992,1.16-0.992h0.73c4.729,0,8.431-1.92,9.513-7.476c0.452-2.321,0.218-4.259-0.978-5.622C23.022,8.286,23.573,7.945,23.048,7.667z"/>
                          <path fill="#222D65" d="M21.754,7.151c-0.189-0.055-0.384-0.105-0.584-0.15c-0.201-0.044-0.407-0.083-0.619-0.117c-0.742-0.12-1.555-0.177-2.426-0.177h-7.352c-0.181,0-0.353,0.041-0.507,0.115C9.927,6.985,9.675,7.306,9.614,7.699L8.05,17.605l-0.045,0.289c0.103-0.652,0.66-1.132,1.321-1.132h2.752c5.405,0,9.637-2.195,10.874-8.545c0.037-0.188,0.068-0.371,0.096-0.55c-0.313-0.166-0.652-0.308-1.017-0.429C21.941,7.208,21.848,7.179,21.754,7.151z"/>
                          <path fill="#253B80" d="M9.614,7.699c0.061-0.393,0.313-0.714,0.652-0.876c0.155-0.074,0.326-0.115,0.507-0.115h7.352c0.871,0,1.684,0.057,2.426,0.177c0.212,0.034,0.418,0.073,0.619,0.117c0.2,0.045,0.395,0.095,0.584,0.15c0.094,0.028,0.187,0.057,0.278,0.086c0.365,0.121,0.704,0.264,1.017,0.429c0.368-2.347-0.003-3.945-1.272-5.392C20.378,0.682,17.853,0,14.622,0h-9.38c-0.66,0-1.223,0.48-1.325,1.133L0.01,25.898c-0.077,0.49,0.301,0.932,0.795,0.932h5.791l1.454-9.225L9.614,7.699z"/>
                        </svg>
                      </span>
                    )}
                  </label>
                ))}
              </div>

              {form.paymentMethod === "card" && (
                <div className="space-y-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-neutral-600">Card number</label>
                      <CardTypeIcon type={getCardType(form.cardNum)} />
                    </div>
                    <input ref={cardNumRef} type="text" autoComplete="cc-number" inputMode="numeric" placeholder="1234 5678 9012 3456"
                      value={form.cardNum} onChange={e => handleCardNum(e.target.value)} onBlur={() => blurValidate("cardNum")}
                      className={cx("rounded-lg border px-3 py-2.5 text-sm transition focus:outline-none focus:ring-2",
                        err("cardNum") ? "border-red-400 focus:ring-red-200" : "border-neutral-300 focus:ring-neutral-200 focus:border-neutral-500")} />
                    {err("cardNum") && <p className="text-xs text-red-500">{err("cardNum")}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Expiry" autoComplete="cc-exp" inputMode="numeric" placeholder="MM/YY"
                      ref={cardExpRef} value={form.cardExp} onChange={e => handleCardExp(e.target.value)} onBlur={() => blurValidate("cardExp")} error={err("cardExp")} />
                    <Input label="CVC" autoComplete="cc-csc" inputMode="numeric" placeholder="123"
                      ref={cardCvcRef} value={form.cardCvc} onChange={e => handleCardCvc(e.target.value)} onBlur={() => blurValidate("cardCvc")} error={err("cardCvc")} />
                  </div>
                  <Input label="Name on card" autoComplete="cc-name"
                    ref={cardNameRef} value={form.cardName} onChange={e => set("cardName", e.target.value)} onBlur={() => blurValidate("cardName")} error={err("cardName")} />
                </div>
              )}

              <label className="mt-4 inline-flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" className="accent-black" checked={form.billSame} onChange={e => set("billSame", e.target.checked)} />
                <span>Billing address same as shipping</span>
              </label>

              {!form.billSame && (
                <div className="mt-4 space-y-3 border-t border-neutral-200 pt-4">
                  <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Billing address</p>
                  <Input label="Full name" autoComplete="billing name" value={form.billName} onChange={e => set("billName", e.target.value)} />
                  <Input label="Address" autoComplete="billing address-line1" value={form.billAddress} onChange={e => set("billAddress", e.target.value)} />
                  <Input label="Apt / Suite (optional)" autoComplete="billing address-line2" value={form.billApt} onChange={e => set("billApt", e.target.value)} />
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="City" autoComplete="billing address-level2" value={form.billCity} onChange={e => set("billCity", e.target.value)} />
                    <Input label="State" autoComplete="billing address-level1" value={form.billState} onChange={e => set("billState", e.target.value)} />
                    <Input label="ZIP" autoComplete="billing postal-code" inputMode="numeric" value={form.billZip} onChange={e => set("billZip", e.target.value)} />
                  </div>
                </div>
              )}
            </FormSection>

            {/* mobile place order is a sticky bottom bar (below) */}
            </>
            )} {/* end signedIn conditional */}
          </div>
        </div>

        {/* order summary sidebar — items scroll, footer sticks */}
        <div className="hidden lg:flex w-[460px] flex-col border-l border-[#ececec] bg-neutral-50">
          {/* scrollable items + nudge + promo */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5 scroll-darker">
            {/* bulk nudge */}
            {Math.max(0, BULK_THRESHOLD - p.itemCount) > 0 && (
              <div className="rounded-xl border border-[#DAE2F4] bg-[#f0f3ff] px-4 py-3 text-sm">
                <span className="font-semibold" style={{ color: "#121670" }}>Add {Math.max(0, BULK_THRESHOLD - p.itemCount)} more photo{Math.max(0, BULK_THRESHOLD - p.itemCount) === 1 ? "" : "s"}</span>
                <span className="text-neutral-700"> to unlock {Math.round(BULK_DISCOUNT * 100)}% bulk discount</span>
              </div>
            )}

            {/* items */}
            <div className="space-y-4">
              {localItems.map((it) => {
                const isSquare = it.shape === "Square";
                const isPano = it.shape === "Panoramic";
                // fixed width, height proportional to shape
                const thumbW = 84;
                const thumbH = isPano ? Math.round(84 / (21/9)) : isSquare ? 84 : Math.round(84 * 1.4);
                return (
                <div key={it.id} className="flex gap-3">
                  <div className="relative flex-shrink-0 overflow-hidden" style={{ width: thumbW, height: thumbH, borderRadius: 4, border: "1px solid rgba(0,0,0,0.08)" }}>
                    {it.mode === "collage" && Array.isArray(it.cells) && it.cells.some(c => c && c.url)
                      ? <CollageGrid item={it} />
                      : <img src={it.artwork} alt={it.name} crossOrigin="anonymous" className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{it.name}</div>
                    {summarizeItem && summarizeItem(it).map((line, i) => (
                      <div key={i} className="text-xs text-neutral-500 leading-relaxed">{line}</div>
                    ))}
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="inline-flex items-center gap-0.5 rounded-lg border border-neutral-300 px-0.5">
                        <button onClick={() => it.quantity <= 1 ? setLocalItems(prev => prev.filter(i => i.id !== it.id)) : updateQty(it.id, -1)}
                          className="grid h-6 w-6 place-items-center rounded text-neutral-600 hover:bg-neutral-100 transition text-base leading-none">
                          {(it.quantity || 1) <= 1 ? (
                            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1.5 3.5h11M5.5 3.5V2.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1M3 3.5l.6 7.5a1 1 0 0 0 1 .9h4.8a1 1 0 0 0 1-.9l.6-7.5"/>
                            </svg>
                          ) : "−"}
                        </button>
                        <span className="min-w-[18px] text-center text-xs font-medium">{it.quantity || 1}</span>
                        <button onClick={() => updateQty(it.id, 1)} className="grid h-6 w-6 place-items-center rounded text-neutral-600 hover:bg-neutral-100 transition text-base leading-none">+</button>
                      </div>
                      {onEditItem && (
                        <button onClick={() => onEditItem(it.id)} title="Edit this print" className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-2 h-6 text-xs font-medium text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-100">
                          <Icon kind="edit" className="h-3 w-3" />Edit
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-sm font-semibold flex-shrink-0 flex flex-col items-end gap-2">
                    <span>{money(lineTotal(it))}</span>
                    <button onClick={() => setLocalItems(prev => prev.filter(i => i.id !== it.id))}
                      className="text-neutral-400 hover:text-red-500 transition">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1.5 3.5h11M5.5 3.5V2.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1M3 3.5l.6 7.5a1 1 0 0 0 1 .9h4.8a1 1 0 0 0 1-.9l.6-7.5"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ); })}
            </div>

            {/* greeting card items — added add-ons, listed like products */}
            {greetingCards.length > 0 && (
              <div className="space-y-4">
                {greetingCards.map((c, i) => (
                  <div key={c.id} className="flex gap-3">
                    <div className="relative flex-shrink-0 overflow-hidden ring-1 ring-black/10" style={{ width: 84, height: 118, borderRadius: 4 }}>
                      {window.GreetingCardFace ? <window.GreetingCardFace card={c} editable={false} scale={84/360} /> : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{c.name} card</div>
                      <div className="truncate text-xs text-neutral-500 leading-relaxed">“{greetingCardSummary(c)}”</div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="inline-flex items-center gap-0.5 rounded-lg border border-neutral-300 px-0.5">
                          <button onClick={() => (c.quantity || 1) <= 1 ? removeCard(i) : updateCardQty(i, -1)} className="grid h-6 w-6 place-items-center rounded text-neutral-600 hover:bg-neutral-100 transition text-base leading-none">
                            {(c.quantity || 1) <= 1 ? <Icon kind="trash" className="h-3.5 w-3.5" /> : "−"}
                          </button>
                          <span className="min-w-[18px] text-center text-xs font-medium">{c.quantity || 1}</span>
                          <button onClick={() => updateCardQty(i, 1)} className="grid h-6 w-6 place-items-center rounded text-neutral-600 hover:bg-neutral-100 transition text-base leading-none">+</button>
                        </div>
                        <button onClick={() => editCard(i)} className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-2 h-6 text-xs font-medium text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-100">
                          <Icon kind="edit" className="h-3 w-3" />Edit
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-semibold flex-shrink-0 flex flex-col items-end gap-2">
                      <span>{money((c.price || GREETING_CARD_PRICE) * (c.quantity || 1))}</span>
                      <button onClick={() => removeCard(i)} className="text-neutral-400 hover:text-red-500 transition">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1.5 3.5h11M5.5 3.5V2.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1M3 3.5l.6 7.5a1 1 0 0 0 1 .9h4.8a1 1 0 0 0 1-.9l.6-7.5"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* promo code — removed, now in footer */}
          </div>

          {/* sticky footer — promo + totals + CTA */}
          <div className="border-t border-neutral-200 bg-neutral-50 px-6 pb-6 pt-4 space-y-3">
            {/* add-ons — promo code + greeting card, always visible above the totals */}
            {!promoOpen ? (
              <div className="flex items-center gap-2.5 text-[13px] font-medium">
                <button type="button" onClick={() => setPromoOpen(true)}
                  className="text-neutral-500 hover:text-neutral-800 transition">+ Promo code</button>
                <span className="text-neutral-300">·</span>
                <button type="button" onClick={() => { setEditingCardIdx(null); setCardDrawerOpen(true); }}
                  className="text-neutral-500 hover:text-neutral-800 transition">+ Greeting card</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input type="text" autoFocus placeholder="Enter code" className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-200" />
                <button className="px-3 py-2 text-sm font-medium border border-neutral-300 rounded-lg hover:bg-neutral-50 transition">Apply</button>
                <button type="button" onClick={() => setPromoOpen(false)} aria-label="Close promo" className="grid w-9 shrink-0 place-items-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"><Icon kind="close" className="h-4 w-4" /></button>
              </div>
            )}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>{greetingCards.length > 0 ? `Metal prints (${p.itemCount})` : `Subtotal (${p.itemCount} item${p.itemCount === 1 ? "" : "s"})`}</span>
                <span>{money(p.subtotal)}</span>
              </div>
              {p.discount > 0 && (
                <div className="flex justify-between font-medium" style={{ color: "#121670" }}>
                  <span>1st-time discount</span><span>−{money(p.discount)}</span>
                </div>
              )}
              {p.bulkDiscount > 0 && (
                <div className="flex justify-between font-medium" style={{ color: "#121670" }}>
                  <span>Bulk discount</span><span>−{money(p.bulkDiscount)}</span>
                </div>
              )}
              {greetingCards.length > 0 && (
                <div className="flex justify-between text-neutral-600">
                  <span>Greeting card{greetingCardCount === 1 ? "" : "s"} ({greetingCardCount})</span>
                  <span>{money(p.greetingCardsTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                <span>{p.shipping > 0 ? money(p.shipping) : <span className="text-green-700 font-medium">Free</span>}</span>
              </div>
              {/* white label add-on — one compact line */}
              <label className="flex cursor-pointer items-center gap-2.5 border-t border-neutral-100 pt-2.5 text-sm text-neutral-600">
                <input type="checkbox" checked={form.whiteLabel} onChange={() => set("whiteLabel", !form.whiteLabel)}
                  className="h-4 w-4 rounded accent-black cursor-pointer" />
                <span className="flex-1">Remove Aluminyze branding</span>
                <span className="font-medium text-neutral-800">+$1.00</span>
              </label>
              <div className="flex items-baseline justify-between border-t border-neutral-200 pt-2 font-semibold text-base">
                <span>Total</span>
                <span style={{ color: "#121670" }}>{money(p.total)}</span>
              </div>
            </div>
            <ActionButton onClick={handleSubmit} disabled={loading} className="w-full">
              <span className="inline-flex items-center gap-2">
                {loading ? "Placing order…" : "Place order"}
                {!loading && <Icon kind="arrow" className="h-4 w-4" />}
              </span>
            </ActionButton>
          </div>
        </div>
      </div>

      {/* mobile sticky place order */}
      <div className="lg:hidden border-t border-neutral-200 bg-white px-4 pt-4 pb-7" style={{ paddingBottom: "max(28px, calc(env(safe-area-inset-bottom) + 12px))" }}>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-neutral-600">Total</span>
          <span className="font-semibold" style={{ color: "#121670" }}>{money(p.total)}</span>
        </div>
        <ActionButton onClick={handleSubmit} disabled={loading} className="w-full">
          <span className="inline-flex items-center gap-2">
            {loading ? "Placing order…" : `Place order · ${money(p.total)}`}
            {!loading && <Icon kind="arrow" className="h-4 w-4" />}
          </span>
        </ActionButton>
      </div>

      {window.GreetingCardDrawer && (
        <window.GreetingCardDrawer
          open={cardDrawerOpen}
          initial={editingCardIdx != null ? greetingCards[editingCardIdx] : null}
          library={library || []}
          onSave={saveCard}
          onClose={() => { setCardDrawerOpen(false); setEditingCardIdx(null); }} />
      )}
    </div>
  );
}

/* ── Order Confirmation ── */
function OrderConfirmed({ order, onClose }) {
  const orderNum = (order && order.orderNum) || "ALZ-000000";
  const items = (order && order.items) || [];
  const ship = order && order.shipMethod ? shipById(order.shipMethod) : shipById("standard-0");
  const arriveBy = bizDate(ship.days);
  const steps = [
    { t: "Order received", d: "We've got your order and payment.", done: true },
    { t: "In production", d: "Your prints are made to order — 3–5 business days.", done: false },
    { t: "Shipped", d: `${ship.carrier} · tracking sent to your email.`, done: false },
  ];
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
      <header className="flex items-center border-b border-[#e8e8e8] bg-white px-4 py-3 lg:px-6 lg:py-3.5">
        <Wordmark className="h-5" />
      </header>
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center px-6 py-12 text-center">
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full mb-6 anim-pop" style={{ background: "#DAE2F4" }}>
          <Icon kind="check" className="h-10 w-10" style={{ color: "#121670" }} />
        </div>
        <h1 className="text-3xl font-semibold brand-h mb-2">Order confirmed!</h1>
        <p className="text-neutral-600 mb-1">Thanks — your prints are on the way to being made.</p>
        <p className="text-sm text-neutral-500 mb-7">Order <span className="font-semibold text-neutral-700">{orderNum}</span> · Confirmation sent to {(order && order.email) || "your email"}</p>

        {/* estimated delivery callout */}
        <div className="w-full rounded-2xl px-5 py-4 mb-7 flex items-center gap-3 text-left" style={{ background: "#F7E9D8" }}>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white" style={{ color: "#121670" }}>
            <Icon kind="truck" className="h-5 w-5" />
          </span>
          <div>
            <div className="text-[13px] text-neutral-600">Estimated arrival</div>
            <div className="text-base font-semibold" style={{ color: "#121670" }}>{arriveBy} · {ship.carrier} {ship.name}</div>
          </div>
        </div>

        

        {/* what happens next */}
        <div className="w-full mb-7 text-left">
          <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-4">What happens next</div>
          <div className="space-y-0">
            {steps.map((s, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full text-white", s.done ? "" : "bg-neutral-200")} style={s.done ? { background: "#121670" } : null}>
                    {s.done ? <Icon kind="check" className="h-3.5 w-3.5" /> : <span className="text-[12px] font-bold text-neutral-500">{i + 1}</span>}
                  </span>
                  {i < steps.length - 1 && <span className="w-px flex-1 bg-neutral-200 my-1" style={{ minHeight: 22 }}></span>}
                </div>
                <div className="pb-5">
                  <div className="text-sm font-semibold text-neutral-900">{s.t}</div>
                  <div className="text-[13px] text-neutral-500 leading-relaxed">{s.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* items with full specs */}
        {items.length > 0 && (
          <div className="w-full rounded-2xl border border-neutral-200 bg-white p-5 mb-4 space-y-4 text-left">
            <div className="text-sm font-semibold text-neutral-800">{items.length} print{items.length === 1 ? "" : "s"} ordered</div>
            {items.map((it, idx) => {
              const isSquare = it.shape === "Square";
              const isPano = it.shape === "Panoramic";
              const thumbW = isPano ? 90 : isSquare ? 60 : 52;
              const thumbH = isPano ? 32 : isSquare ? 60 : 74;
              return (
                <div key={it.id || idx} className={cx("flex gap-3", idx > 0 ? "border-t border-neutral-100 pt-4" : "")}>
                  <div className="relative flex-shrink-0 overflow-hidden rounded-sm" style={{ width: thumbW, height: thumbH, border: "1px solid rgba(0,0,0,0.08)" }}>
                    {it.mode === "collage" && Array.isArray(it.cells) && it.cells.some(c => c && c.url)
                      ? <CollageGrid item={it} />
                      : <img src={it.artwork} alt={it.name} crossOrigin="anonymous" className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{it.name}</div>
                    {summarizeItem && summarizeItem(it).map((line, i) => (
                      <div key={i} className="text-[12px] text-neutral-500 leading-relaxed">{line}</div>
                    ))}
                    {(it.quantity || 1) > 1 && <div className="text-[12px] text-neutral-500">Qty: {it.quantity}</div>}
                  </div>
                  <div className="text-sm font-semibold flex-shrink-0" style={{ color: "#121670" }}>{money(lineTotal(it))}</div>
                </div>
              );
            })}
            {Array.isArray(order && order.greetingCards) && order.greetingCards.length > 0 && order.greetingCards.map((c, idx) => (
              <div key={c.id || ("gc"+idx)} className="flex gap-3 border-t border-neutral-100 pt-4">
                <div className="overflow-hidden rounded-sm ring-1 ring-black/10" style={{ width: 44, height: 60 }}>
                  {window.GreetingCardFace ? <window.GreetingCardFace card={c} editable={false} scale={0.28} /> : null}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold">{c.name} greeting card{(c.quantity || 1) > 1 ? ` \u00d7 ${c.quantity}` : ""}</div>
                  <div className="text-[12px] text-neutral-500 leading-relaxed">“{greetingCardSummary(c)}”</div>
                </div>
                <div className="text-sm font-semibold flex-shrink-0" style={{ color: "#121670" }}>{money((c.price || GREETING_CARD_PRICE) * (c.quantity || 1))}</div>
              </div>
            ))}
          </div>
        )}

        {/* summary */}
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 w-full space-y-3 mb-8 text-sm text-left">
          <div className="flex justify-between"><span className="text-neutral-600">Shipping to</span><span className="font-medium text-right max-w-[200px] truncate">{(order && order.name)}, {(order && order.city)}</span></div>
          <div className="flex justify-between"><span className="text-neutral-600">Delivery</span><span className="font-medium text-right max-w-[200px]">{ship.carrier} — {ship.name}</span></div>
          <div className="flex justify-between border-t border-neutral-200 pt-3"><span className="font-semibold">Total paid</span><span className="font-semibold" style={{ color: "#121670" }}>{money((order && order.total) || 0)}</span></div>
        </div>

        <div className="w-full space-y-2.5">
          <ActionButton onClick={onClose} className="w-full">
            <span className="inline-flex items-center gap-2"><Icon kind="plus" className="h-4 w-4" />Create another print</span>
          </ActionButton>
          <button type="button" onClick={onClose} className="w-full rounded-xl border border-neutral-300 py-3 text-sm font-medium text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-50">
            Track your order
          </button>
        </div>
        <p className="mt-5 text-[12px] text-neutral-400">Questions? Email support@aluminyze.com</p>
      </div>
    </div>
  );
}

Object.assign(window, { CheckoutFlow, CartView, OrderConfirmed, pricing, ReviewSidebar });
