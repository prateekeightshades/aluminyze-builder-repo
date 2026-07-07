/* ===========================================================================
   primitives.jsx — shared UI atoms
=========================================================================== */
const { cx } = window;

function Icon({ kind, className = "h-5 w-5", style }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", className, style };
  switch (kind) {
    case "upload": return <svg {...p}><path d="M12 15V4" /><path d="M8 8l4-4 4 4" /><path d="M5 14v4a2 2 0 002 2h10a2 2 0 002-2v-4" /></svg>;
    case "bag": return <svg {...p}><path d="M6 8h12l-1 11a2 2 0 01-2 2H9a2 2 0 01-2-2L6 8z" /><path d="M9 8a3 3 0 016 0" /></svg>;
    case "trash": return <svg {...p}><path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="M6 7l1 12a1 1 0 001 1h8a1 1 0 001-1l1-12" /><path d="M9 7V4h6v3" /></svg>;
    case "close": return <svg {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>;
    case "plus": return <svg {...p} strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>;
    case "crop": return <svg {...p}><path d="M6 2v16h16" /><path d="M2 6h16v16" /></svg>;
    case "edit": return <svg {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4 12.5-12.5z" /></svg>;
    case "truck": return <svg {...p}><path d="M1 4h14v11H1z" /><path d="M15 8h4l3 3v4h-7" /><circle cx="6" cy="18" r="1.6" /><circle cx="17.5" cy="18" r="1.6" /></svg>;
    case "cube": return <svg {...p}><path d="M12 2l9 5v10l-9 5-9-5V7l9-5z" /><path d="M12 12l9-5M12 12v10M12 12L3 7" /></svg>;
    case "check": return <svg {...p} strokeWidth="2.4"><path d="M5 13l4 4L19 7" /></svg>;
    case "arrow": return <svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
    case "back": return <svg {...p}><path d="M19 12H5M11 18l-6-6 6-6" /></svg>;
    case "lock": return <svg {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>;
    case "spark": return <svg {...p}><path d="M12 3l1.6 5.2L19 10l-5.4 1.8L12 17l-1.6-5.2L5 10l5.4-1.8L12 3z" /></svg>;
    case "tag": return <svg {...p}><path d="M3 12l9-9h7a2 2 0 012 2v7l-9 9-9-9z" /><circle cx="16" cy="8" r="1.4" fill="currentColor" stroke="none" /></svg>;
    case "info": return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>;
    case "ship": return <svg {...p}><path d="M3 13h13V6H3zM16 9h3l2 3v1h-5z" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></svg>;
    case "card": return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /></svg>;
    case "user": return <svg {...p}><circle cx="12" cy="8" r="3.5" /><path d="M5 20v-1a5 5 0 015-5h4a5 5 0 015 5v1" /></svg>;
    default: return <svg {...p}><circle cx="12" cy="12" r="9" /></svg>;
  }
}

function Wordmark({ className = "h-5", color = "#161616" }) {
  return (
    <svg className={cx("w-auto select-none", className)} style={{ color }} viewBox="0 0 203 30" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Aluminyze">
      <g clipPath="url(#alz_wm_clip)" fill="currentColor">
        <path d="M84.703 15.0663L78.7347 0H72.7231V20.1389H77.0696V8.77962C77.0696 7.84746 77.3507 7.80411 77.6751 8.64955L82.2379 20.1389H87.0817L91.6661 8.56284C92.0121 7.7174 92.2715 7.76075 92.2715 8.69291V20.1389H96.618V0H90.6497L84.6814 15.0663H84.703Z"></path>
        <path d="M14.1856 11.5111H8.45512L11.0284 5.74469C11.1798 5.37616 11.4393 5.37616 11.6123 5.74469L14.1856 11.5111ZM9.10385 0L0 20.1389H4.64923L6.6603 15.5649H16.002L18.0131 20.1389H22.7272L13.6666 0H9.10385Z"></path>
        <path d="M31.3777 0H27.0312V20.1389H44.028V16.0851H31.3777V0Z"></path>
        <path d="M61.738 11.9013C61.738 14.8061 60.2459 16.367 57.4348 16.367H57.0023C54.1911 16.367 52.699 14.8278 52.699 11.9013V0H48.3525V12.118C48.3525 17.3858 51.5962 20.3991 57.2401 20.3991C62.8841 20.3991 66.1277 17.3858 66.1277 12.118V0H61.7813V11.9013H61.738Z"></path>
        <path d="M107.841 0H103.494V20.1389H107.841V0Z"></path>
        <path d="M128.514 12.725L119.95 0H114.717V20.1389H119.064V7.37055C119.064 6.78524 119.323 6.69853 119.648 7.17544L128.384 20.1389H133.444V0H129.097V12.5299C129.097 13.1152 128.838 13.2019 128.514 12.725Z"></path>
        <path d="M148.085 7.50062L142.895 0H137.835L145.879 11.4677V20.1389H150.247V11.4243L158.292 0H153.231L148.085 7.50062Z"></path>
        <path d="M178.92 3.8587V0H161.707V4.0538H172.044C172.455 4.0538 172.563 4.31394 172.282 4.61743L161.448 16.2802V20.1389H179.18V16.0851H168.303C167.892 16.0851 167.784 15.825 168.065 15.5215L178.899 3.8587H178.92Z"></path>
        <path d="M189.192 16.0851V11.8146H200.523V7.76075H189.192V4.0538H202.145V0H184.824V20.1389H202.405V16.0851H189.192Z"></path>
        <path d="M22.7272 25.3203H0V29.3741H22.7272V25.3203Z"></path>
      </g>
      <defs>
        <clipPath id="alz_wm_clip"><rect width="202.404" height="29.3738" fill="#fff"></rect></clipPath>
      </defs>
    </svg>
  );
}

function ActionButton({ children, onClick, secondary = false, disabled = false, size = "md", className = "", type = "button" }) {
  const h = size === "lg" ? "h-[52px] text-[15px] px-6" : size === "sm" ? "h-9 text-[13px] px-3.5" : "h-11 text-sm px-4";
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cx(
      "inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-150 active:scale-[.98]",
      h,
      disabled
        ? "cursor-not-allowed bg-neutral-200 text-neutral-400"
        : secondary
          ? "border border-neutral-300 bg-white text-neutral-900 hover:border-neutral-400 hover:bg-neutral-50"
          : "bg-ink text-white shadow-lg shadow-black/15 hover:bg-neutral-800",
      className)}>{children}</button>
  );
}

function PillGroup({ options, value, onChange, disabled = false, compact = false }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button key={option} type="button" disabled={disabled} onClick={() => onChange(option)} className={cx(
          "rounded-lg border transition-colors duration-150",
          compact ? "px-3 py-1.5 text-[12px] font-medium" : "px-3.5 py-2 text-[13px] font-medium",
          disabled
            ? (value === option ? "border-neutral-300 bg-neutral-100 text-neutral-500" : "border-neutral-200 bg-neutral-50 text-neutral-400")
            : (value === option ? "border-ink bg-ink text-white" : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"))}>
          {option}
        </button>
      ))}
    </div>
  );
}

