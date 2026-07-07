/* ===========================================================================
   modals.jsx — crop review queue + mount info
=========================================================================== */
const { cx, money, Icon, ActionButton, PrintFrame, InteractiveCropOverlay, CollageGrid, collageLayout, mounts, mountDetails, hangware, hangwareDetails, finishes, finishDetails, summarizeItem } = window;

function midTruncate(str, front = 12, back = 8) {
  if (!str || str.length <= front + back + 3) return str;
  return str.slice(0, front) + "\u2026" + str.slice(-back);
}

/* sizes a fixed-aspect child to fit (contain) inside the available area */
function FitBox({ ar, children }) {
  const ref = React.useRef(null);
  const [size, setSize] = React.useState(null);
  React.useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      let w = r.width, h = w * ar;
      if (h > r.height) { h = r.height; w = h / ar; }
      setSize({ w: Math.floor(w), h: Math.floor(h) });
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [ar]);
  return (
    <div ref={ref} className="absolute inset-0 flex items-center justify-center p-4">
      {size ? <div style={{ width: size.w, height: size.h }} className="relative overflow-hidden rounded-md shadow-lg shadow-black/15 ring-1 ring-black/10">{children}</div> : null}
    </div>
  );
}

function Overlay({ onClose, children, maxW = "max-w-[1000px]" }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm anim-fade sm:items-center sm:p-6" onMouseDown={onClose}>
      <div className={cx("flex max-h-[92vh] w-full flex-col overflow-hidden border border-black/5 bg-white shadow-2xl shadow-black/30 anim-sheet rounded-t-3xl sm:max-h-full sm:rounded-3xl sm:anim-pop", maxW)} onMouseDown={(e) => e.stopPropagation()}>
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0"><div className="h-1.5 w-10 rounded-full bg-neutral-300"></div></div>
        {children}
      </div>
    </div>
  );
}

