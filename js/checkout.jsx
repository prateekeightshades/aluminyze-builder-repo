/* ====== checkout.jsx — single-page form + order summary
========================================================================== */
const { cx, money, Icon, ActionButton, Wordmark, Field, TextInput, PrintFrame,
        unitPrice, lineTotal, FIRST_TIME_DISCOUNT, BULK_DISCOUNT, BULK_THRESHOLD } = window;

function pricing(items, shippingCost = 0) {
  const subtotal = items.reduce((s, it) => s + lineTotal(it), 0);
  const itemCount = items.reduce((s, it) => s + it.quantity, 0);
  const firstTime = subtotal * FIRST_TIME_DISCOUNT;
  const bulkQualified = itemCount >= BULK_THRESHOLD;
  const bulk = bulkQualified ? subtotal * BULK_DISCOUNT : 0;
  const total = Math.max(0, subtotal - firstTime - bulk + shippingCost);
  return { subtotal, itemCount, firstTime, bulk, bulkQualified, shippingCost, total, remainingToBulk: Math.max(0, BULK_THRESHOLD - itemCount) };
}

function Row({ label, value, accent, strong }) {
  return (
    <div className={cx("flex items-center justify-between", strong ? "text-[17px] font-semibold" : "text-sm")}>
      <span className={strong ? "" : "text-neutral-600"}>{label}</span>
      <span className={cx("tabular-nums", accent ? "font-medium text-accent" : strong ? "" : "text-neutral-800")}>{value}</span>
    </div>
  );
}

function OrderSummary({ items, p }) {
  return (
    <div className="space-y-4 rounded-xl border border-neutral-200 bg-neutral-50 p-6">
      <h3 className="text-sm font-semibold brand-h">Order summary</h3>
      <div className="max-h-[240px] space-y-2 overflow-auto pr-2">
        {items.map((it) => (
          <div key={it.id} className="flex items-center gap-3 text-sm">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg ring-1 ring-black/10">
              <img src={it.artwork} alt="" crossOrigin="anonymous" className="h-full w-full object-cover" style={{ transform: `translate(${it.cropX / 4}px, ${it.cropY / 4}px) scale(${it.zoom})` }} />
              {it.quantity > 1 ? <div className="absolute -right-1 -top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">{it.quantity}</div> : null}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{it.name}</div>
              <div className="truncate text-[11px] text-neutral-600">{it.size ? `${it.size.replace("×", " × ")}″` : ""}</div>
            </div>
            <div className="text-sm font-medium tabular-nums">{money(lineTotal(it))}</div>
          </div>
        ))}
      </div>
      <div className="space-y-2 border-t border-neutral-300 pt-4">
        <Row label="Subtotal" value={money(p.subtotal)} />
        {p.firstTime > 0 ? <Row label="First-time −10%" value={`−${money(p.firstTime)}`} accent /> : null}
        {p.bulk > 0 ? <Row label="10+ items −8%" value={`−${money(p.bulk)}`} accent /> : null}
        <Row label="Shipping" value={p.shippingCost ? money(p.shippingCost) : "Free"} />
        <Row label="Total" value={money(p.total)} strong />
      </div>
    </div>
  );
}

function ContactSection({ form, set, setCheck, show }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold brand-h">Contact</h2>
      <Field label="Email" error={show("email")}>
        <TextInput value={form.email} onChange={set("email")} placeholder="you@example.com" type="email" invalid={!!show("email")} />
      </Field>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={form.newsletter} onChange={setCheck("newsletter")} className="w-4 h-4 rounded border-neutral-300" />
        <span className="text-sm">Send me updates and offers</span>
      </label>
    </div>
  );
}