function Toggle({ on, onClick, disabled = false }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={cx(
      "relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50",
      on ? "bg-ink" : "bg-neutral-300")}>
      <span className={cx("absolute top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow transition-all", on ? "left-[23px]" : "left-[3px]")} />
    </button>
  );
}

function Stepper({ value, onDec, onInc, disabled = false, min = 1 }) {
  return (
    <div className="inline-flex items-center rounded-xl border border-neutral-200 bg-white">
      <button type="button" disabled={disabled || value <= min} onClick={onDec} className="grid h-10 w-10 place-items-center rounded-l-xl text-lg text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-30">−</button>
      <div className="min-w-[40px] px-1 text-center text-sm font-semibold tabular-nums">{value}</div>
      <button type="button" disabled={disabled} onClick={onInc} className="grid h-10 w-10 place-items-center rounded-r-xl text-lg text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-30">+</button>
    </div>
  );
}

function Field({ label, children, hint, error, className = "" }) {
  return (
    <label className={cx("block", className)}>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-neutral-600">{label}</span>
        {hint ? <span className="text-[11px] text-neutral-400">{hint}</span> : null}
      </div>
      {children}
      {error ? <div className="mt-1 text-[12px] font-medium text-[#c2453a]">{error}</div> : null}
    </label>
  );
}

function TextInput({ value, onChange, placeholder, type = "text", invalid = false, inputMode, maxLength, autoComplete, onBlur }) {
  return (
    <input
      type={type} value={value} placeholder={placeholder} inputMode={inputMode} maxLength={maxLength} autoComplete={autoComplete} onBlur={onBlur}
      onChange={(e) => onChange(e.target.value)}
      className={cx(
        "h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400",
        invalid ? "border-[#e2a39c] ring-2 ring-[#f3d9d4]" : "border-neutral-300 focus:border-neutral-500 focus:ring-2 focus:ring-neutral-200")}
    />
  );
}

/* PixelDims — shows an image's natural pixel dimensions (W × H px), cached per URL. */
const __pxDimsCache = {};
function PixelDims({ url, fallback = null, suffix = " px" }) {
  const [dim, setDim] = React.useState(() => (url && __pxDimsCache[url]) || null);
  React.useEffect(() => {
    if (!url) { setDim(null); return; }
    if (__pxDimsCache[url]) { setDim(__pxDimsCache[url]); return; }
    let alive = true;
    const img = new Image();
    img.onload = () => {
      const d = { w: img.naturalWidth, h: img.naturalHeight };
      if (d.w && d.h) { __pxDimsCache[url] = d; if (alive) setDim(d); }
    };
    img.src = url;
    return () => { alive = false; };
  }, [url]);
  if (!dim) return fallback;
  return dim.w + " × " + dim.h + suffix;
}

Object.assign(window, { Icon, Wordmark, ActionButton, PillGroup, Toggle, Stepper, Field, TextInput, PixelDims });
