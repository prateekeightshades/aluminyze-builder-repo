/* ===========================================================================
   editor.jsx — print preview (3D tilt), thumbnail rail, editor sidebar
=========================================================================== */
const { cx, money, Icon, ActionButton, PillGroup, Toggle, Stepper,
        sizeGroupsByShape, shapes, finishes, mounts, mountsForSize, hangware,
        borderThicknessOptions, borderThicknessMap, borderColors,
        getFinishBg, getFinishSheen, aspectClass, unitPrice, collageLayout, collageVariants,
        photoFilter, PHOTO_BORDER_PX,
        finishUpcharge, mountDetails, hangwareDetails } = window;
const RES = (id, url) => (typeof window !== "undefined" && window.__resources && window.__resources[id]) || url;

/* ---- the metal print itself ------------------------------------------- */
function PrintFrame({ item, width, tilt = { x: 0, y: 0 }, threeD = false, dragHandlers = {}, rounded = 4 }) {
  const finish = item.finish || "Glossy White";
  const sheen = getFinishSheen(finish);
  const AI_FILTER = { "cartoon-classic": "saturate(1.8) contrast(1.4) brightness(1.05)", "cartoon-funny": "saturate(2.4) contrast(1.6) hue-rotate(15deg) brightness(1.1)" };
  const imgFilter = item?.aiStyle ? (AI_FILTER[item.aiStyle] || "none") : "none";
  const bw = item.border ? borderThicknessMap[item.borderThickness || '1/4"'] : 0;
  const ratio = item.shape === "Square" ? 1
    : item.shape === "Panoramic"
      ? (item.orientation === "Portrait" ? 16/7 : 7/16)
      : (item.orientation === "Landscape" ? 5/7 : 7/5);
  const height = Math.round(width * ratio);
  // metal edge thickness reads stronger in 3D mode
  const edge = threeD ? 7 : 3;
  const shadow = threeD
    ? `0 26px 60px -18px rgba(0,0,0,.5), ${Array.from({ length: edge }, (_, i) => `${i + 1}px ${i + 1}px 0 #c4c4c4`).join(", ")}`
    : `0 18px 40px -20px rgba(0,0,0,.4), 0 1px 0 rgba(255,255,255,.6), 1px 2px 0 #cfcfcf, 2px 3px 0 #c4c4c4`;
  return (
    <div style={{ width }}>
      <div
        {...dragHandlers}
        className={cx("relative overflow-hidden select-none", dragHandlers.onMouseDown ? "cursor-grab active:cursor-grabbing" : "")}
        style={{
          width, height,
          background: getFinishBg(finish),
          borderRadius: rounded,
          border: item.border ? `${bw}px solid ${item.borderColor || "#000"}` : "none",
          boxShadow: shadow,
          transform: tilt.x || tilt.y ? `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` : "none",
          transition: "transform .12s ease-out, box-shadow .2s ease",
        }}>
        {item.mode === "collage"
          ? <CollageGrid item={item} imgFilter={imgFilter} onCell={dragHandlers.onCell} />
          : <img src={item.artwork} alt={item.name} draggable={false} crossOrigin="anonymous"
              className="h-full w-full object-cover transition-opacity duration-300"
              style={{ transform: `translate(${item.cropX}px, ${item.cropY}px) scale(${item.zoom}) rotate(${item.rotation || 0}deg)`, filter: imgFilter }} />}
        <div className="pointer-events-none absolute inset-0" style={{
          ...sheen,
          backgroundPosition: `${50 + tilt.y * 4}% ${50 - tilt.x * 4}%`,
        }} />
      </div>
    </div>
  );
}