function ShippingSection({ form, set, show }) {
  const SHIP_METHODS = [
    { id: "standard", name: "Standard (5–7 business days)", cost: 0 },
    { id: "express", name: "Express (2–3 business days)", cost: 12.95 },
    { id: "overnight", name: "Overnight", cost: 29.95 },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold brand-h">Shipping address</h2>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Field label="First name" error={show("first")}>
            <TextInput value={form.first} onChange={set("first")} placeholder="Alex" invalid={!!show("first")} />
          </Field>
          <Field label="Last name" error={show("last")}>
            <TextInput value={form.last} onChange={set("last")} placeholder="Smith" invalid={!!show("last")} />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Company (optional)">
            <TextInput value={form.company} onChange={set("company")} placeholder="" />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Address" error={show("address")}>
            <TextInput value={form.address} onChange={set("address")} placeholder="123 Main St" invalid={!!show("address")} />
          </Field>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Field label="City" error={show("city")}>
            <TextInput value={form.city} onChange={set("city")} placeholder="San Francisco" invalid={!!show("city")} />
          </Field>
          <Field label="State" error={show("state")}>
            <TextInput value={form.state} onChange={set("state")} placeholder="CA" invalid={!!show("state")} maxLength="2" />
          </Field>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Field label="ZIP code" error={show("zip")}>
            <TextInput value={form.zip} onChange={set("zip")} placeholder="94105" invalid={!!show("zip")} />
          </Field>
          <Field label="Phone">
            <TextInput value={form.phone} onChange={set("phone")} placeholder="(555) 000-0000" />
          </Field>
        </div>
      </div>
      <div>
        <h3 className="text-sm font-semibold mb-3">Delivery method</h3>
        <div className="space-y-2">
          {SHIP_METHODS.map((m) => (
            <label key={m.id} className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border transition" style={{ borderColor: form.shipMethod === m.id ? "#121670" : "#e5e7eb", backgroundColor: form.shipMethod === m.id ? "#f0f3ff" : "white" }}>
              <input type="radio" name="shipMethod" value={m.id} checked={form.shipMethod === m.id} onChange={set("shipMethod")} className="w-4 h-4" />
              <div className="flex-1">
                <div className="text-sm font-medium">{m.name}</div>
                {m.cost > 0 ? <div className="text-xs text-neutral-600">+{money(m.cost)}</div> : <div className="text-xs text-neutral-600">Free</div>}
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function PaymentSection({ form, set, setCheck, show }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold brand-h">Payment method</h2>
        <div className="mt-4 space-y-3">
          {[
            { id: "card", name: "Credit or debit card", icon: "lock" },
            { id: "paypal", name: "PayPal", icon: "link" },
            { id: "apple", name: "Apple Pay", icon: "link" },
          ].map((m) => (
            <label key={m.id} className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border transition" style={{ borderColor: form.paymentMethod === m.id ? "#121670" : "#e5e7eb", backgroundColor: form.paymentMethod === m.id ? "#f0f3ff" : "white" }}>
              <input type="radio" name="paymentMethod" value={m.id} checked={form.paymentMethod === m.id} onChange={set("paymentMethod")} className="w-4 h-4" />
              <Icon kind={m.icon} className="h-4 w-4 text-neutral-600" />
              <span className="text-sm font-medium">{m.name}</span>
            </label>
          ))}
        </div>
      </div>

      {form.paymentMethod === "card" && (
        <div>
          <h3 className="text-sm font-semibold mb-4">Card details</h3>
          <Field label="Name on card" error={show("cardName")}>
            <TextInput value={form.cardName} onChange={set("cardName")} placeholder="Alex Smith" invalid={!!show("cardName")} />
          </Field>
          <div className="mt-4">
            <Field label="Card number" error={show("cardNum")}>
              <TextInput value={form.cardNum} onChange={set("cardNum")} placeholder="4242 4242 4242 4242" invalid={!!show("cardNum")} />
            </Field>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <Field label="Expiry (MM/YY)" error={show("cardExp")}>
              <TextInput value={form.cardExp} onChange={set("cardExp")} placeholder="12/25" invalid={!!show("cardExp")} />
            </Field>
            <Field label="CVC" error={show("cardCvc")}>
              <TextInput value={form.cardCvc} onChange={set("cardCvc")} placeholder="123" invalid={!!show("cardCvc")} type="password" />
            </Field>
          </div>
        </div>
      )}

      <div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={form.billSame} onChange={setCheck("billSame")} className="mt-1 w-4 h-4 rounded border-neutral-300" />
          <span className="text-sm">Billing address same as shipping</span>
        </label>
      </div>
    </div>
  );
}

function CheckoutFlow({ items, onClose, onConfirm }) {
  const [form, setForm] = React.useState({
    email: "", newsletter: true,
    first: "", last: "", company: "", address: "", apt: "", city: "", state: "", zip: "", phone: "",
    shipMethod: "standard",
    cardNum: "", cardExp: "", cardCvc: "", cardName: "", billSame: true, paymentMethod: "card",
    saveInfo: false,
  });
  const [errors, setErrors] = React.useState({});
  const p = window.pricing ? window.pricing(items, form.shipMethod === "express" ? 12.95 : form.shipMethod === "overnight" ? 29.95 : 0) : { subtotal: 0, discount: 0, bulkDiscount: 0, shipping: 0, total: 0 };

  const show = (field) => errors[field] ? errors[field] : null;
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const setCheck = (field) => (e) => setForm({ ...form, [field]: e.target.checked });

  const validate = () => {
    const errs = {};
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Valid email required";
    if (step === "shipping") {
      if (!form.first) errs.first = "First name required";
      if (!form.last) errs.last = "Last name required";
      if (!form.address) errs.address = "Address required";
      if (!form.city) errs.city = "City required";
      if (!form.state) errs.state = "State required";
      if (!form.zip) errs.zip = "ZIP code required";
    }
    if (step === "payment") {
      if (form.paymentMethod === "card") {
        if (!form.cardNum || form.cardNum.replace(/\D/g, "").length < 13) errs.cardNum = "Valid card number required";
        if (!form.cardExp || !/^\d{2}\/\d{2}$/.test(form.cardExp)) errs.cardExp = "MM/YY required";
        if (!form.cardCvc || form.cardCvc.length < 3) errs.cardCvc = "CVC required";
        if (!form.cardName) errs.cardName = "Name on card required";
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (validate()) {
      if (step === "contact") setStep("shipping");
      else if (step === "shipping") setStep("payment");
      else if (step === "payment") {
        onConfirm({
          ...form,
          items,
          orderNum: "ALZ-" + Math.random().toString(36).substr(2, 6).toUpperCase(),
        });
      }
    }
  };

  const stepList = [
    { key: "contact", label: "Contact", num: 1 },
    { key: "shipping", label: "Shipping", num: 2 },
    { key: "payment", label: "Payment", num: 3 },
  ];
  const stepIndex = { contact: 0, shipping: 1, payment: 2 };

  return (
    <div className="min-h-screen bg-white">
      {/* Header + step indicator */}
      <div className="border-b border-neutral-200 bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <Wordmark className="h-5" />
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 transition">
            <Icon kind="close" className="h-5 w-5" />
          </button>
        </div>
        <div className="max-w-7xl mx-auto px-6 pb-6 flex items-center gap-4">
          {stepList.map((s, i) => (
            <React.Fragment key={s.key}>
              <div className={cx("flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold transition", stepIndex[step] >= i ? "bg-ink text-white" : "bg-neutral-200 text-neutral-600")}>
                {stepIndex[step] > i ? <Icon kind="check" className="h-4 w-4" /> : s.num}
              </div>
              <span className={cx("text-sm font-medium transition", stepIndex[step] >= i ? "text-ink" : "text-neutral-400")}>{s.label}</span>
              {i < stepList.length - 1 ? <div className={cx("flex-1 h-px transition", stepIndex[step] > i ? "bg-ink" : "bg-neutral-200")} /> : null}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Main layout */}
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form (left) */}
        <div className="lg:col-span-2 space-y-8">
          {step === "contact" && <ContactSection form={form} set={set} setCheck={setCheck} show={show} />}
          {step === "shipping" && <ShippingSection form={form} set={set} show={show} />}
          {step === "payment" && <PaymentSection form={form} set={set} setCheck={setCheck} show={show} />}

          <div className="flex gap-3 pt-4 border-t border-neutral-200">
            {step !== "contact" && (
              <button onClick={() => step === "shipping" ? setStep("contact") : setStep("shipping")} className="flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-3 font-semibold transition hover:bg-neutral-50">
                Back
              </button>
            )}
            <button onClick={next} className="flex-1 rounded-lg bg-ink text-white px-4 py-3 font-semibold transition hover:bg-neutral-800">
              {step === "payment" ? "Place order" : "Continue"}
            </button>
          </div>
        </div>

        {/* Order summary (right, sticky on desktop) */}
        <div className="lg:sticky lg:top-32 h-fit">
          <OrderSummary items={items} p={p} />
        </div>
      </div>
    </div>
  );
}

function OrderConfirmation({ order, onClose }) {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent text-white shadow-lg shadow-[#121670]/25 mb-6">
        <Icon kind="check" className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-semibold brand-h">Order confirmed</h1>
      <p className="mt-2 text-neutral-600">Order number: <b className="text-neutral-900">{order.orderNum}</b></p>
      <p className="mt-1 text-neutral-600">A receipt has been sent to <b className="text-neutral-900">{order.email}</b>.</p>
      <button onClick={onClose} className="mt-8 rounded-lg bg-ink text-white px-6 py-3 font-semibold transition hover:bg-neutral-800">
        Continue shopping
      </button>
    </div>
  );
}

Object.assign(window, { CheckoutFlow, OrderConfirmation });
