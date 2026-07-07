const { Icon, ActionButton, TextInput, Field, cx, money, pricing } = window;

function CheckoutFlow({ items, onClose, onConfirm }) {
  const [form, setForm] = React.useState({
    email: "", newsletter: true,
    first: "", last: "", company: "", address: "", apt: "", city: "", state: "", zip: "", phone: "",
    shipMethod: "standard",
    cardNum: "", cardExp: "", cardCvc: "", cardName: "", billSame: true, paymentMethod: "card",
    saveInfo: false,
  });
  const [errors, setErrors] = React.useState({});
  const [submitted, setSubmitted] = React.useState(false);
  const p = pricing(items, form.shipMethod === "express" ? 12.95 : form.shipMethod === "overnight" ? 29.95 : 0);

  const show = (field) => errors[field] ? errors[field] : null;
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const setCheck = (field) => (e) => setForm({ ...form, [field]: e.target.checked });

  const validate = () => {
    const errs = {};
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Valid email required";
    if (!form.first) errs.first = "First name required";
    if (!form.last) errs.last = "Last name required";
    if (!form.address) errs.address = "Address required";
    if (!form.city) errs.city = "City required";
    if (!form.state) errs.state = "State required";
    if (!form.zip) errs.zip = "ZIP code required";
    if (form.paymentMethod === "card") {
      if (!form.cardNum || form.cardNum.replace(/\D/g, "").length < 13) errs.cardNum = "Valid card number required";
      if (!form.cardExp || !/^\d{2}\/\d{2}$/.test(form.cardExp)) errs.cardExp = "MM/YY required";
      if (!form.cardCvc || form.cardCvc.length < 3) errs.cardCvc = "CVC required";
      if (!form.cardName) errs.cardName = "Cardholder name required";
    }
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return <OrderConfirmation order={{ email: form.email, id: "ALZ-" + Math.random().toString().slice(2, 8).toUpperCase() }} />;
  }

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-white">
      {/* header with back */}
      <div className="flex items-center gap-3 border-b border-neutral-200 px-6 py-4">
        <button type="button" onClick={onClose} className="rounded-full p-2 text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900">
          <Icon kind="arrow" className="h-5 w-5" style={{ transform: "scaleX(-1)" }} />
        </button>
        <h1 className="text-xl font-semibold brand-h">Checkout</h1>
      </div>

      {/* single-page form */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-8 px-6 py-8 max-w-2xl">
          {/* Contact */}
          <div>
            <h2 className="text-lg font-semibold brand-h mb-4">Contact</h2>
            <Field label="Email" error={show("email")}>
              <TextInput value={form.email} onChange={set("email")} placeholder="you@email.com" type="email" invalid={!!show("email")} autoComplete="email" />
            </Field>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.newsletter} onChange={setCheck("newsletter")} />
              <span>Keep me updated on new finishes and offers</span>
            </label>
          </div>

          {/* Shipping */}
          <div>
            <h2 className="text-lg font-semibold brand-h mb-4">Shipping address</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <Field label="First name" error={show("first")}>
                <TextInput value={form.first} onChange={set("first")} placeholder="Alex" invalid={!!show("first")} autoComplete="given-name" />
              </Field>
              <Field label="Last name" error={show("last")}>
                <TextInput value={form.last} onChange={set("last")} placeholder="Smith" invalid={!!show("last")} autoComplete="family-name" />
              </Field>
            </div>
            <Field label="Company (optional)" error={show("company")}>
              <TextInput value={form.company} onChange={set("company")} placeholder="Acme Inc." autoComplete="organization" />
            </Field>
            <Field label="Address" error={show("address")}>
              <TextInput value={form.address} onChange={set("address")} placeholder="123 Main St" invalid={!!show("address")} autoComplete="street-address" />
            </Field>
            <Field label="Apt, suite, etc. (optional)" error={show("apt")}>
              <TextInput value={form.apt} onChange={set("apt")} placeholder="#42" />
            </Field>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <Field label="City" error={show("city")}>
                <TextInput value={form.city} onChange={set("city")} placeholder="Portland" invalid={!!show("city")} autoComplete="address-level2" />
              </Field>
              <Field label="State" error={show("state")}>
                <TextInput value={form.state} onChange={set("state")} placeholder="OR" invalid={!!show("state")} autoComplete="address-level1" />
              </Field>
            </div>
            <Field label="ZIP code" error={show("zip")}>
              <TextInput value={form.zip} onChange={set("zip")} placeholder="97204" invalid={!!show("zip")} autoComplete="postal-code" />
            </Field>
            <Field label="Phone (optional)" error={show("phone")}>
              <TextInput value={form.phone} onChange={set("phone")} placeholder="+1 (555) 123-4567" autoComplete="tel" />
            </Field>

            <h3 className="text-sm font-semibold mt-6 mb-3">Delivery</h3>
            <div className="space-y-2">
              {[
                { id: "standard", label: "Standard (5–7 business days)", price: 0 },
                { id: "express", label: "Express (2–3 business days)", price: 12.95 },
                { id: "overnight", label: "Overnight", price: 29.95 },
              ].map((m) => (
                <label key={m.id} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer" style={{ borderColor: form.shipMethod === m.id ? "#121670" : "#e5e5e5", background: form.shipMethod === m.id ? "#DAE2F4" : "white" }}>
                  <input type="radio" name="ship" value={m.id} checked={form.shipMethod === m.id} onChange={set("shipMethod")} />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{m.label}</div>
                  </div>
                  <div className="text-sm font-medium">{m.price > 0 ? `+${money(m.price)}` : "Free"}</div>
                </label>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-lg font-semibold brand-h">Payment</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-2.5 py-1 text-[12px] font-medium text-accent"><Icon kind="lock" className="h-3.5 w-3.5" />Encrypted</span>
            </div>

            <div className="mb-4">
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer" style={{ borderColor: form.paymentMethod === "card" ? "#121670" : "#e5e5e5", background: form.paymentMethod === "card" ? "#DAE2F4" : "white" }}>
                <input type="radio" name="pay" value="card" checked={form.paymentMethod === "card"} onChange={set("paymentMethod")} />
                <span className="text-sm font-medium">Credit / Debit card</span>
              </label>
            </div>

            {form.paymentMethod === "card" && (
              <div className="space-y-4">
                <Field label="Card number" error={show("cardNum")}>
                  <TextInput value={form.cardNum} onChange={set("cardNum")} placeholder="4242 4242 4242 4242" invalid={!!show("cardNum")} />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Expiry (MM/YY)" error={show("cardExp")}>
                    <TextInput value={form.cardExp} onChange={set("cardExp")} placeholder="12/25" invalid={!!show("cardExp")} />
                  </Field>
                  <Field label="CVC" error={show("cardCvc")}>
                    <TextInput value={form.cardCvc} onChange={set("cardCvc")} placeholder="123" invalid={!!show("cardCvc")} type="password" />
                  </Field>
                </div>
                <Field label="Cardholder name" error={show("cardName")}>
                  <TextInput value={form.cardName} onChange={set("cardName")} placeholder="Alex Smith" invalid={!!show("cardName")} />
                </Field>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.billSame} onChange={setCheck("billSame")} />
                  <span>Billing address same as shipping</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.saveInfo} onChange={setCheck("saveInfo")} />
                  <span>Save this information for next time</span>
                </label>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* footer with totals + submit */}
      <div className="border-t border-neutral-200 bg-white px-6 py-6 space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{money(p.subtotal)}</span></div>
          {p.discount > 0 && <div className="flex justify-between text-accent font-medium"><span>First-time discount</span><span className="tabular-nums">−{money(p.discount)}</span></div>}
          {p.bulkDiscount > 0 && <div className="flex justify-between text-accent font-medium"><span>Bulk discount</span><span className="tabular-nums">−{money(p.bulkDiscount)}</span></div>}
          <div className="flex justify-between"><span>Shipping</span><span className="tabular-nums">{money(p.shipping)}</span></div>
          <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span className="tabular-nums">{money(p.total)}</span></div>
        </div>
        <ActionButton onClick={handleSubmit} className="w-full">
          Place order · {money(p.total)}
        </ActionButton>
      </div>
    </div>
  );
}

Object.assign(window, { CheckoutFlow });