/* ---- collage grid: auto-layout cells, fill / replace / remove ----------- */
function CollageGrid({ item, imgFilter, onCell, edit }) {
  const cells = item.cells || [];
  const count = Math.max(2, cells.length || 2);
  const L = collageLayout(item.shape || "Rectangle", item.orientation || "Portrait", count, item.gridRotation || 0, item.gridVariant || 0);
  const gap = edit ? 4 : 6;
  return (
    <div className="absolute inset-0" style={{
      display: "grid", gap,
      gridTemplateColumns: L.cols, gridTemplateRows: L.rows,
      gridTemplateAreas: L.areas, padding: gap, background: getFinishBgSafe(item.finish),
    }}>
      {L.letters.map((letter, i) => {
        const cell = cells[i] || null;
        const interactive = !!onCell;
        const editing = !!edit;
        const selected = editing && edit.index === i;
        const filled = cell && cell.url;
        return (
          <div key={i} style={{ gridArea: letter }}
            onClick={editing ? (e) => { e.stopPropagation(); edit.onSelect(i); }
                   : interactive ? (e) => { e.stopPropagation(); onCell(i, cell ? "edit" : "fill"); } : undefined}
            onMouseDown={editing && filled ? (e) => { edit.onSelect(i); edit.onDragStart(e, i); } : undefined}
            className={cx("relative overflow-hidden",
              interactive ? "cursor-pointer group" : "",
              editing ? (filled ? "cursor-grab active:cursor-grabbing" : "cursor-pointer") : "")}
            >
            {filled ? (
              <>
                <img src={cell.url} alt="" draggable={false} crossOrigin="anonymous"
                  className="h-full w-full object-cover"
                  style={{ transform: `translate(${cell.cropX || 0}px, ${cell.cropY || 0}px) scale(${cell.zoom || 1}) rotate(${cell.rotation || 0}deg)`, filter: photoFilter ? photoFilter(cell) : (imgFilter || "none") }} />
                {cell.border && (
                  <div className="pointer-events-none absolute inset-0" style={{ boxShadow: `inset 0 0 0 ${(PHOTO_BORDER_PX && PHOTO_BORDER_PX[cell.borderThickness]) || 6}px ${cell.borderColor || "#000"}` }} />
                )}
                {interactive && !editing && (
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <span className="rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-neutral-800 shadow">Edit</span>
                  </div>
                )}
                {editing && (
                  <div className={cx("pointer-events-none absolute inset-0 transition", selected ? "ring-[2.5px] ring-inset ring-accent" : "hover:bg-black/5")} />
                )}
              </>
            ) : (
              <div className={cx("flex h-full w-full flex-col items-center justify-center gap-1.5",
                (interactive || editing) ? "bg-neutral-100/80 hover:bg-neutral-200/80 transition" : "bg-neutral-100/60")}
                style={{ border: (interactive || editing) ? (selected ? "2.5px solid var(--accent, #6c5ce7)" : "2px dashed #c4c4c4") : "none", borderRadius: 3 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                {(interactive || editing) && <span className="text-[10px] font-medium text-neutral-400">Add photo</span>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
function getFinishBgSafe(finish) { try { return getFinishBg(finish || "Glossy White"); } catch (e) { return "#fff"; } }

/* ---- interactive crop overlay (on-canvas) --------------------------------
   Crop rect stays FIXED in center. Photo moves under it based on cropX/cropY.
   Drag handlers move the photo (standard crop-tool mental model). */
function InteractiveCropOverlay({ item, dragHandlers, onWheel }) {
  const containerRef = React.useRef(null);
  const [nat, setNat] = React.useState(null);
  const [cSize, setCSize] = React.useState(null);
  React.useEffect(() => {
    if (!containerRef.current) return;
    const read = () => { if (!containerRef.current) return; const r = containerRef.current.getBoundingClientRect(); setCSize({ w: r.width, h: r.height }); };
    read();
    const ro = new ResizeObserver(read); ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);
  if (!item) return null;
  const fW = item.shape === "Panoramic" ? 440 : item.shape === "Square" ? 330 : 290;
  const fH = item.shape === "Square" ? fW : item.shape === "Panoramic" ? (item.orientation === "Portrait" ? Math.round(440 * 16/7) : Math.round(440 * 7/16)) : (item.orientation === "Landscape" ? Math.round(fW * 5/7) : Math.round(fW * 7/5));
  const cropX = item.cropX || 0, cropY = item.cropY || 0, zoom = item.zoom || 1;
  let photoStyle = null, cropRectStyle = null;
  if (nat && cSize && cSize.w > 0 && cSize.h > 0) {
    const { nw, nh } = nat;
    // Size crop rect to fit the container, preserving print aspect ratio.
    // On mobile, reserve bottom space so the floating toolbar never overlaps the crop area.
    const aspect = fW / fH;
    const isMobileCrop = (typeof window !== "undefined") && window.innerWidth < 1024;
    const reserveB = isMobileCrop ? 72 : 0;            // room for the toolbar below
    const availH = Math.max(40, cSize.h - reserveB);
    let rW = cSize.w * (isMobileCrop ? 0.84 : 0.75), rH = rW / aspect;
    const maxRH = availH * (isMobileCrop ? 0.94 : 0.75);
    if (rH > maxRH) { rH = maxRH; rW = rH * aspect; }
    const rLeft = (cSize.w - rW) / 2, rTop = (availH - rH) / 2;
    // Cover scale: photo fills the crop rect
    const cs = Math.max(rW / nw, rH / nh);
    const photoW = nw * cs * zoom, photoH = nh * cs * zoom;
    // Photo center = crop rect center + offset
    photoStyle = {
      position: "absolute",
      left: rLeft + rW/2 - photoW/2 + cropX,
      top:  rTop + rH/2 - photoH/2 + cropY,
      width: photoW, height: photoH,
    };
    cropRectStyle = {
      position: "absolute", left: rLeft, top: rTop, width: rW, height: rH,
      border: "2.5px dashed #4B9EFF", borderRadius: 4, boxSizing: "border-box",
      pointerEvents: "none",
      boxShadow: "0 0 0 9999px rgba(0,0,0,0.50)",
    };
  }
  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden cursor-grab active:cursor-grabbing select-none"
      onWheel={onWheel} {...dragHandlers} style={{ background: "#111317" }}>
      <img src={item.artwork} alt="" crossOrigin="anonymous" draggable={false}
        onLoad={e => setNat({ nw: e.target.naturalWidth, nh: e.target.naturalHeight })}
        className="pointer-events-none"
        style={photoStyle ? { ...photoStyle, transform: `translate(${cropX}px, ${cropY}px) scale(${zoom}) rotate(${item.rotation || 0}deg)`, transformOrigin: "center" } : { position: "absolute", opacity: 0, width: 1, height: 1 }} />
      {cropRectStyle && <div style={cropRectStyle} />}
    </div>
  );
}


function PreviewStage({ item, width, onUpload, backdrop, corners = 4, darkBackdrop = false,
                        cropEditing = false, cropDrag = {}, onZoom, onResetCrop, onDoneCrop, onRotate, cropProgress,
                        viewMode = "studio", onViewMode, onCell }) {
  const setViewMode = onViewMode || (() => {});
  const threeD = viewMode === "3d";
  const roomView = viewMode === "room";
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 });
  const ref = React.useRef(null);

  const RES = (id, url) => (typeof window !== "undefined" && window.__resources && window.__resources[id]) || url;
  const ROOMS = [
    // each room: photo + where the empty wall is (% of frame) + print scale
    { url: RES("room1", "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=1400&q=80&fit=crop"), top: "20%", left: "32%", scale: 0.85 },
    { url: RES("room2", "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1400&q=80&fit=crop"), top: "16%", left: "50%", scale: 1 },
    { url: RES("room3", "https://images.unsplash.com/photo-1567016432779-094069958ea5?w=1400&q=80&fit=crop"), top: "18%", left: "50%", scale: 0.9 },
  ];
  const [roomIdx, setRoomIdx] = React.useState(0);
  const [isMobile, setIsMobile] = React.useState(typeof window !== "undefined" && window.innerWidth < 1024);
  React.useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  // normalize effWidth so longest edge stays constant when toggling orientation
  const ori = item ? (item.orientation || "Portrait") : "Portrait";
  let effWidth = isMobile ? width * 0.5 : width;
  if (item && item.shape === "Rectangle" && ori === "Portrait") effWidth = Math.round(effWidth * 0.8);
  else if (item && item.shape === "Panoramic" && ori === "Portrait") effWidth = Math.round(effWidth * 7/16);

  // Cap effWidth so print never overflows canvas height (40px padding top+bottom)
  if (ref.current && item) {
    const canvasH = ref.current.parentElement ? ref.current.parentElement.clientHeight : ref.current.clientHeight;
    const maxH = canvasH - 80;
    const ratio = item.shape === "Square" ? 1
      : item.shape === "Panoramic" ? (ori === "Portrait" ? 16/7 : 7/16)
      : (ori === "Landscape" ? 5/7 : 7/5);
    const maxW = Math.round(maxH / ratio);
    if (maxW > 0 && effWidth > maxW) effWidth = maxW;
  }

  React.useEffect(() => { if (cropEditing) { setViewMode("studio"); setTilt({ x: 0, y: 0 }); } }, [cropEditing]);

  const onMove = (e) => {
    if (cropEditing || !threeD || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -py * 14, y: px * 18 });
  };
  const reset = () => setTilt({ x: 0, y: 0 });
  const onWheel = (e) => { if (cropEditing && onZoom) onZoom(e.deltaY > 0 ? -0.06 : 0.06); };

  if (!item) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-10 py-16 text-center translate-y-[5%] sm:-translate-y-[5%]" style={{ background: backdrop || "#FAFAFA" }}>
        <div className="mb-4 grid h-[72px] w-[72px] shrink-0 place-items-center rounded-2xl bg-white shadow-sm">
          <Icon kind="upload" className="h-7 w-7 text-neutral-500" />
        </div>
        <div className="text-lg font-semibold text-neutral-900 brand-h">Upload your first photo</div>
        <div className="mt-1 max-w-[280px] text-sm text-neutral-500">Your photos printed on metal. Pick a size, finish, and mounting style.</div>
        <button type="button" onClick={onUpload} style={{ height: "46px", flexShrink: 0, paddingLeft: "22px", paddingRight: "22px", borderRadius: "13px", fontSize: "15px", boxShadow: "0 12px 24px -8px rgba(0,0,0,0.22)" }} className="mt-6 inline-flex items-center justify-center gap-2 bg-ink font-semibold text-white transition-all duration-150 hover:bg-neutral-800 active:scale-[.98]">
          <Icon kind="upload" className="h-[18px] w-[18px]" />Upload photos
        </button>
      </div>
    );
  }

  const chip = darkBackdrop ? "bg-white/15 text-white/90" : "bg-white/80 text-neutral-600";

  /* ── shared segmented view-mode control ── */
  const ViewSegment = () => (
    <div className="absolute bottom-4 right-4 z-10 hidden lg:inline-flex items-center gap-1 rounded-xl bg-white/90 p-1 shadow-lg shadow-black/10 backdrop-blur">
      {[
        { val: "studio", label: "Studio" },
        { val: "3d", label: "3D" },
        { val: "room", label: "Room" },
      ].map((m) => (
        <button key={m.val} type="button" onClick={() => { setViewMode(m.val); reset(); }}
          className={cx("rounded-lg px-3 py-1.5 text-sm font-medium transition",
            viewMode === m.val ? "bg-ink text-white" : "text-neutral-700 hover:bg-neutral-100")}>
          {m.label}
        </button>
      ))}
    </div>
  );

  /* ── room view ── */
  if (roomView && item) {
    const room = ROOMS[roomIdx];
    const baseW = item.shape === "Panoramic" ? 320 : item.shape === "Square" ? 220 : 180;
    const baseH = item.shape === "Panoramic" ? 140 : item.shape === "Square" ? 220 : 252;
    const printW = baseW * room.scale;
    const printH = baseH * room.scale;
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img src={room.url} crossOrigin="anonymous" alt="Room" className="h-full w-full object-cover" />
        {/* print mounted on wall */}
        <div className="absolute" style={{ top: room.top, left: room.left, transform: "translateX(-50%)" }}>
          <div style={{ width: printW, height: printH, borderRadius: corners / 4, overflow: "hidden", boxShadow: "0 8px 40px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.2)" }}>
            {item.artwork
              ? <img src={item.artwork} crossOrigin="anonymous" alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${item.cropX || 0}px, ${item.cropY || 0}px) scale(${item.zoom || 1})`, transformOrigin: "center" }} />
              : <div className="h-full w-full bg-neutral-300" />}
          </div>
        </div>
        {/* room nav — centered bottom arrows */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-2">
          <button onClick={() => setRoomIdx(i => (i - 1 + ROOMS.length) % ROOMS.length)}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-lg hover:bg-white transition backdrop-blur">
            <Icon kind="back" className="h-4 w-4" />
          </button>
          <span className="text-[12px] font-medium text-white/90 bg-black/30 px-2.5 py-1 rounded-full backdrop-blur">{roomIdx + 1} / {ROOMS.length}</span>
          <button onClick={() => setRoomIdx(i => (i + 1) % ROOMS.length)}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-lg hover:bg-white transition backdrop-blur">
            <Icon kind="arrow" className="h-4 w-4" />
          </button>
        </div>
        <ViewSegment />
        <div className={cx("absolute left-4 top-4 z-10 rounded-xl px-3 py-1.5 text-[12px] font-medium shadow-sm backdrop-blur bg-white/80 text-neutral-600")}>
          {item.size ? `${item.size.replace("×", " × ")}″ · ` : ""}{item.finish || ""}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={reset} onWheel={onWheel}
      className="relative flex h-full items-center justify-center overflow-hidden p-6 lg:p-8"
      style={{ background: cropEditing ? "#111317" : (backdrop || "radial-gradient(120% 120% at 50% 18%, #fbfaf7 0%, #efece6 70%, #e7e3db 100%)"), transition: "background .25s ease" }}>

      {/* normal-mode chrome */}
      {!cropEditing ? (
        <>
          <ViewSegment />
          <div className={cx("absolute left-4 top-4 z-10 hidden rounded-xl px-3 py-1.5 text-[12px] font-medium shadow-sm backdrop-blur lg:block", chip)}>
            {item.size ? `${item.size.replace("×", " × ")}″ · ` : ""}{item.finish || "Choose your options →"}
          </div>
        </>
      ) : null}

      {/* crop-edit chrome */}
      {cropEditing ? (
        <>
          <div className="absolute left-1/2 top-5 z-20 -translate-x-1/2 rounded-xl bg-white/12 px-3.5 py-1.5 text-[12px] font-medium text-white/90 backdrop-blur anim-fade">
            <span className="inline-flex items-center gap-1.5"><Icon kind="crop" className="h-3.5 w-3.5" />Drag the photo to reposition · scroll to zoom</span>
          </div>
          {cropProgress && cropProgress.total > 1 ? (
            <div className="absolute right-5 top-5 z-20 rounded-xl bg-white/12 px-3 py-1.5 text-[12px] font-semibold text-white/90 backdrop-blur">
              Photo {cropProgress.index} of {cropProgress.total}
            </div>
          ) : null}
          <div className={cx("absolute bottom-2 sm:bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 sm:gap-2 rounded-2xl bg-white/95 p-1 sm:p-1.5 shadow-xl shadow-black/30 backdrop-blur anim-fade", item && !item.effectsDone ? "crop-attn" : "")}>
            <button type="button" onClick={() => onZoom && onZoom(-0.12)} className="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-xl text-lg font-medium text-neutral-700 transition hover:bg-neutral-100" title="Zoom out">−</button>
            <button type="button" onClick={() => onZoom && onZoom(0.12)} className="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-xl text-lg font-medium text-neutral-700 transition hover:bg-neutral-100" title="Zoom in">+</button>
            <div className="mx-0.5 h-6 w-px bg-neutral-200" />
            <button type="button" onClick={() => onRotate && onRotate(-90)} title="Rotate left" className="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-xl text-neutral-700 transition hover:bg-neutral-100">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.56"/></svg>
            </button>
            <button type="button" onClick={() => onRotate && onRotate(90)} title="Rotate right" className="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-xl text-neutral-700 transition hover:bg-neutral-100">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-.49-4.56"/></svg>
            </button>
            <div className="mx-0.5 h-6 w-px bg-neutral-200" />
            <button type="button" onClick={onResetCrop} className="grid h-9 sm:h-10 px-2 sm:px-3 place-items-center rounded-xl text-[13px] font-medium text-neutral-700 transition hover:bg-neutral-100">Reset</button>
            <div className="mx-0.5 h-6 w-px bg-neutral-200" />
            <ActionButton onClick={onDoneCrop} size="sm" className="!h-9 sm:!h-10 px-3 sm:px-5">
              <span className="inline-flex items-center gap-1.5"><Icon kind="check" className="h-4 w-4" />{cropProgress && cropProgress.index < cropProgress.total ? "Looks good — next" : "Done"}</span>
            </ActionButton>
          </div>
        </>
      ) : null}

      {/* bleed layer removed per feedback — was showing faint photo behind frame */}

      <div className={cropEditing ? "absolute inset-0 z-10" : "anim-fade"} style={{ transition: "transform .3s ease", position: cropEditing ? undefined : "relative", zIndex: cropEditing ? undefined : 1 }}>
        {cropEditing ? (
          <InteractiveCropOverlay item={item} dragHandlers={cropDrag} onWheel={onWheel} />
        ) : (
          <PrintFrame item={item} width={effWidth} tilt={tilt} threeD={threeD} rounded={corners} dragHandlers={{ onCell }} />
        )}
        {threeD && !cropEditing ? <div className={cx("mt-6 text-center text-[12px] font-medium", darkBackdrop ? "text-white/60" : "text-neutral-500")}>Move your cursor over the print</div> : null}
      </div>
    </div>
  );
}

/* ---- thumbnail rail ---------------------------------------------------- */
function ThumbRail({ items, currentId, selectedCount, selectMode, onToggleSelectMode, onToggleSelect, onSelectAll, onPick, onStartDrag, onDragOver, onEndDrag, onRemove }) {
  const allSelected = items.every((i) => i.selected);
  const [collapsed, setCollapsed] = React.useState(false);
  const canBulk = items.length >= 2;
  const openMax = (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(min-width: 1024px)").matches) ? 168 : 104;
  return (
    <div className="border-t border-[#ececec] bg-white p-2 lg:p-3">
      <div className="mb-1.5 flex items-center justify-between gap-3 text-[12px] text-neutral-500 lg:mb-2">
        {selectMode ? (
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-lavender px-2.5 py-1.5 text-accent">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-[12px] font-bold text-white">{allSelected ? items.length : selectedCount}</span>
            <span className="min-w-0 flex-1 truncate text-[12px] font-medium">
              <span className="font-semibold">Bulk editing {allSelected ? `all ${items.length}` : `${selectedCount} of ${items.length}`} photos</span>
              <span className="hidden sm:inline"> — pick any option below and it applies to every selected photo</span>
            </span>
            {!allSelected && (
              <button type="button" onClick={onSelectAll}
                className="shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold underline underline-offset-2 transition hover:bg-white/50">
                Select all
              </button>
            )}
            <button type="button" onClick={onToggleSelectMode}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-ink">
              <Icon kind="close" className="h-3.5 w-3.5" />Exit<span className="hidden sm:inline"> bulk edit</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button type="button" onClick={canBulk ? onToggleSelectMode : undefined} disabled={!canBulk}
              title={!canBulk ? "Add another photo to edit several at once" : undefined}
              className={cx("rounded-lg px-3 py-1.5 text-[12px] font-semibold transition",
                !canBulk ? "bg-neutral-100 text-neutral-400 cursor-not-allowed" : "bg-neutral-800 text-white hover:bg-neutral-700")}>
              Edit in bulk
            </button>
            <span className="hidden lg:inline text-[12px] font-medium text-neutral-600">{canBulk ? "Apply size, finish & mount to every photo at once" : "Add another photo to edit in bulk"}</span>
          </div>
        )}
        <button type="button" onClick={() => setCollapsed(c => !c)} title={collapsed ? "Show photos" : "Hide photos to enlarge preview"}
          className="flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800">
          <span className="hidden sm:inline">{collapsed ? "Show" : "Hide"}</span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: collapsed ? "rotate(180deg)" : "none", transition: "transform .25s ease" }}><path d="M6 9l6 6 6-6"/></svg>
        </button>
      </div>
      <div style={{ maxHeight: collapsed ? 0 : openMax, opacity: collapsed ? 0 : 1, overflow: "hidden", transition: "max-height .32s ease, opacity .2s ease" }}>
        <div className="flex gap-2 overflow-x-auto overflow-y-visible py-1 px-0.5" onMouseUp={onEndDrag} onMouseLeave={onEndDrag}>
        {items.map((item) => (
          <div key={item.id}
            onMouseEnter={(e) => { if (e.buttons === 1) onDragOver(item.id); }}
            className={cx("relative h-[80px] w-[62px] shrink-0 rounded-lg lg:h-[128px] lg:w-[100px] lg:rounded-xl transition overflow-hidden",
              item.selected ? "ring-2 ring-ink ring-offset-1" : "ring-1 ring-black/10 hover:ring-black/25",
              item.id === currentId ? "shadow-md" : "")}>
            <button type="button"
              onMouseDown={(e) => { if (!selectMode) onStartDrag(item.id, e.shiftKey); }}
              onClick={(e) => selectMode ? onToggleSelect(item.id) : onPick(item.id, e)}
              className="block h-full w-full">
              {item.mode === "collage" && Array.isArray(item.cells) && item.cells.some(c => c && c.url)
                ? <CollageGrid item={item} />
                : <img src={item.artwork} alt={item.name} draggable={false} crossOrigin="anonymous" className="h-full w-full object-cover"
                    style={{ transform: `translate(${item.cropX / 3}px, ${item.cropY / 3}px) scale(${item.zoom})` }} />}

              {(item.selected || selectMode) ? (
                <div className={cx("absolute left-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full transition",
                  item.selected ? "bg-ink text-white" : "bg-white/70 ring-1 ring-inset ring-black/25")}>
                  {item.selected ? <Icon kind="check" className="h-3 w-3" /> : null}
                </div>
              ) : null}
              {item.quantity > 1 ? <div className="absolute right-1.5 bottom-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-800">×{item.quantity}</div> : null}
              {/* configured badge: Editing → In cart → Done → Set up */}
              {!selectMode && (() => {
                if (item.id === currentId)
                  return <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-1 py-0.5 text-[9px] font-semibold bg-black/60 text-white/90"><span>Editing</span></div>;
                if (item.cropConfirmed)
                  return <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-1 py-0.5 text-[9px] font-semibold text-white" style={{ background: "#121670" }}><Icon kind="check" className="h-2.5 w-2.5" /><span>In cart</span></div>;
                if (item.userEdited && allCoreDone && allCoreDone(item))
                  return <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-1 py-0.5 text-[9px] font-semibold text-white" style={{ background: "#121670" }}><Icon kind="check" className="h-2.5 w-2.5" /><span>Done</span></div>;
                return <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-1 py-0.5 text-[9px] font-semibold text-neutral-700 bg-white/80"><span>Set up</span></div>;
              })()}
            </button>
            {!selectMode ? (
              <button type="button" onClick={() => onRemove(item.id)} className="absolute right-1.5 top-1.5 rounded-lg bg-white/90 p-1 text-neutral-600 shadow-sm transition hover:bg-white hover:text-[#c2453a]">
                <Icon kind="trash" className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        ))}
        </div>
      </div>
    </div>
  );
}

/* ---- size picker ------------------------------------------------------- */
function SizeSection({ shape, range, value, onRangeChange, onChange, disabled }) {
  const groups = sizeGroupsByShape[shape] || {};
  const rangeOptions = Object.keys(groups);
  const visible = groups[range] || [];
  return (
    <div className="space-y-3">
      <PillGroup options={rangeOptions} value={range} onChange={onRangeChange} disabled={disabled} compact />
      {range && visible.length > 0 && (
        <div className="grid grid-cols-3 gap-1.5">
          {visible.map((size) => (
            <button key={size} type="button" disabled={disabled} onClick={() => onChange(size)} className={cx(
              "rounded-lg border py-2 text-center text-[12px] font-medium leading-none transition",
              disabled ? "border-neutral-200 bg-neutral-50 text-neutral-400"
                : value === size ? "border-ink bg-ink text-white" : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400")}>
              {size.replace("×", " × ")}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---- border / effects -------------------------------------------------- */
function BorderSection({ border, thickness, color, onToggle, onThicknessChange, onColorChange, disabled }) {
  const colorRef = React.useRef(null);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5">
        <div className="text-sm font-medium">Add border</div>
        <Toggle on={border} onClick={onToggle} disabled={disabled} />
      </div>
      {border ? (
        <div className="space-y-4 anim-fade">
          <div>
            <div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium">Thickness</span><span className="text-neutral-500">{thickness}</span></div>
            <PillGroup options={borderThicknessOptions} value={thickness} onChange={onThicknessChange} disabled={disabled} compact />
          </div>
          <div>
            <div className="mb-2 text-sm font-medium">Color</div>
            <input ref={colorRef} type="color" value={color} onChange={(e) => onColorChange(e.target.value)} className="sr-only" />
            <div className="flex flex-wrap gap-2.5">
              <button type="button" disabled={disabled} onClick={() => colorRef.current && colorRef.current.click()} className="grid h-8 w-8 place-items-center rounded-full border-2 border-dashed border-neutral-300 text-neutral-400 transition hover:border-neutral-500 hover:text-neutral-700">
                <Icon kind="plus" className="h-4 w-4" />
              </button>
              {borderColors.map((sw) => (
                <button key={sw} type="button" disabled={disabled} onClick={() => onColorChange(sw)}
                  className={cx("h-8 w-8 rounded-full border-2 transition", color.toLowerCase() === sw.toLowerCase() ? "border-ink scale-110" : "border-black/10 hover:border-black/30")}
                  style={{ backgroundColor: sw }} />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PriceTag({ children }) {
  return <span className="shrink-0 whitespace-nowrap rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-neutral-700">{children}</span>;
}

function Section({ title, children, action, price }) {
  return (
    <div className="border-t border-[#ececec] py-4 first:border-t-0">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="text-sm font-semibold">{title}</div>
        {(action || price) ? (
          <div className="flex shrink-0 items-center gap-2.5">
            {price ? <PriceTag>{price}</PriceTag> : null}
            {action}
          </div>
        ) : null}
      </div>
      {children}
    </div>
  );
}

/* ---- guided accordion section ----------------------------------------- */
function GuidedSection({ title, state, summary, price, expanded, onToggle, action, children, index }) {
  // state: "done" | "active" | "locked"
  const clickable = state === "done";
  return (
    <div className={cx("rounded-2xl border transition", state === "active" ? "border-ink shadow-sm" : state === "locked" ? "border-neutral-200 bg-neutral-50/60" : "border-neutral-200 bg-white")}>
      <div className="flex w-full items-center gap-3 px-4 py-3">
        <button type="button" disabled={state === "locked"} onClick={clickable ? onToggle : undefined}
          className={cx("flex min-w-0 flex-1 items-center gap-3 text-left", clickable ? "cursor-pointer" : "cursor-default")}>
          <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-bold transition",
            state === "done" ? "bg-check text-white" : state === "active" ? "bg-accent text-white" : "bg-neutral-200 text-neutral-400")}>
            {state === "done" ? <Icon kind="check" className="h-3.5 w-3.5" /> : state === "locked" ? <Icon kind="lock" className="h-3 w-3" /> : index}
          </span>
          <span className="min-w-0 flex-1">
            <span className={cx("block text-sm font-semibold", state === "locked" ? "text-neutral-400" : "text-neutral-900")}>{title}</span>
            {state === "done" && !expanded && summary ? <span className="block truncate text-[12px] text-neutral-500">{summary}</span> : null}
            {state === "locked" ? <span className="block text-[12px] text-neutral-400">Complete the step above first</span> : null}
          </span>
        </button>
        {(action || (price && state !== "locked")) ? (
          <div className="flex shrink-0 items-center gap-2.5">
            {price && state !== "locked" ? <PriceTag>{price}</PriceTag> : null}
            {action}
          </div>
        ) : null}
      </div>
      {(state === "active" || (state === "done" && expanded)) ? (
        <div className="anim-fade px-4 pb-4">
          {children}
        </div>
      ) : null}
    </div>
  );
}

const GUIDE_STEPS = ["shape", "size", "collage", "crop", "finish", "effects", "mount", "hangware"];
function stepDone(it, key) {
  if (!it) return false;
  if (key === "collage") return !!it.collageDone;
  if (key === "effects") return !!it.effectsDone;
  if (key === "crop") return it.mode === "collage" ? true : (!!it.cropDone || !!it.effectsDone);
  if (key === "hangware") return it.mount === "No Mount" || !!it.hangware;
  if (key === "mount") {
    if (!it.mount) return false;
    if (it.mount === "Aluminum Edge" || it.mount === "Aluminum Float") return !!(it.edgeThickness && it.edgeColor);
    return true;
  }
  return it[key] != null;
}
/* steps actually shown for an item: collage/template hide effects (per-photo now) + per-photo crop, No-Mount hides hardware */
function visibleSteps(it) {
  const perPhoto = it && (it.mode === "collage" || it.templateId);
  return GUIDE_STEPS.filter((k) => {
    if (k === "shape" && it && it.templateId) return false;
    if (k === "collage" && !(it && it.mode === "collage")) return false;
    if (k === "crop" && it && (it.mode === "collage" || it.templateId)) return false;
    if (k === "effects" && perPhoto) return false;
    if (k === "hangware" && it && it.mount === "No Mount") return false;
    return true;
  });
}
function allCoreDone(it) { return visibleSteps(it).every((k) => stepDone(it, k)); }

/* mid-truncate: keep first N chars of base name + always show extension */
function midTruncate(str, front = 12) {
  if (!str) return str;
  const dotIdx = str.lastIndexOf('.');
  const ext = dotIdx > 0 ? str.slice(dotIdx) : '';
  const base = dotIdx > 0 ? str.slice(0, dotIdx) : str;
  if (base.length <= front) return str;
  return base.slice(0, front) + '\u2026' + ext;
}
function EditorSidebar({ item, items, selectedCount, totalItems, guided, allItemsDone, cropEditing, onApply, onCellCount, onConfirmCurrent, onAdjustCrop, onExitCrop, onRemove, onEditTemplate, onEditLayout, onMountInfo, onHardwareInfo, onFinishInfo, onHeaderCheckout, onAddToCart }) {
  const [openStep, setOpenStep] = React.useState(null);
  const sidebarRef = React.useRef(null);
  const prevDone = React.useRef(false);
  const shape = item ? item.shape : null;
  const range = item ? item.sizeRange : "Small";
  const size = item ? item.size : null;
  const disabled = !item;

  const batch = totalItems > 1 && selectedCount > 1;
  // Once a print has been fully completed once (everComplete), it stays in the
  // full editor even if a transient change makes a step incomplete — never snap
  // back to the guided stepper for a print the user already finished.
  const isGuided = guided && !!item && !allCoreDone(item) && !item.everComplete;
  const activeKey = item ? visibleSteps(item).find((k) => !stepDone(item, k)) : null;

  React.useEffect(() => { setOpenStep(null); }, [item?.id]);
  // scroll to top when switching to a different image
  React.useEffect(() => {
    if (sidebarRef.current) sidebarRef.current.scrollTop = 0;
  }, [item && item.id]);

  const itemRef = React.useRef(item);
  itemRef.current = item;

  // Auto-enter crop mode ONLY during a genuine first-time setup: a fresh photo
  // progressing through guided has effectsDone:false at the crop step (Effects is
  // step 5, after Crop at step 3). Inherited/propagated items have effectsDone:true,
  // and templates have templateId — neither should ever auto-open crop.
  React.useEffect(() => {
    const it = itemRef.current;
    if (activeKey === "crop" && onAdjustCrop && it && !it.templateId && it.mode !== "collage" && !it.effectsDone) {
      const t = setTimeout(() => onAdjustCrop(), 30);
      return () => clearTimeout(t);
    }
  }, [activeKey]);

  // scroll sidebar to bottom when item just becomes fully Done
  React.useEffect(() => {
    const isDone = !!item && allCoreDone(item) && item.userEdited;
    if (isDone && !prevDone.current && sidebarRef.current) {
      setTimeout(() => {
        if (sidebarRef.current) sidebarRef.current.scrollTop = sidebarRef.current.scrollHeight;
      }, 120);
    }
    prevDone.current = isDone;
  });

  /* shared content renderers (used by both guided & full layouts) */
  const modeToggle = (!item?.templateId && (
    <div className="inline-flex w-full gap-0.5 rounded-full border border-neutral-200 bg-neutral-50 p-0.5">
      {["single", "collage"].map(m => {
        const active = (item?.mode || "single") === m;
        return (
          <button key={m} type="button" disabled={disabled}
            onClick={() => {
              const wasOpen = allCoreDone(item) || item?.userEdited;
              onApply("mode", m);
              if (m === "collage") {
                if (!item?.cells || !item.cells.length) {
                  const seed = item?.artwork ? (window.makePhotoCell ? window.makePhotoCell(item.artwork, item.name, item.fileSize) : { url: item.artwork, name: item.name, fileSize: item.fileSize, cropX: 0, cropY: 0, zoom: 1 }) : null;
                  onApply("cells", [seed, null]);
                }
                if (wasOpen) onApply("collageDone", true);
              }
            }}
            className={cx("flex-1 rounded-full px-3 py-1.5 text-[12px] font-medium transition focus:outline-none",
              active ? "bg-white text-neutral-900 font-semibold shadow-sm ring-1 ring-neutral-200" : "text-neutral-400 hover:text-neutral-600")}>
            {m === "single" ? "Single image" : "Collage"}
          </button>
        );
      })}
    </div>
  ));
  const shapeUI = (
    <div className="space-y-3">
      <PillGroup options={shapes} value={shape} disabled={disabled} onChange={(s) => {
        onApply("shape", s);
        // default orientation: Landscape for Panoramic, Portrait for Rectangle
        if (s === "Panoramic") onApply("orientation", "Landscape");
        else if (s === "Rectangle") onApply("orientation", item?.orientation || "Portrait");
      }} />
      {(shape === "Rectangle" || shape === "Panoramic" || shape === "Square" || !shape) && (
        <div className="flex items-center gap-2">
          <span className="text-[12px] text-neutral-400 shrink-0">Orientation</span>
          <div className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 p-0.5 gap-0.5">
            {["Portrait", "Landscape"].map(ori => {
              const isSquare = shape === "Square" || !shape;
              const active = isSquare ? ori === "Portrait" : (item?.orientation || (shape === "Panoramic" ? "Landscape" : "Portrait")) === ori;
              const isLandscape = ori === "Landscape";
              return (
                <button key={ori} type="button" disabled={disabled || isSquare}
                  onClick={() => onApply("orientation", ori)}
                  className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium transition focus:outline-none",
                    isSquare ? "opacity-40 cursor-not-allowed" : "",
                    active ? "bg-white text-neutral-800 shadow-sm ring-1 ring-neutral-200" : "text-neutral-400 hover:text-neutral-600")}>
                  <svg width="8" height="10" viewBox="0 0 10 12">
                    {isLandscape
                      ? <rect x="0" y="2" width="10" height="8" rx="1" fill="currentColor" opacity={active ? 0.5 : 0.25} />
                      : <rect x="1.5" y="0" width="7" height="12" rx="1" fill="currentColor" opacity={active ? 0.5 : 0.25} />}
                  </svg>
                  {ori}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
  const sizeUI = (
    <SizeSection shape={shape || "Rectangle"} range={range} value={size} disabled={disabled || !shape}
      onRangeChange={(r) => onApply("sizeRange", r)} onChange={(s) => onApply("size", s)} />
  );
  const collageUI = (() => {
    const cnt = Math.max(2, (item?.cells || []).length || 2);
    const variants = collageVariants(cnt);
    const vIdx = Math.max(0, Math.min(variants.length - 1, item?.gridVariant || 0));
    const rotateGrid = (deg) => onApply("gridRotation", ((((item?.gridRotation || 0) + deg) % 360) + 360) % 360);
    const rot = ((((item?.gridRotation || 0) % 360) + 360) % 360);
    return (
      <div className="space-y-3">
        {/* number of photos */}
        <div className="flex items-center justify-between rounded-xl bg-neutral-50 border border-neutral-200 px-3 py-2">
          <span className="text-[12px] font-medium text-neutral-600">Number of photos</span>
          <div className="relative">
            <select value={cnt} disabled={disabled}
              onChange={(e) => onCellCount && onCellCount(parseInt(e.target.value, 10))}
              className="appearance-none rounded-lg border border-neutral-300 bg-white pl-3 pr-8 py-1.5 text-[13px] font-semibold text-neutral-800 focus:outline-none focus:border-neutral-500 cursor-pointer">
              {Array.from({ length: 15 }, (_, i) => i + 2).map(n => <option key={n} value={n}>{n}</option>)}
            </select>
            <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>
        {/* layout presets */}
        <div>
          <div className="mb-1.5 text-[12px] font-medium text-neutral-500">Layout</div>
          <div className="flex gap-2 overflow-x-auto pb-1.5 -mx-0.5 px-0.5">
            {variants.map((v, i) => {
              const lay = rot ? collageLayout(item?.shape, item?.orientation, cnt, rot, i) : v;
              const active = i === vIdx;
              return (
                <button key={i} type="button" disabled={disabled} onClick={() => onApply("gridVariant", i)}
                  className={cx("shrink-0 rounded-xl border-2 p-2 transition", active ? "border-ink bg-neutral-50" : "border-neutral-200 bg-white hover:border-neutral-300")}>
                  <div style={{ display: "grid", gridTemplateColumns: lay.cols, gridTemplateRows: lay.rows, gridTemplateAreas: lay.areas, gap: 2, width: 42, height: 42 }}>
                    {lay.letters.map(l => <div key={l} style={{ gridArea: l }} className={cx("rounded-[1px]", active ? "bg-neutral-400" : "bg-neutral-300")} />)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        {/* grid rotation */}
        <div className="flex items-center gap-2">
          <span className="text-[12px] text-neutral-500 shrink-0">Grid rotation</span>
          <div className="ml-auto flex gap-1.5">
            <button type="button" disabled={disabled} onClick={() => rotateGrid(-90)} title="Rotate grid left"
              className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
            </button>
            <button type="button" disabled={disabled} onClick={() => rotateGrid(90)} title="Rotate grid right"
              className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            </button>
          </div>
        </div>
      </div>
    );
  })();
  const DEFAULT_FINISH = ["Glossy White", "Matte White"];
  const currentFinishIsHidden = item && item.finish && !DEFAULT_FINISH.includes(item.finish);
  const finishUI = (
    <div className="space-y-2">
      <PillGroup options={currentFinishIsHidden ? [...DEFAULT_FINISH, item.finish] : DEFAULT_FINISH}
        value={item ? item.finish : null} disabled={disabled} onChange={(f) => onApply("finish", f)} />
      <button type="button" onClick={onFinishInfo}
        className="text-[12px] font-medium text-neutral-500 hover:text-ink transition underline-offset-2 hover:underline">
        More options (Glossy Silver, Matte Silver)
      </button>
    </div>
  );
  const AI_STYLES = [
    { id: null, label: "None", sub: null,
      preview: RES("aiNonePreview", "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=120&q=80") },
    { id: "cartoon-classic", label: "Cartoon", sub: "Classic",
      filter: "saturate(1.8) contrast(1.4) brightness(1.05)",
      preview: RES("aiCartoonClassic", "uploads/Screenshot 2026-06-24 at 4.44.37 PM.png") },
    { id: "cartoon-funny", label: "Cartoon", sub: "Funny",
      filter: "saturate(2.4) contrast(1.6) hue-rotate(15deg) brightness(1.1)",
      preview: RES("aiCartoonFunny", "uploads/Screenshot 2026-06-24 at 4.45.07 PM.png") },
  ];
  const effectsUI = (
    <div className="space-y-4">
      <BorderSection
        border={item ? item.border : false}
      thickness={item ? item.borderThickness : '1/4"'}
      color={item ? item.borderColor : "#000000"}
      disabled={disabled}
      onToggle={() => onApply("border", !(item && item.border))}
      onThicknessChange={(v) => onApply("borderThickness", v)}
      onColorChange={(v) => onApply("borderColor", v)} />
      {/* AI Style */}
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400 mb-2">AI Style</div>
        <div className="flex gap-2 flex-wrap">
          {AI_STYLES.map(s => {
            const active = (item?.aiStyle ?? null) === s.id;
            return (
              <button key={s.id ?? "none"} type="button" disabled={disabled} onClick={() => onApply("aiStyle", s.id)}
                className={cx("flex flex-col items-center gap-1 rounded-xl border-2 p-1.5 transition",
                  active ? "border-ink" : "border-neutral-200 hover:border-neutral-400")}>
                <div className="h-14 w-14 rounded-lg overflow-hidden bg-neutral-100">
                  <img src={s.preview} alt={s.label} draggable={false}
                    className="h-full w-full object-cover" />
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
      {isGuided ? (
        <div className="pt-1">
          <button type="button" disabled={disabled} onClick={() => onApply("effectsDone", true)}
            className="w-full rounded-xl px-4 py-2.5 text-[13px] font-semibold bg-ink text-white transition hover:bg-neutral-800">
            {item && (item.border || item.aiStyle) ? "Looks good — next step" : "Skip — no effects"}
          </button>
        </div>
      ) : null}
    </div>
  );
  const curMounts = mountsForSize ? mountsForSize(item && item.size) : mounts;
  const isSmall = item && item.size === "5×7";
  const edgePrices = isSmall ? { "0.75\"": 25.95, "1.25\"": 31.95 } : { "0.75\"": 33.95, "1.25\"": 41.95 };
  const floatPrices = { "0.75\"": 10.95, "1.25\"": 14.95 };
  const mountUI = (
    <div className="space-y-3">
      <PillGroup options={curMounts} value={item ? item.mount : null} disabled={disabled} onChange={(m) => {
        onApply("mount", m);
        if (m === "Aluminum Edge" || m === "Aluminum Float") {
          onApply("edgeThickness", null);
          onApply("edgeColor", null);
        }
        // For a print already fully set up once (e.g. edited from the cart),
        // switching to a mount that needs hardware shouldn't drop it into an
        // incomplete "Finish setting up" dead-end — keep a default hardware so it
        // stays complete (the user can still change it). First-time guided prints
        // (not everComplete) still require an explicit hardware pick.
        if (item && item.everComplete && m && m !== "No Mount" && !item.hangware) {
          onApply("hangware", "Hook Mount");
        }
      }} />
      {item && (item.mount === "Aluminum Edge" || item.mount === "Aluminum Float") && (

        <div className="mt-2 rounded-xl border border-neutral-100 bg-neutral-50 px-3 py-2.5 space-y-2.5">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400 w-16 shrink-0">Thickness</span>
            <div className="flex gap-1.5">
              {['0.75"', '1.25"'].map(t => (
                <button key={t} type="button" disabled={disabled}
                  onClick={() => onApply("edgeThickness", t)}
                  className={cx("rounded-md border px-2.5 py-1 text-[12px] font-medium transition",
                    item.edgeThickness === t ? "border-neutral-700 bg-neutral-800 text-white" : "border-neutral-200 text-neutral-600 hover:border-neutral-400 bg-white")}>
                  {t}
                </button>
              ))}
            </div>
            <span className="text-[12px] text-neutral-500 ml-auto">{item.edgeThickness ? money(item.edgeThickness === '0.75"' ? (item.mount === "Aluminum Float" ? 10.95 : 25.95) : (item.mount === "Aluminum Float" ? 14.95 : 31.95)) : ""}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400 w-16 shrink-0">Color</span>
            <div className="flex gap-1.5">
              {["Black", "Silver"].map(c => (
                <button key={c} type="button" disabled={disabled}
                  onClick={() => onApply("edgeColor", c)}
                  className={cx("inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium transition",
                    item.edgeColor === c ? "border-neutral-700 bg-neutral-800 text-white" : "border-neutral-200 text-neutral-600 hover:border-neutral-400 bg-white")}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c === "Black" ? "#1a1a1a" : "#c8c8c8", border: c === "Black" ? "1.5px solid rgba(255,255,255,0.35)" : "1px solid rgba(0,0,0,0.15)" }} />
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
  const mountAction = <button type="button" onClick={onMountInfo} className="text-[12px] font-semibold text-ink underline-offset-2 hover:underline">View details</button>;
  const hangAction = <button type="button" onClick={onHardwareInfo} className="text-[12px] font-semibold text-ink underline-offset-2 hover:underline">View details</button>;
  const DEFAULT_HANG = ["Hook Mount", "Cleat Mount"];
  const currentHangIsHidden = item && item.hangware && !DEFAULT_HANG.includes(item.hangware);
  const hangUI = (
    <div className="space-y-2">
      <PillGroup options={currentHangIsHidden ? [...DEFAULT_HANG, item.hangware] : DEFAULT_HANG}
        value={item ? item.hangware : null} disabled={disabled}
        onChange={(h) => onApply("hangware", h)} />
      <button type="button" onClick={onHardwareInfo}
        className="text-[12px] font-medium text-neutral-500 hover:text-ink transition underline-offset-2 hover:underline">
        More options (Pre-Installed, Hook + Wire)
      </button>
    </div>
  );

  const STEP_DEFS = {
    shape: { title: "Shape", content: shapeUI, summary: item && item.shape ? `${item.shape}${item.shape !== "Square" ? " · " + (item.orientation || "Portrait") : ""}` : null },
    size: { title: "Size", content: sizeUI, summary: item && item.size ? item.size.replace("×", " × ") + "″" : null,
      price: item && item.size ? money(unitPrice({...item, mount: null, hangware: null, border: false})) : null },
    collage: { title: "Collage", content: collageUI, summary: item && item.mode === "collage" ? `${Math.max(2, (item.cells || []).length)} photos` : null,
      action: <button type="button" onClick={() => onApply("collageDone", true)} className="rounded-lg bg-ink px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-neutral-800">{item && item.collageDone ? "Done" : "Looks good"}</button> },
    crop: { title: "Crop & position", summary: item && (item.cropDone || item.effectsDone) ? "Confirmed" : null,
      content: (
        <p className="text-[13px] text-neutral-500">Drag the photo to reposition it within the print frame. Scroll or pinch to zoom.</p>
      ),
      action: (cropEditing || (item && !item.cropDone && !item.effectsDone))
        ? null
        : <button type="button" onClick={() => { if (typeof onAdjustCrop === "function") onAdjustCrop(); }} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-neutral-700 transition hover:border-neutral-400"><Icon kind="crop" className="h-3.5 w-3.5" />Crop</button>
    },
    finish: { title: "Finish", content: finishUI, summary: item && item.finish, action: <button type="button" onClick={onFinishInfo} className="text-[12px] font-semibold text-ink underline-offset-2 hover:underline">View details</button> },
    effects: { title: "Effects", content: effectsUI, summary: item ? (item.border ? `Border · ${item.borderThickness}` : "No border") : null,
      price: item && item.border ? "+$2.50" : null,
      action: null },
    mount: { title: "Mounting & display", content: mountUI, action: mountAction,
      price: item && item.mount && item.mount !== "No Mount" ? (() => { const d = mountDetails[item.mount]; return d && d.price > 0 ? `+${money(d.price)}` : null; })() : null,
      summary: item && (item.mount === "Aluminum Edge" || item.mount === "Aluminum Float")
        ? (item.edgeThickness && item.edgeColor ? `${item.mount} · ${item.edgeThickness} · ${item.edgeColor}` : `${item.mount} — select thickness & color`)
        : item && item.mount },
    hangware: { title: "Hanging hardware", content: hangUI, action: hangAction, summary: item && item.hangware,
      price: item && item.hangware ? (() => { const d = hangwareDetails[item.hangware]; return d && d.price > 0 ? `+${money(d.price)}` : null; })() : null },
  };

  return (
      <aside ref={sidebarRef} className="flex w-full flex-col min-h-0 flex-1 overflow-y-auto lg:w-[380px] lg:flex-none lg:shrink-0 border-t lg:border-t-0 lg:border-l border-[#e8e8e8] bg-white">
      {batch ? (
        <div className="sticky top-0 z-10 flex items-center gap-2 bg-lavender px-4 py-2.5 text-[13px] font-medium text-accent shadow-sm">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold text-white">{selectedCount}</span>
          Editing {selectedCount} photos — changes apply to all
        </div>
      ) : null}
      {/* FIX 5 — photo X of Y in sidebar header so user knows where they are */}
      <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#ececec] bg-white p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className="text-[15px] font-semibold truncate" title={item ? item.name + (item.name.includes('.') ? '' : ' (no extension)') : ""}>{item ? midTruncate(item.name) : "No photo selected"}</div>
            {item && totalItems > 1 ? (
              <span className="shrink-0 rounded-md bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-600">
                {items ? (items.findIndex(i => i.id === item.id) + 1) || 1 : 1} / {totalItems}
              </span>
            ) : null}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-neutral-500">
            {item ? <>{money(unitPrice(item))} each{item.artwork ? <span className="ml-2 text-neutral-400">· <window.PixelDims url={item.artwork} /></span> : null}</> : "Upload a photo to begin."}
          </div>
        </div>
        <button type="button" disabled={disabled} onClick={onRemove} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-[#c2453a] disabled:opacity-30">
          <Icon kind="trash" className="h-[18px] w-[18px]" />
        </button>
      </div>

      {cropEditing ? (
        <div className="sticky top-[68px] z-[9] flex items-center gap-2 border-b border-[#ececec] bg-[#f4f6fb] px-4 py-2.5 text-[12px] font-medium text-accent">
          <Icon kind="crop" className="h-3.5 w-3.5 shrink-0" />
          <span>Adjust the crop, then press Done to edit other options.</span>
        </div>
      ) : null}

      {item && item.templateId && onEditTemplate ? (
        <div className="px-4 pt-3">
          <button type="button" onClick={onEditTemplate}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white py-2.5 text-[13px] font-semibold text-neutral-800 transition hover:border-neutral-400 hover:bg-neutral-50">
            <Icon kind="crop" className="h-4 w-4" />Edit template photos & text
          </button>
        </div>
      ) : null}

      <div className={cx("px-4 pb-6 transition-opacity", cropEditing ? "pointer-events-none select-none opacity-40" : "")}>
        {!batch && item && allCoreDone(item) && !item.userEdited ? (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-accent/25 bg-lavender/60 p-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-accent">
              <Icon kind="check" className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              {/* FIX 4 — clearer, more actionable copy */}
              <div className="text-[13px] font-semibold text-ink">Same settings as print #1 — keep or adjust below.</div>
            </div>
            <button type="button" onClick={() => onConfirmCurrent && onConfirmCurrent()}
              className="shrink-0 rounded-lg bg-ink px-3 py-2 text-[12px] font-semibold text-white transition hover:bg-neutral-800">
              Keep these
            </button>
          </div>
        ) : null}

        {modeToggle && (
          <div className="pt-3">{modeToggle}</div>
        )}

        {isGuided ? (
          <div className={cx("pt-4", modeToggle ? "" : "border-t border-[#ececec]")}>
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-semibold">Set up this print</div>
              <div className="text-[12px] font-medium text-neutral-500">
                {visibleSteps(item).filter((k) => stepDone(item, k)).length} / {visibleSteps(item).length}
              </div>
            </div>
            <div className="space-y-2.5">
              {visibleSteps(item).map((key, i) => {
                const def = STEP_DEFS[key];
                const done = stepDone(item, key);
                const state = done ? "done" : key === activeKey ? "active" : "locked";
                return (
                  <GuidedSection key={key} index={i + 1} title={def.title} state={state}
                    summary={def.summary} price={def.price} action={state === "active" || openStep === key ? def.action : null}
                    expanded={openStep === key} onToggle={() => setOpenStep((p) => (p === key ? null : key))}>
                    {def.content}
                  </GuidedSection>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {!(item && item.templateId) && <Section title="Shape">{shapeUI}</Section>}
            <Section title="Size" price={item && item.size ? money(unitPrice({...item, mount: null, hangware: null, border: false})) : null}>{sizeUI}</Section>
            {item && item.mode === "collage" && <Section title="Collage">{collageUI}</Section>}
            {item && item.mode === "collage"
              ? <Section title="Photos"><button type="button" disabled={disabled} onClick={() => onEditLayout && onEditLayout()} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-[12px] font-semibold text-neutral-800 transition hover:border-neutral-400 hover:bg-neutral-50 disabled:opacity-40"><Icon kind="crop" className="h-3.5 w-3.5" />Edit photos & effects</button></Section>
              : item && item.templateId
              ? null
              : <Section title="Crop & position"><button type="button" disabled={disabled} onClick={onAdjustCrop} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-[12px] font-semibold text-neutral-800 transition hover:border-neutral-400 hover:bg-neutral-50 disabled:opacity-40"><Icon kind="crop" className="h-3.5 w-3.5" />Adjust crop</button></Section>}
            <Section title="Finish" action={<button type="button" onClick={onFinishInfo} className="text-[12px] font-semibold text-ink underline-offset-2 hover:underline">View details</button>}>{finishUI}</Section>
            {!(item && (item.mode === "collage" || item.templateId)) && (
              <Section title="Effects" price={item && item.border ? "+$2.50" : null}>{effectsUI}</Section>
            )}
            <Section title="Mounting & display" action={mountAction} price={item && item.mount && item.mount !== "No Mount" ? (() => { const d = mountDetails[item.mount]; return d && d.price > 0 ? `+${money(d.price)}` : null; })() : null}>{mountUI}</Section>
            {item && item.mount !== "No Mount"
              ? <Section title="Hanging hardware" action={hangAction} price={item && item.hangware ? (() => { const d = hangwareDetails[item.hangware]; return d && d.price > 0 ? `+${money(d.price)}` : null; })() : null}>{hangUI}</Section>
              : <Section title="Hanging hardware"><div className="text-[12px] text-neutral-400 italic">Not applicable — no mount selected</div></Section>}
            {item && item.mount ? (
              <Section title="Quantity">
                <Stepper value={item ? item.quantity : 1} disabled={disabled}
                  onDec={() => item && onApply("quantity", Math.max(1, item.quantity - 1))}
                  onInc={() => item && onApply("quantity", item.quantity + 1)} />
              </Section>
            ) : null}
          </>
        )}
      </div>

      {/* FIX 2 — sticky CTA at bottom of sidebar so user never has to scroll back up */}
      {item && onHeaderCheckout ? (() => {
        const complete = !!(allCoreDone && allCoreDone(item) && item.userEdited);
        const fromCart = !!item.everInCart; // has actually been added to the cart before
        let label, subtitle, onClick, isDisabled;
        if (!fromCart) {
          // FIRST-TIME setup — original behavior: add to cart
          label = "Add this print to cart";
          subtitle = "We'll ask you to confirm the crop when adding to cart.";
          onClick = onAddToCart || onHeaderCheckout;
          isDisabled = !complete;
        } else if (!complete) {
          // returning to an in-cart print but a change left it incomplete
          label = "Finish setting up this print";
          subtitle = "Complete the remaining option above to continue.";
          onClick = undefined;
          isDisabled = true;
        } else if (item.cropConfirmed) {
          label = "Go to checkout";
          subtitle = "Changes are saved · this print is in your cart.";
          onClick = onHeaderCheckout;
          isDisabled = false;
        } else {
          // in-cart print edited — needs a quick re-confirm before checkout
          label = "Review changes & go to checkout";
          subtitle = "We'll confirm the crop, then take you to checkout.";
          onClick = onAddToCart || onHeaderCheckout;
          isDisabled = false;
        }
        return (
        <div className={cx("border-t border-[#ececec] bg-white p-4 mt-2 transition-opacity", cropEditing ? "pointer-events-none select-none opacity-40" : "")}>
          <ActionButton onClick={onClick} className="w-full" disabled={isDisabled}>
            <span className="inline-flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
              {label}
            </span>
          </ActionButton>
          <p className="mt-2 text-center text-[11px] text-neutral-400">{subtitle}</p>
          {!allItemsDone && items && (() => {
            const unfinished = items.filter(i => !(allCoreDone && allCoreDone(i) && i.userEdited));
            if (!unfinished.length) return null;
            return (
              <div className="mt-2 text-center text-[12px] text-neutral-500">
                {unfinished.length} more photo{unfinished.length === 1 ? "" : "s"} not yet set up
              </div>
            );
          })()}
        </div>
        );
      })() : null}
    </aside>
  );
}

Object.assign(window, { PrintFrame, PreviewStage, ThumbRail, SizeSection, BorderSection, GuidedSection, EditorSidebar, allCoreDone, InteractiveCropOverlay, CollageGrid });