function ModalHead({ title, sub, onClose }) {
  return (
    <div className="flex items-start justify-between gap-4 px-6 pt-6">
      <div>
        <div className="text-xl font-semibold brand-h">{title}</div>
        {sub ? <div className="mt-1 text-sm text-neutral-500">{sub}</div> : null}
      </div>
      <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200">
        <Icon kind="close" className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}

/* ---- mount info -------------------------------------------------------- */
function OptionCardsModal({ open, title, sub, options, details, selected, onClose, onSelect }) {
  if (!open) return null;
  return (
    <Overlay onClose={onClose} maxW="max-w-[680px]">
      <ModalHead title={title} sub={sub} onClose={onClose} />
      <div className="flex-1 space-y-3 overflow-y-auto p-6">
        {options.map((opt) => {
          const d = details[opt];
          const isSel = selected === opt;
          const isDefault = d.default;
          return (
            <div key={opt} className={cx("flex flex-col overflow-hidden rounded-2xl border transition", isSel ? "border-ink bg-neutral-50" : "border-neutral-200")}>
              <div className="flex gap-4 p-4">
                <div className="aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg bg-white">
                  {d.image ? <img src={d.image} alt={d.title} className="h-full w-full object-contain" /> : null}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="text-base font-semibold brand-h">{d.title}</div>
                      {isDefault ? <span className="text-[11px] font-medium text-neutral-600">(default)</span> : null}
                    </div>
                    <div className="shrink-0 text-sm font-medium text-neutral-500">{d.price ? `+${money(d.price)}` : "Included"}</div>
                  </div>
                  <div className="mt-1 text-sm text-neutral-600">{d.description}</div>
                  {d.accent && <div className="mt-auto flex items-center gap-1.5 text-[11px] font-medium text-neutral-600"><Icon kind="info" className="h-3 w-3" />{d.accent}</div>}
                </div>
              </div>
              <div className="border-t border-neutral-200 px-4 py-2">
                <ActionButton onClick={() => onSelect(opt)} secondary={isSel} className="w-full text-sm py-2">{isSel ? "Selected" : "Select"}</ActionButton>
              </div>
            </div>
          );
        })}
      </div>
    </Overlay>
  );
}

function MountInfoModal({ open, selectedMount, onClose, onSelect }) {
  return <OptionCardsModal open={open} title="Mounting & display" sub="Choose how your print stands or hangs." options={mounts} details={mountDetails} selected={selectedMount} onClose={onClose} onSelect={onSelect} />;
}

function HardwareModal({ open, selected, onClose, onSelect }) {
  return <OptionCardsModal open={open} title="Hanging hardware" sub="Every print includes a hanging system — pick the one you prefer." options={hangware} details={hangwareDetails} selected={selected} onClose={onClose} onSelect={onSelect} />;
}

function MountInfoModal_OLD({ open, selectedMount, onClose, onSelect }) {
  if (!open) return null;
  return (
    <Overlay onClose={onClose}>
      <ModalHead title="Mounting & display" sub="Choose how your print stands or hangs." onClose={onClose} />
      <div className="grid gap-4 p-6 md:grid-cols-2">
        {mounts.map((mount) => {
          const d = mountDetails[mount];
          const selected = selectedMount === mount;
          return (
            <div key={mount} className={cx("flex flex-col overflow-hidden rounded-2xl border transition", selected ? "border-ink bg-neutral-50" : "border-neutral-200")}>
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#f3f4f6]">
                {d.image ? <img src={d.image} alt={d.title} className="h-full w-full object-contain" /> : null}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between">
                  <div className="text-lg font-semibold brand-h">{d.title}</div>
                  <div className="text-sm font-medium text-neutral-500">{d.price ? `+${money(d.price)}` : "Included"}</div>
                </div>
                <div className="mt-2 flex-1 text-sm leading-6 text-neutral-600">{d.description}</div>
                <div className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1 text-[12px] font-medium text-neutral-600"><Icon kind="info" className="h-3.5 w-3.5" />{d.accent}</div>
                <ActionButton onClick={() => onSelect(mount)} secondary={selected} className="mt-4">{selected ? "Selected" : "Select"}</ActionButton>
              </div>
            </div>
          );
        })}
      </div>
    </Overlay>
  );
}

/* ---- crop overlay preview ----------------------------------------------- */
/* Shows full photo (object-fit:contain) + dashed rect for the print frame.
   Math: invert translate/scale/cover transforms to find rect in image space. */
function CropOverlayPreview({ item }) {
  const ref = React.useRef(null);
  const [nat, setNat] = React.useState(null);
  const [cSize, setCSize] = React.useState(null);
  React.useEffect(() => {
    if (!ref.current) return;
    const read = () => { const r = ref.current.getBoundingClientRect(); setCSize({ w: r.width, h: r.height }); };
    read();
    const ro = new ResizeObserver(read); ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  // reset natural dims when image changes
  React.useEffect(() => { setNat(null); }, [item && item.artwork]);
  if (!item) return null;
  const fW = item.shape === "Panoramic" ? 440 : item.shape === "Square" ? 330 : 290;
  const fH = item.shape === "Square" ? fW : item.shape === "Panoramic" ? (item.orientation === "Portrait" ? Math.round(440 * 16/7) : Math.round(440 * 7/16)) : (item.orientation === "Landscape" ? Math.round(fW * 5/7) : Math.round(fW * 7/5));
  const cx = item.cropX || 0, cy = item.cropY || 0, zoom = item.zoom || 1;
  let rect = null;
  if (nat && cSize && cSize.w > 0 && cSize.h > 0) {
    const { nw, nh } = nat;
    const cs = Math.max(fW / nw, fH / nh); // cover scale
    const sc = Math.min(cSize.w / nw, cSize.h / nh); // contain scale
    const pw = nw * sc, ph = nh * sc;
    const pl = (cSize.w - pw) / 2, pt = (cSize.h - ph) / 2;
    // frame TL and BR in element coords (inverse transform)
    const ex  = fW/2 - (fW/2 + cx) / zoom;
    const ey  = fH/2 - (fH/2 + cy) / zoom;
    const ex2 = fW/2 + (fW/2 - cx) / zoom;
    const ey2 = fH/2 + (fH/2 - cy) / zoom;
    // element → image coords via object-fit cover
    const ox = (fW - nw * cs) / 2, oy = (fH - nh * cs) / 2;
    const ix = (ex - ox) / cs, iy = (ey - oy) / cs;
    const ix2 = (ex2 - ox) / cs, iy2 = (ey2 - oy) / cs;
    rect = { left: pl + ix*sc, top: pt + iy*sc, width: (ix2-ix)*sc, height: (iy2-iy)*sc };
  }
  return (
    <div ref={ref} className="relative w-full h-full overflow-hidden rounded-xl" style={{ background: "#f0efec" }}>
      <img src={item.artwork} alt="" crossOrigin="anonymous"
        onLoad={e => setNat({ nw: e.target.naturalWidth, nh: e.target.naturalHeight })}
        className="absolute inset-0 w-full h-full" style={{ objectFit: "contain" }} />
      {rect && (
        <div style={{
          position: "absolute",
          left: rect.left, top: rect.top,
          width: Math.max(0, rect.width), height: Math.max(0, rect.height),
          border: "2.5px dashed #4B9EFF",
          borderRadius: 4,
          boxSizing: "border-box",
          pointerEvents: "none",
          // dim the outside (what's cropped off)
          boxShadow: "0 0 0 9999px rgba(0,0,0,0.20)",
        }} />
      )}
    </div>
  );
}


function CropModal({ open, items, needsCropCount, onClose, onSetCurrent, dragHandlers = {}, onZoom, onResetCrop, onConfirmItem, onConfirmAll }) {
  const [idx, setIdx] = React.useState(0);
  const [editing, setEditing] = React.useState(false);
  React.useEffect(() => { if (open) { setIdx(0); setEditing(false); } }, [open]);
  const i = open && items.length ? Math.min(idx, items.length - 1) : 0;
  const item = items[i];
  // keep the app's "current" photo in sync so drag/zoom target the right one
  React.useEffect(() => { if (open && item && onSetCurrent) onSetCurrent(item.id); }, [open, item && item.id]);
  if (!open || !items.length) return null;

  const go = (d) => { setEditing(false); setIdx((p) => (((Math.min(p, items.length - 1)) + d + items.length) % items.length)); };
  const jump = (k) => { setEditing(false); setIdx(k); };
  const w = item.shape === "Panoramic" ? 440 : item.shape === "Square" ? 330 : 290;
  const previewItem = { ...item, border: false };
  const startEdit = () => { onSetCurrent && onSetCurrent(item.id); setEditing(true); };
  const doneEdit = () => { onConfirmItem && onConfirmItem(item.id); setEditing(false); };

  return (
    <Overlay onClose={onClose} maxW="max-w-[680px]">
      <ModalHead title="Review photos" sub={needsCropCount > 0 ? `${needsCropCount} photo${needsCropCount === 1 ? " still needs" : "s still need"} a quick check.` : "Every photo looks ready to print."} onClose={onClose} />

      <div className="flex flex-1 flex-col min-h-0 overflow-y-auto px-6">
        {/* big single preview — crop right here when editing */}
        <div onWheel={(e) => { if (editing && onZoom) onZoom(e.deltaY > 0 ? -0.06 : 0.06); }}
          className="relative flex flex-1 min-h-[360px] max-h-[60vh] items-center justify-center overflow-hidden rounded-2xl p-4 transition-colors"
          style={{ background: editing ? "#111317" : "#f6f6f4" }}>
          {!editing && items.length > 1 ? (
            <>
              <button type="button" onClick={() => go(-1)} className="absolute left-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl bg-white text-neutral-700 shadow-md transition hover:bg-neutral-100"><Icon kind="back" className="h-5 w-5" /></button>
              <button type="button" onClick={() => go(1)} className="absolute right-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl bg-white text-neutral-700 shadow-md transition hover:bg-neutral-100"><Icon kind="arrow" className="h-5 w-5" /></button>
            </>
          ) : null}
          {editing ? (
            <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-xl bg-white/12 px-3.5 py-1.5 text-[12px] font-medium text-white/90 backdrop-blur">
              <span className="inline-flex items-center gap-1.5"><Icon kind="crop" className="h-3.5 w-3.5" />Drag to reposition · scroll to zoom</span>
            </div>
          ) : null}
          {/* full-photo + dashed crop rectangle (review mode) OR interactive crop (edit mode) */}
          {!editing ? (
            (item.mode === "collage" || item.templateId) ? (
              item.mode === "collage" ? (() => {
                const ar = item.shape === "Square" ? 1 : item.shape === "Panoramic" ? (item.orientation === "Portrait" ? 16 / 7 : 7 / 16) : (item.orientation === "Landscape" ? 5 / 7 : 7 / 5);
                return <FitBox ar={ar}><CollageGrid item={item} /></FitBox>;
              })() : (
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <img src={item.artwork} alt={item.name} crossOrigin="anonymous" className="max-h-full max-w-full object-contain rounded-md shadow-lg shadow-black/15" />
                </div>
              )
            ) : (
              <div className="absolute inset-0">
                <CropOverlayPreview item={item} />
              </div>
            )
          ) : (
            <div className="absolute inset-0">
              <InteractiveCropOverlay item={item} dragHandlers={dragHandlers} onWheel={(e) => { if (onZoom) onZoom(e.deltaY > 0 ? -0.06 : 0.06); }} />
            </div>
          )}
          {editing ? (
            <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-white/95 p-1.5 shadow-xl shadow-black/30 backdrop-blur">
              <button type="button" onClick={() => onZoom && onZoom(-0.12)} className="grid h-10 w-10 place-items-center rounded-xl text-lg text-neutral-700 transition hover:bg-neutral-100">−</button>
              <button type="button" onClick={() => onZoom && onZoom(0.12)} className="grid h-10 w-10 place-items-center rounded-xl text-lg text-neutral-700 transition hover:bg-neutral-100">+</button>
              <button type="button" onClick={onResetCrop} className="grid h-10 place-items-center rounded-xl px-3 text-[13px] font-medium text-neutral-700 transition hover:bg-neutral-100">Reset</button>
              <div className="mx-0.5 h-6 w-px bg-neutral-200" />
              <ActionButton onClick={doneEdit} size="sm" className="!h-10 px-5"><span className="inline-flex items-center gap-1.5"><Icon kind="check" className="h-4 w-4" />Done</span></ActionButton>
            </div>
          ) : null}
        </div>

        {/* meta + crop button (top) */}
        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xl font-semibold brand-h" title={item.name} style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{midTruncate(item.name)}</div>
            {summarizeItem && summarizeItem(item).map((line, i) => (
              <div key={i} className="text-[12px] text-neutral-500 leading-relaxed">{line}</div>
            ))}
          </div>
          {!editing && !(item.mode === "collage" || item.templateId) && <ActionButton secondary onClick={startEdit} className="shrink-0">
            <span className="inline-flex items-center gap-2"><Icon kind="crop" className="h-4 w-4" />Crop</span>
          </ActionButton>}
        </div>
      </div>

      {/* thumbnail strip — pinned (always visible) when 2+ items */}
      {items.length > 1 && (
        <div className="shrink-0 flex gap-2 overflow-x-auto border-t border-[#f0f0f0] px-6 py-3">
          {items.map((q, k) => (
            <button key={q.id} type="button" onClick={() => jump(k)} className={cx(
              "relative h-14 w-14 shrink-0 overflow-hidden rounded-lg transition",
              k === i ? "ring-2 ring-ink" : "ring-1 ring-black/10 hover:ring-black/30")}>
              <img src={q.artwork} alt="" crossOrigin="anonymous" className="h-full w-full object-cover" />
              <span className={cx("absolute right-0.5 top-0.5 grid h-4 w-4 place-items-center rounded-full text-white ring-1 ring-white/70", q.cropConfirmed ? "bg-ink" : "bg-ink/55")}>
                {q.cropConfirmed ? <Icon kind="check" className="h-2.5 w-2.5" /> : <span className="text-[9px] font-bold leading-none">!</span>}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-2 border-t border-[#ececec] px-6 py-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-[13px] font-medium text-neutral-500">Photo {i + 1} of {items.length}</div>
          {!editing && (
            <ActionButton onClick={() => { onConfirmItem(item.id); if (i < items.length - 1) go(1); else setTimeout(() => onClose && onClose(), 0); }}>
              <span className="inline-flex items-center gap-2">
                {i < items.length - 1 ? "Confirm & next" : "Add to cart"}
                <Icon kind="arrow" className="h-4 w-4" />
              </span>
            </ActionButton>
          )}
        </div>
        
        {/* quick order summary */}
        {i === items.length - 1 && !editing && window.pricing && (
          <div className="pt-3 border-t border-neutral-200 space-y-2 text-sm">
            <div className="flex justify-between text-neutral-600"><span>{items.length} item{items.length === 1 ? "" : "s"}</span><span>{window.money(window.pricing(items, 0).subtotal)}</span></div>
            <div className="flex justify-between font-semibold"><span>Order total</span><span>{window.money(window.pricing(items, 0).total)}</span></div>
          </div>
        )}
      </div>
    </Overlay>
  );
}

/* ---- finish info modal ------------------------------------------------- */
function FinishInfoModal({ open, selected, onClose, onSelect }) {
  const details = {};
  (finishes || []).forEach(f => {
    const d = finishDetails && finishDetails[f] ? finishDetails[f] : {};
    details[f] = { title: f, description: d.description || "", price: 0, accent: null };
  });
  return <OptionCardsModal open={open} title="Choose a finish" sub="Your finish affects color, sheen, and how light reflects off the print." options={finishes || []} details={details} selected={selected} onClose={onClose} onSelect={onSelect} />;
}

/* ---- collage cell editor: fill from library/device, drag-to-pan, zoom, remove ---- */
function CollageCellModal({ open, item, startIndex, library, onCommit, onClose }) {
  const [sel, setSel] = React.useState(startIndex || 0);
  const [cells, setCells] = React.useState(() => (item && item.cells ? item.cells.slice() : []));
  const fileRef = React.useRef(null);
  const drag = React.useRef(null);
  const previewRef = React.useRef(null);

  React.useEffect(() => {
    if (open) { setCells(item && item.cells ? item.cells.map(c => c ? { ...c } : null) : []); setSel(startIndex || 0); }
  }, [open, item && item.id, startIndex]);

  if (!open || !item) return null;

  const count = Math.max(2, cells.length || 2);
  const lib = library || [];
  const selCell = cells[sel] || null;

  const setCell = (i, patch) => setCells(prev => {
    const next = prev.slice();
    while (next.length <= i) next.push(null);
    next[i] = patch === null ? null : { ...(next[i] || { cropX: 0, cropY: 0, zoom: 1 }), ...patch };
    return next;
  });

  const onDragStart = (e, i) => {
    e.preventDefault();
    const c = cells[i]; if (!c || !c.url) return;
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
    r.onload = () => setCell(sel, { url: r.result, cropX: 0, cropY: 0, zoom: 1 });
    r.readAsDataURL(file);
  };

  // preview frame matches print aspect
  const ar = item.shape === "Square" ? 1
    : item.shape === "Panoramic" ? (item.orientation === "Portrait" ? 16/7 : 7/16)
    : (item.orientation === "Landscape" ? 5/7 : 7/5);
  let PW = 360, PH = PW * ar;
  if (PH > 440) { PH = 440; PW = PH / ar; }
  if (PW > 460) { PW = 460; PH = PW * ar; }

  const filledCount = cells.filter(c => c && c.url).length;

  return (
    <Overlay onClose={onClose} maxW="max-w-[860px]">
      <ModalHead title="Edit collage" sub={`${filledCount} of ${count} photos added · click a cell to select, drag to reposition`} onClose={onClose} />
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      <div className="flex flex-col gap-6 overflow-y-auto p-6 sm:flex-row">
        {/* preview */}
        <div className="flex shrink-0 items-center justify-center sm:items-start">
          <div ref={previewRef} className="relative overflow-hidden rounded-[6px] shadow-lg shadow-black/10 ring-1 ring-black/10"
            style={{ width: PW, height: PH }}>
            <CollageGrid item={{ ...item, cells }} edit={{ index: sel, onSelect: setSel, onDragStart }} />
          </div>
        </div>
        {/* controls */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: count }).map((_, i) => (
              <button key={i} type="button" onClick={() => setSel(i)}
                className={cx("h-7 min-w-[28px] rounded-md px-2 text-[12px] font-semibold transition",
                  i === sel ? "bg-ink text-white" : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200")}>
                {i + 1}
              </button>
            ))}
          </div>

          {selCell && selCell.url ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-neutral-800">Cell {sel + 1}</span>
                <button type="button" onClick={() => setCell(sel, null)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-red-500 hover:text-red-600">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  Remove
                </button>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-[12px] text-neutral-500">
                  <span>Zoom</span>
                  <button type="button" onClick={() => setCell(sel, { cropX: 0, cropY: 0, zoom: 1 })} className="font-semibold text-neutral-400 hover:text-neutral-700">Reset</button>
                </div>
                <input type="range" min="1" max="2.5" step="0.01" value={selCell.zoom || 1}
                  onChange={(e) => setCell(sel, { zoom: parseFloat(e.target.value) })}
                  className="w-full accent-[var(--accent,#6c5ce7)]" />
              </div>
              <p className="text-[12px] text-neutral-400">Drag the highlighted photo to reposition it within the cell.</p>
            </div>
          ) : (
            <div className="rounded-xl bg-neutral-50 p-3 text-[12px] text-neutral-500">
              This cell is empty. Upload a photo or pick one from your library below.
            </div>
          )}

          {/* source picker */}
          <div className="space-y-2">
            <button type="button" onClick={() => fileRef.current && fileRef.current.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 py-2.5 text-[13px] font-semibold text-neutral-600 transition hover:border-neutral-400 hover:bg-neutral-50">
              <Icon kind="plus" className="h-4 w-4" />
              {selCell && selCell.url ? "Replace from device" : "Upload from device"}
            </button>
            {lib.length > 0 && (
              <div>
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">Your library</div>
                <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto p-0.5">
                  {lib.map(l => (
                    <button key={l.id} type="button" title={l.name}
                      onClick={() => setCell(sel, { url: l.artwork, cropX: 0, cropY: 0, zoom: 1 })}
                      className={cx("h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100 ring-offset-1 transition",
                        selCell && selCell.url === l.artwork ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-neutral-300")}>
                      <img src={l.artwork} alt={l.name} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 border-t border-neutral-100 px-6 py-4">
        <button type="button" onClick={onClose} className="text-[13px] font-semibold text-neutral-500 hover:text-neutral-800">Cancel</button>
        <ActionButton size="sm" onClick={() => { onCommit(cells); onClose(); }}>Done</ActionButton>
      </div>
    </Overlay>
  );
}

Object.assign(window, { Overlay, ModalHead, MountInfoModal, HardwareModal, CropModal, FinishInfoModal, CollageCellModal });
