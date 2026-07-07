/* ===========================================================================
   app.jsx — main application: state, wiring, render
=========================================================================== */
const {
  cx, money, uid, makeItem, SAMPLE_ITEMS, SAMPLE_DEFS,
  sizeGroupsByShape, FIRST_TIME_DISCOUNT, BULK_DISCOUNT, BULK_THRESHOLD,
  Icon, Wordmark, ActionButton,
  PreviewStage, ThumbRail, EditorSidebar,
  MountInfoModal, HardwareModal, CropModal, FinishInfoModal, CollageCellModal,
  pricing, ReviewSidebar, CheckoutFlow, CartView, OrderConfirmed,
  useTweaks, TweaksPanel, TweakSection, TweakRadio, TweakColor, allCoreDone,
} = window;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "backdrop": "Light",
  "corners": "Sharp",
  "bannerTheme": "Lavender",
  "editorFlow": "Guided",
  "headings": "Serif"
}/*EDITMODE-END*/;

const BACKDROPS = {
  Light: { bg: "#FAFAFA", dark: false },
  Cool: { bg: "#edf0f6", dark: false },
  Gallery: { bg: "#1d1d1f", dark: true },
};
const BANNER_THEMES = {
  Lavender: { bg: "#DAE2F4", strong: "#121670", soft: "#3a4093", border: "#8CACD8" },
  Indigo: { bg: "#121670", strong: "#ffffff", soft: "#b6bbe6", border: "#0c0f55" },
  Plain: { bg: "#ffffff", strong: "#161616", soft: "#6b6b78", border: "#ececef" },
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const backdrop = BACKDROPS[t.backdrop] || BACKDROPS.Light;
  const banner = BANNER_THEMES[t.bannerTheme] || BANNER_THEMES.Lavender;
  const corners = t.corners === "Soft" ? 12 : 6;
  const guided = t.editorFlow !== "All open";

  const [items, setItems] = React.useState(SAMPLE_ITEMS);
  const [currentId, setCurrentId] = React.useState(SAMPLE_ITEMS[0] ? SAMPLE_ITEMS[0].id : "");
  const [lastSelectedId, setLastSelectedId] = React.useState(SAMPLE_ITEMS[0] ? SAMPLE_ITEMS[0].id : "");
  const [order, setOrder] = React.useState(null);
  const [checkoutActive, setCheckoutActive] = React.useState(false); // review modal
  const confirmedIdsRef = React.useRef(new Set());
  const [cropMode, setCropMode] = React.useState(false); // inline canvas edit
  const [reviewIds, setReviewIds] = React.useState(null); // snapshot of item ids to review (null = all)
  const [cropReturn, setCropReturn] = React.useState(false); // return to review modal after inline edit
  const [cropEditing, setCropEditing] = React.useState(false);
  const [hardwareInfoOpen, setHardwareInfoOpen] = React.useState(false);
  const [mountInfoOpen, setMountInfoOpen] = React.useState(false);
  const [finishInfoOpen, setFinishInfoOpen] = React.useState(false);
  const [cartToast, setCartToast] = React.useState(false);
  const checkoutIntentRef = React.useRef(false);
  const [cartActive, setCartActive] = React.useState(false);
  const [greetingCards, setGreetingCards] = React.useState([]);
  const [selectMode, setSelectMode] = React.useState(false);
  const [viewMode, setViewMode] = React.useState("studio");
  const [library, setLibrary] = React.useState([]);
  const [addPhotosOpen, setAddPhotosOpen] = React.useState(false);
  const [addPhotosTab, setAddPhotosTab] = React.useState("upload");
  const [librarySel, setLibrarySel] = React.useState(() => new Set());
  const [libraryView, setLibraryView] = React.useState("grid");
  const [signedIn, setSignedIn] = React.useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = React.useState(false);
  const [templateBannerDismissed, setTemplateBannerDismissed] = React.useState(false);
  const [templateEditor, setTemplateEditor] = React.useState(null);

  // Deep-link: ?template=tpl-id opens the template editor on load
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tplId = params.get("template");
    if (tplId && window.TEMPLATE_DEFS) {
      const tpl = window.TEMPLATE_DEFS.find(t => t.id === tplId);
      if (tpl) setTemplateEditor({ tpl, photos: {}, texts: {} });
    }
  }, []);

  const fileRef = React.useRef(null);
  const cellFileRef = React.useRef(null);
  const cellTargetRef = React.useRef(0);
  const dragRef = React.useRef({ active: false, sx: 0, sy: 0, ox: 0, oy: 0 });
  const thumbDrag = React.useRef({ active: false, anchor: "" });

  const currentItem = items.find((i) => i.id === currentId) || null;
  const readyCount = items.filter((i) => i.cropConfirmed).length;
  const needsCropCount = items.length - readyCount;
  const selectedCount = Math.max(1, items.filter((i) => i.selected).length);
  // lazy-load pricing to handle async script load order
  const p = window.pricing ? window.pricing(items, 0) : { subtotal: 0, discount: 0, bulkDiscount: 0, shipping: 0, total: 0 };

  const hasRail = items.length > 1;
  const previewWidth = !currentItem ? 400 : currentItem.shape === "Panoramic" ? (hasRail ? 560 : 680) : currentItem.shape === "Square" ? (hasRail ? 420 : 540) : (hasRail ? 360 : 460);
  const cropWidth = !currentItem ? 320 : currentItem.shape === "Panoramic" ? 460 : currentItem.shape === "Square" ? 360 : 320;

  /* ---- targeting (batch edit) ---- */
  const targetIds = () => {
    const ids = items.filter((i) => i.selected).map((i) => i.id);
    return ids.length ? ids : currentId ? [currentId] : [];
  };
  const applySetting = (key, value) => {
    const ids = new Set(targetIds());
    setItems((prev) => {
      // 1. Apply to target items
      const updated = prev.map((item) => {
        if (!ids.has(item.id)) return item;
        const next = { ...item, [key]: value, userEdited: true };
        if (key === "shape") {
          const r = Object.keys(sizeGroupsByShape[value] || {})[0] || "Small";
          next.sizeRange = item.fresh ? null : r;
          next.size = item.size == null ? null : (sizeGroupsByShape[value] || {})[next.sizeRange || r][0];
          next.cropConfirmed = false;
        }
        if (key === "sizeRange") {
          next.size = item.size == null ? null : (sizeGroupsByShape[item.shape] || {})[value][0];
        }
        if ((key === "size" || key === "sizeRange" || key === "shape" || key === "orientation") && item[key] !== value) next.cropConfirmed = false;
        // ANY spec edit to an in-cart print clears its review confirmation, so it is
        // routed back through the review modal before checkout. Internal step flags
        // (effectsDone/cropDone/collageDone) and the userEdited marker don't count.
        const SPEC_KEYS = ["shape","size","sizeRange","orientation","finish","mount","hangware","edgeThickness","edgeColor","border","borderColor","borderThickness","aiStyle","quantity","cells","gridVariant","mode"];
        if (SPEC_KEYS.includes(key) && item[key] !== value) next.cropConfirmed = false;
        // once a print has all core steps, it's no longer an untouched "fresh"
        // photo — clearing the flag stops propagation from ever overwriting it.
        // everComplete latches true forever so the editor never snaps back to the
        // guided stepper after a later edit makes a step transiently incomplete.
        if (allCoreDone(next)) { next.fresh = false; next.everComplete = true; }
        return next;
      });
      // 2. Propagate to all OTHER fresh/locked photos as silent defaults
      const configured = updated.find((i) => ids.has(i.id));
      if (configured && configured.fresh) {
        return updated.map((item) => {
          // never touch the targeted items, non-fresh items, or any photo the
          // user has already confirmed / fully configured (protects "Done" prints)
          if (ids.has(item.id) || !item.fresh || item.userEdited || allCoreDone(item)) return item;
          const prop = { ...item, [key]: value };
          if (key === "shape") {
            const r = Object.keys(sizeGroupsByShape[value] || {})[0] || "Small";
            prop.sizeRange = r;
            prop.size = null; // keep size locked until user picks for this photo
          }
          if (key === "sizeRange") {
            prop.size = null;
          }
          return prop;
        });
      }
      return updated;
    });
  };
  const updateCurrent = (patch) => {
    if (!currentId) return;
    setItems((prev) => prev.map((i) => (i.id === currentId ? { ...i, ...patch } : i)));
  };

  /* ---- collage cells ---- */
  const [collageCellIdx, setCollageCellIdx] = React.useState(null);
  const onCell = (i, action) => {
    setCollageCellIdx(i);
  };
  const commitCells = (cells) => {
    if (!currentItem) return;
    updateCurrent({ cells });
  };
  const setCellCount = (n) => {
    if (!currentItem) return;
    n = Math.max(2, Math.min(16, n));
    const cells = (currentItem.cells || []).slice();
    if (n > cells.length) { while (cells.length < n) cells.push(null); }
    else { cells.length = n; }
    updateCurrent({ cells, gridVariant: 0 });
  };

  // When any item completes guided setup, apply its settings to all other
  // not-yet-touched items. Skip sentinel is `userEdited` (set the moment the user
  // changes anything), so we never clobber a print the user has worked on. A
  // match-guard prevents re-render loops once an item already mirrors firstDone.
  React.useEffect(() => {
    const firstDone = items.find(i => allCoreDone(i) && i.userEdited);
    if (!firstDone) return;
    const matchesInherited = (i) =>
      i.effectsDone && i.cropDone &&
      i.shape === firstDone.shape && i.orientation === firstDone.orientation &&
      i.sizeRange === firstDone.sizeRange && i.size === firstDone.size &&
      i.finish === firstDone.finish && i.mount === firstDone.mount &&
      i.hangware === firstDone.hangware;
    const needsInherit = (i) =>
      i.id !== firstDone.id && !i.userEdited && !i.templateId && i.mode !== "collage" && !matchesInherited(i);
    if (!items.some(needsInherit)) return;
    setItems(prev => prev.map(i => {
      if (!needsInherit(i)) return i;
      return {
        ...i,
        shape: firstDone.shape,
        orientation: firstDone.orientation,
        sizeRange: firstDone.sizeRange,
        size: firstDone.size,
        finish: firstDone.finish,
        effects: firstDone.effects,
        border: firstDone.border,
        borderColor: firstDone.borderColor,
        borderThickness: firstDone.borderThickness,
        aiStyle: firstDone.aiStyle,
        mount: firstDone.mount,
        edgeThickness: firstDone.edgeThickness,
        edgeColor: firstDone.edgeColor,
        hangware: firstDone.hangware,
        effectsDone: true,
        cropDone: true,
        fresh: false,
        everComplete: true,
        userEdited: false, // still needs explicit confirmation (shows "Keep these" banner)
      };
    }));
  }, [items.length, items.filter(i => allCoreDone(i) && i.userEdited).length, items.filter(i => i.userEdited).length]);
  const selectThumbnail = (id, e) => {
    setCropEditing(false);
    const isShift = !!(e && e.shiftKey);
    setItems((prev) => {
      if (isShift) {
        // additive batch select: toggle this image in/out of the selection
        const next = prev.map((it) => (it.id === id ? { ...it, selected: !it.selected } : it));
        // never leave the selection empty
        if (!next.some((i) => i.selected)) return prev.map((it) => ({ ...it, selected: it.id === id }));
        return next;
      }
      const clicked = prev.find((i) => i.id === id);
      const total = prev.filter((i) => i.selected).length;
      if (clicked && clicked.selected && total > 1) return prev;
      return prev.map((it) => ({ ...it, selected: it.id === id }));
    });
    setCurrentId(id);
    setLastSelectedId(id);
  };
  const toggleSelect = (id) => selectThumbnail(id, { shiftKey: true });
  const selectAllThumbs = () => setItems((prev) => prev.map((it) => ({ ...it, selected: true })));
  const startThumbDrag = (id, shiftKey) => {
    if (shiftKey) return; // shift-click is handled as an additive toggle on click
    thumbDrag.current = { active: true, anchor: id };
    setLastSelectedId(id);
    setCurrentId(id);
    setItems((prev) => prev.map((it) => ({ ...it, selected: it.id === id })));
  };
  const dragOverThumb = (id) => {
    if (!thumbDrag.current.active) return;
    setItems((prev) => {
      const a = prev.findIndex((i) => i.id === thumbDrag.current.anchor);
      const b = prev.findIndex((i) => i.id === id);
      if (a === -1 || b === -1) return prev;
      const [from, to] = a < b ? [a, b] : [b, a];
      return prev.map((it, idx) => ({ ...it, selected: idx >= from && idx <= to }));
    });
    setCurrentId(id);
  };
  const endThumbDrag = () => { thumbDrag.current.active = false; };

  /* ---- remove ---- */
  const removeImage = (id) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      if (!next.length) {
        setCurrentId(""); setLastSelectedId(""); setCheckoutActive(false); setCropMode(false); setCropEditing(false);
        return [];
      }
      const norm = next.some((i) => i.selected) ? next : next.map((it, idx) => ({ ...it, selected: idx === 0 }));
      if (id === currentId) setCurrentId(norm[0].id);
      if (id === lastSelectedId) setLastSelectedId(norm[0].id);
      return norm;
    });
  };

  /* ---- crop ---- */
  const changeZoom = (d) => { if (currentItem) updateCurrent({ zoom: Math.max(0.8, Math.min(2.6, +(currentItem.zoom + d).toFixed(2))) }); };
  const cropDragHandlers = {
    onMouseDown: (e) => { if (currentItem) dragRef.current = { active: true, sx: e.clientX, sy: e.clientY, ox: currentItem.cropX, oy: currentItem.cropY }; },
    onMouseMove: (e) => { if (dragRef.current.active && currentItem) updateCurrent({ cropX: dragRef.current.ox + (e.clientX - dragRef.current.sx), cropY: dragRef.current.oy + (e.clientY - dragRef.current.sy), cropConfirmed: false }); },
    onMouseUp: () => { dragRef.current.active = false; },
    onMouseLeave: () => { dragRef.current.active = false; },
  };
  const approveCropAndNext = () => {
    if (!currentId) return;
    const next = items.map((i) => (i.id === currentId ? { ...i, cropConfirmed: true, everInCart: true } : i));
    setItems(next);
    const pending = next.filter((i) => !i.cropConfirmed);
    if (pending.length) setCurrentId(pending[0].id);
    else { setCropMode(false); setCheckoutActive(true); }
  };

  /* ---- inline (on-canvas) crop editing ---- */
  // enter editing a specific photo; returnToReview re-opens the review modal on Done
  const startCropEdit = (id, returnToReview) => {
    if (id) setCurrentId(id);
    setCropReturn(!!returnToReview);
    setCropMode(false);
    setCropEditing(true);
  };
  // editing sidebar: adjust the focused photo, no review return
  const adjustCurrentCrop = () => { if (currentId) startCropEdit(currentId, false); };
  // finish editing the current photo
  const doneCropEdit = () => {
    if (!currentId) { setCropEditing(false); return; }
    // cropReturn = launched from the review-before-cart flow → confirms crop for cart.
    // Otherwise this is normal setup → only mark the crop step done, NOT in-cart.
    const next = items.map((i) => (i.id === currentId
      ? { ...i, cropDone: true, ...(cropReturn ? { cropConfirmed: true, everInCart: true } : {}) }
      : i));
    setItems(next);
    if (cropReturn) {
      // sequential gate: jump to the next photo still needing a crop, else back to review
      const pending = next.filter((i) => !i.cropConfirmed);
      if (pending.length) { setCurrentId(pending[0].id); return; }
      setCropEditing(false); setCropMode(true);
    } else {
      setCropEditing(false);
    }
  };
  const cropProgress = (cropEditing && cropReturn)
    ? { index: items.filter((i) => i.cropConfirmed).length + 1, total: items.length }
    : null;
  // when reviewing, only show the snapshot of prints that needed a check
  const reviewList = reviewIds ? items.filter((i) => reviewIds.includes(i.id)) : items;
  const reviewNeedsCount = reviewList.filter((i) => !i.cropConfirmed).length;

  /* ---- account: returning-customer sign in ---- */
  // Simulated auth. Signing in restores the shopper's previously uploaded
  // photos into their library and opens it so they can reuse them.
  const handleSignIn = () => {
    const exts = [".jpg", ".jpeg", ".png", ".jpg", ".heic", ".png"];
    const daysAgo = [2, 5, 9, 16, 24, 38];
    setLibrary(prev => {
      const existing = new Set(prev.map(l => l.artwork));
      const restored = (SAMPLE_DEFS || [])
        .filter(d => !existing.has(d.url))
        .map((d, i) => ({
          id: uid(),
          name: `${d.name}${exts[i % exts.length]}`,
          artwork: d.url,
          fileSize: null,
          uploadedAt: Date.now() - (daysAgo[i % daysAgo.length] || (i + 1) * 4) * 86400000,
        }));
      return [...restored, ...prev];
    });
    setSignedIn(true);
    setAccountMenuOpen(false);
    // take them straight to their library
    setLibrarySel(new Set());
    setAddPhotosTab("upload");
    setAddPhotosOpen(true);
  };

  // close the account menu on outside click
  React.useEffect(() => {
    if (!accountMenuOpen) return;
    const onDoc = (e) => { if (!e.target.closest("[data-account-root]")) setAccountMenuOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [accountMenuOpen]);

  /* ---- upload ---- */
  const addFromLibrary = (libItem) => {
    setLibraryOpen(false);
    const firstDone = items.find(i => i.effectsDone);
    const newItem = makeItem({
      id: uid(), name: libItem.name, url: libItem.artwork,
      ...(firstDone && guided ? {
        shape: firstDone.shape, orientation: firstDone.orientation, sizeRange: firstDone.sizeRange, size: firstDone.size,
        finish: firstDone.finish, effects: firstDone.effects, effectsDone: true, aiStyle: firstDone.aiStyle,
        mount: firstDone.mount, hangware: firstDone.hangware, edgeThickness: firstDone.edgeThickness, edgeColor: firstDone.edgeColor,
        border: firstDone.border, borderThickness: firstDone.borderThickness, borderColor: firstDone.borderColor,
        cropDone: true, fresh: false, everComplete: true,
      } : { fresh: !firstDone }),
    }, items.length);
    setItems(prev => [...prev.map(i => ({ ...i, selected: false })), { ...newItem, selected: true }]);
    setCurrentId(newItem.id);
    setLastSelectedId(newItem.id);
  };

  // add several library photos at once (multi-select)
  const addManyFromLibrary = (libItems) => {
    if (!libItems.length) return;
    const firstDone = items.find(i => i.effectsDone);
    let lastId = null;
    const newItems = libItems.map((libItem, k) => {
      const it = makeItem({
        id: uid(), name: libItem.name, url: libItem.artwork,
        ...(firstDone && guided ? {
          shape: firstDone.shape, orientation: firstDone.orientation, sizeRange: firstDone.sizeRange, size: firstDone.size,
          finish: firstDone.finish, effects: firstDone.effects, effectsDone: true, aiStyle: firstDone.aiStyle,
          mount: firstDone.mount, hangware: firstDone.hangware, edgeThickness: firstDone.edgeThickness, edgeColor: firstDone.edgeColor,
          border: firstDone.border, borderThickness: firstDone.borderThickness, borderColor: firstDone.borderColor,
          cropDone: true, fresh: false, everComplete: true,
        } : { fresh: !firstDone }),
      }, items.length + k);
      lastId = it.id;
      return it;
    });
    setItems(prev => [...prev.map(i => ({ ...i, selected: false })), ...newItems.map((it, k) => ({ ...it, selected: k === newItems.length - 1 }))]);
    if (lastId) { setCurrentId(lastId); setLastSelectedId(lastId); }
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const read = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    const base = currentItem || {};
    const assets = await Promise.all(files.map(async (file, idx) => {
      const firstDone = items.find(i => i.effectsDone);
      return makeItem(guided ? {
        id: uid(), name: file.name || `Upload ${idx + 1}`, artwork: await read(file), fileSize: file.size,
        fresh: !firstDone, // fresh (guided) only when there's no completed photo to inherit from
        ...(firstDone ? { shape: firstDone.shape, orientation: firstDone.orientation, sizeRange: firstDone.sizeRange, size: firstDone.size, finish: firstDone.finish, effects: firstDone.effects, border: firstDone.border, borderColor: firstDone.borderColor, borderThickness: firstDone.borderThickness, aiStyle: firstDone.aiStyle, mount: firstDone.mount, edgeThickness: firstDone.edgeThickness, edgeColor: firstDone.edgeColor, hangware: firstDone.hangware, effectsDone: true, cropDone: true } : {}),
      } : {
        id: uid(), name: file.name || `Upload ${idx + 1}`, artwork: await read(file), fileSize: file.size,
        size: base.size || "5×7", finish: base.finish || "Glossy White", mount: base.mount || "Mini Easel",
      }, 0);
    }));
    assets.forEach((a) => { a.selected = false; a.userEdited = false; a.cropConfirmed = false; });
    setLibrary(prev => {
      const existing = new Set(prev.map(l => l.artwork));
      const newOnes = assets.filter(a => !existing.has(a.artwork)).map(a => ({ id: uid(), name: a.name, artwork: a.artwork, fileSize: a.fileSize || null, uploadedAt: Date.now() }));
      return [...prev, ...newOnes];
    });
    setItems((prev) => [...prev.map((i) => ({ ...i, selected: false })), ...assets.map((a, i) => ({ ...a, selected: i === 0 }))]);
    setCurrentId(assets[0].id);
    setLastSelectedId(assets[0].id);
    e.target.value = "";
  };

  const headerCheckout = () => {
    if (!items.length) return;
    checkoutIntentRef.current = true;
    // configured items that haven't been reviewed yet
    const readyItems = items.filter(i => allCoreDone && allCoreDone(i) && i.userEdited);
    if (!readyItems.length) return;
    const unreviewed = readyItems.filter(i => !i.cropConfirmed).map(i => i.id);
    if (unreviewed.length) { setReviewIds(unreviewed); setCropMode(true); }
    else setCheckoutActive(true);
  };
  const proceed = () => {
    const readyItems = items.filter(i => allCoreDone && allCoreDone(i) && i.userEdited);
    const pend = readyItems.filter(i => !i.cropConfirmed).map(i => i.id);
    setReviewIds(pend.length ? pend : readyItems.map(i => i.id));
    setCropMode(true);
  };
  // review modal: confirm only the items currently being reviewed (not newly-added ones)
  const confirmAllCrops = () => {
    const reviewSet = new Set(reviewList.map(i => i.id));
    setItems((prev) => prev.map((i) => reviewSet.has(i.id) ? { ...i, cropConfirmed: true, everInCart: true } : i));
    setCropMode(false);
    setReviewIds(null);
    setCheckoutActive(true);
    setCartToast(false);
  };

  return (
    <div data-heads={t.headings === "Sans" ? "sans" : "serif"} className="flex h-full flex-col overflow-hidden bg-paper text-ink">
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />

      {/* Added to cart toast */}
      {cartToast === "template" && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 flex items-center gap-3 rounded-2xl bg-ink px-5 py-3.5 shadow-xl shadow-black/20 anim-pop">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/20 text-white">
            <Icon kind="check" className="h-3.5 w-3.5" />
          </span>
          <span className="text-[13px] font-medium text-white">Template added — now set up your print size &amp; finish</span>
          <button onClick={() => setCartToast(false)} className="ml-1 text-white/50 hover:text-white transition">
            <Icon kind="close" className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {cartToast && cartToast !== "template" && (
        <div className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 anim-pop">
          <div className="inline-flex items-center gap-3 rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-black/25">
            <Icon kind="check" className="h-4 w-4 text-[#8CACD8]" />
            {cartToast === "checkout" ? (
              <>
                Added to cart —&nbsp;
                <button onClick={() => { setCartToast(false); setCheckoutActive(true); }} className="underline underline-offset-2 text-[#8CACD8] hover:text-white transition">
                  Go to checkout
                </button>
              </>
            ) : "Added to cart — click Checkout when ready"}
          </div>
        </div>
      )}

      {/* discount banner */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5 px-4 py-2 text-center text-[12px] lg:gap-x-6 lg:px-6 lg:text-[13px]" style={{ background: banner.bg }}>
        <span className="font-semibold" style={{ color: banner.strong }}>First-time order: <span className="font-bold">−{Math.round(FIRST_TIME_DISCOUNT * 100)}%</span> applied automatically</span>
        <span style={{ color: banner.soft }}>{p.bulkQualified ? `Bulk discount unlocked — extra −${Math.round(BULK_DISCOUNT * 100)}% off` : `Add ${p.remainingToBulk} more print${p.remainingToBulk === 1 ? "" : "s"} for an extra −${Math.round(BULK_DISCOUNT * 100)}% at ${BULK_THRESHOLD}+`}</span>
      </div>

      {/* header */}
      <header className="flex items-center justify-between border-b border-[#e8e8e8] bg-white px-4 py-3 lg:px-6 lg:py-3.5">
        <Wordmark className="h-5" />
        {!checkoutActive && (
        <div className="flex items-center gap-2 lg:gap-4">
          {/* account / sign-in */}
          <div className="relative" data-account-root>
            {!signedIn ? (
              <button type="button" onClick={handleSignIn} title="Sign in to see your photos"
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
                    <button type="button" onClick={() => { setLibrarySel(new Set()); setAddPhotosTab("upload"); setAddPhotosOpen(true); setAccountMenuOpen(false); }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-neutral-700 transition hover:bg-neutral-50">
                      <Icon kind="upload" className="h-4 w-4 text-neutral-400" />My photo library
                    </button>
                    <button type="button" onClick={() => { setSignedIn(false); setAccountMenuOpen(false); }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-neutral-700 transition hover:bg-neutral-50">
                      <Icon kind="back" className="h-4 w-4 text-neutral-400" />Sign out
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative" data-library-root>
              <button type="button"
                onClick={() => { setLibrarySel(new Set()); setAddPhotosOpen(true); }}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-50 lg:px-4">
                <Icon kind="plus" className="h-4 w-4" /><span className="hidden sm:inline">Add photos</span>
              </button>
            </div>
            <ActionButton disabled={!items.some(i => allCoreDone && allCoreDone(i) && i.userEdited)} onClick={headerCheckout} className={`!h-10${cartToast ? " btn-pulse" : ""}`}>
              <span className="inline-flex items-center gap-2">
                {/* shopping bag icon with cart count badge */}
                <span className="relative">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <path d="M16 10a4 4 0 01-8 0"/>
                  </svg>
                  {items.filter(i => i.cropConfirmed).length > 0 && (
                    <span className="absolute -right-2 -top-2 grid h-4 w-4 place-items-center rounded-full text-[10px] font-bold leading-none" style={{ background: "#8CACD8", color: "#fff" }}>
                      {items.filter(i => i.cropConfirmed).length}
                    </span>
                  )}
                </span>
                {!items.length ? <span>Cart</span> : (
                  <span className="inline-flex items-center">
                    <span className="hidden sm:inline">Cart & Checkout&nbsp;·&nbsp;</span>
                    {money(p.total)}
                  </span>
                )}
              </span>
            </ActionButton>
          </div>
        </div>
        )}
      </header>

      {/* body */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* left: preview + rail */}
        <div className="flex min-w-0 flex-col overflow-hidden lg:flex-1">
          {currentItem ? (
            <div className="lg:hidden flex items-center justify-between gap-3 border-b border-[#ececec] bg-white px-4 py-2">
              <div className="min-w-0 truncate text-[12px] font-medium text-neutral-600">
                {currentItem.finish
                  ? `${currentItem.size ? currentItem.size.replace("×", " × ") + "″ · " : ""}${currentItem.finish}`
                  : <span>Choose your options <span aria-hidden="true">↓</span></span>}
              </div>
              <div className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-neutral-100 p-0.5">
                {[{ v: "studio", l: "Studio" }, { v: "3d", l: "3D" }, { v: "room", l: "Room" }].map((m) => (
                  <button key={m.v} type="button" onClick={() => setViewMode(m.v)}
                    className={cx("rounded-md px-2 py-1 text-[11px] font-medium transition", viewMode === m.v ? "bg-ink text-white" : "text-neutral-600")}>{m.l}</button>
                ))}
              </div>
            </div>
          ) : null}
          <div className="h-[34vh] min-h-0 lg:h-auto lg:flex-1" style={{minHeight: 0, overflow: 'hidden'}}>
            <PreviewStage item={currentItem} width={previewWidth} onUpload={() => fileRef.current && fileRef.current.click()} backdrop={backdrop.bg} darkBackdrop={backdrop.dark} corners={corners}
              viewMode={viewMode} onViewMode={(v) => setViewMode(v)} onCell={onCell}
              cropEditing={cropEditing} cropDrag={cropDragHandlers} onZoom={changeZoom}
              onRotate={(deg) => updateCurrent({ rotation: ((currentItem?.rotation || 0) + deg + 360) % 360 })}
              onResetCrop={() => updateCurrent({ cropX: 0, cropY: 0, zoom: 1, rotation: 0, cropConfirmed: false })}
              onDoneCrop={doneCropEdit} cropProgress={cropProgress} />
          </div>
          {items.length > 0 ? (
            <ThumbRail items={items} currentId={currentId} selectedCount={selectedCount}
              selectMode={selectMode} onToggleSelectMode={() => { setSelectMode((v) => { setItems(prev => prev.map(i => ({ ...i, selected: v ? i.id === currentId : true }))); return !v; }); }} onToggleSelect={toggleSelect} onSelectAll={selectAllThumbs}
              onPick={selectThumbnail} onStartDrag={startThumbDrag} onDragOver={dragOverThumb} onEndDrag={endThumbDrag} onRemove={removeImage} />
          ) : null}
        </div>

        {/* right: editor OR cart — hidden entirely when there are no photos */}
        {items.length === 0
          ? null
          : cartActive
            ? null
            : <EditorSidebar item={currentItem} items={items} selectedCount={selectedCount} totalItems={items.length} guided={guided}
                onApply={applySetting} onCellCount={setCellCount} onConfirmCurrent={() => updateCurrent({ userEdited: true })} onAdjustCrop={adjustCurrentCrop} onExitCrop={() => setCropEditing(false)} cropEditing={cropEditing} onRemove={() => removeImage(currentId)} onEditTemplate={currentItem?.templateId ? () => {
                    const tpl = window.TEMPLATE_DEFS && window.TEMPLATE_DEFS.find(t => t.id === currentItem.templateId);
                    if (tpl) setTemplateEditor({ tpl, photos: currentItem.templatePhotos || {}, texts: currentItem.templateTexts || {}, textStyles: currentItem.templateTextStyles || {}, editingId: currentItem.id });
                  } : null} onEditLayout={() => {
                    if (currentItem?.mode === "collage") { setCollageCellIdx(0); }
                    else if (currentItem?.templateId) {
                      const tpl = window.TEMPLATE_DEFS && window.TEMPLATE_DEFS.find(t => t.id === currentItem.templateId);
                      if (tpl) setTemplateEditor({ tpl, photos: currentItem.templatePhotos || {}, texts: currentItem.templateTexts || {}, textStyles: currentItem.templateTextStyles || {}, editingId: currentItem.id });
                    }
                  }} onMountInfo={() => setMountInfoOpen(true)} onHardwareInfo={() => setHardwareInfoOpen(true)} onFinishInfo={() => setFinishInfoOpen(true)} onHeaderCheckout={headerCheckout} onAddToCart={() => {
                  const readyItems = items.filter(i => allCoreDone && allCoreDone(i) && i.userEdited);
                  const unreviewed = readyItems.filter(i => !i.cropConfirmed).map(i => i.id);
                  if (unreviewed.length) { setReviewIds(unreviewed); setCropMode(true); }
                  else { setCartToast("added"); setTimeout(() => setCartToast(false), 3000); }
                }} allItemsDone={items.every(i => allCoreDone && allCoreDone(i) && i.userEdited)} />}
      </div>

      {/* modals */}
      {collageCellIdx !== null && window.CollageEditor && (
        <window.CollageEditor item={currentItem} library={library}
          onCommit={commitCells} onClose={() => setCollageCellIdx(null)} />
      )}
      <MountInfoModal open={mountInfoOpen} selectedMount={currentItem ? currentItem.mount : null} onClose={() => setMountInfoOpen(false)} onSelect={(m) => { if (currentItem) applySetting("mount", m); setMountInfoOpen(false); }} />
      <HardwareModal open={hardwareInfoOpen} selected={currentItem ? currentItem.hangware : null} onClose={() => setHardwareInfoOpen(false)} onSelect={(h) => { applySetting("hangware", h); setHardwareInfoOpen(false); }} />
      <FinishInfoModal open={finishInfoOpen} selected={currentItem ? currentItem.finish : null} onClose={() => setFinishInfoOpen(false)} onSelect={(f) => { applySetting("finish", f); setFinishInfoOpen(false); }} />
      <CropModal open={cropMode} items={reviewList} needsCropCount={reviewNeedsCount}
        onClose={() => {
          const confirmedCount = items.filter(i => i.cropConfirmed).length + (reviewList ? reviewList.length : 0);
          const pendingSetup = items.filter(i => !reviewList?.find(r => r.id === i.id) && !(allCoreDone && allCoreDone(i) && i.userEdited)).length;
          setCropMode(false); setReviewIds(null);
          if (checkoutIntentRef.current) {
            checkoutIntentRef.current = false;
            setCheckoutActive(true);
            return;
          }
          setCartToast(confirmedCount <= 1 && pendingSetup === 0 ? "checkout" : "added");
          setTimeout(() => setCartToast(false), 4000);
        }} onSetCurrent={setCurrentId}
        dragHandlers={cropDragHandlers} onZoom={changeZoom}
        onResetCrop={() => updateCurrent({ cropX: 0, cropY: 0, zoom: 1 })}
        onConfirmItem={(id) => { confirmedIdsRef.current.add(id); setItems((prev) => prev.map((i) => (i.id === id ? { ...i, cropConfirmed: true, everInCart: true } : i))); }}
        onConfirmAll={confirmAllCrops} />

      {cartActive && !checkoutActive ? null : null}
      {/* Template editor */}
      {templateEditor && (
        <TemplateEditor
          template={templateEditor.tpl}
          initialPhotos={templateEditor.photos || {}}
          initialTexts={templateEditor.texts || {}}
          initialTextStyles={templateEditor.textStyles || {}}
          library={library}
          onClose={() => setTemplateEditor(null)}
          onCompose={({ artwork, name, photos, texts, textStyles }) => {
            const tplId = templateEditor.tpl.id;
            const editingId = templateEditor.editingId;
            if (editingId) {
              // updating existing template item
              setItems(prev => prev.map(i => i.id === editingId
                ? { ...i, artwork, name, templateId: tplId, templatePhotos: photos, templateTexts: texts, templateTextStyles: textStyles, cropConfirmed: false }
                : i));
            } else {
              const newItem = makeItem({ id: uid(), name, artwork, fresh: true, templateId: tplId, templatePhotos: photos, templateTexts: texts, templateTextStyles: textStyles }, 0);
              // lock shape/orientation to the template's canvas aspect (Shape step is hidden for templates)
              const cw = templateEditor.tpl.canvasW, ch = templateEditor.tpl.canvasH;
              newItem.shape = cw === ch ? "Square" : "Rectangle";
              newItem.orientation = cw > ch ? "Landscape" : "Portrait";
              newItem.userEdited = false; newItem.cropConfirmed = false;
              setLibrary(prev => [...prev, { id: uid(), name, artwork, uploadedAt: Date.now(), fileSize: null }]);
              setItems(prev => [...prev.map(i => ({ ...i, selected: false })), { ...newItem, selected: true }]);
              setCurrentId(newItem.id);
            }
            setTemplateEditor(null);
            setCartToast("template");
            setTimeout(() => setCartToast(false), 4000);
          }}
        />
      )}
      {addPhotosOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm p-0 sm:items-center sm:p-4" onClick={(e) => { if (e.target === e.currentTarget) setAddPhotosOpen(false); }}>
          <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-3xl bg-white shadow-2xl anim-sheet sm:max-h-none sm:rounded-2xl sm:overflow-hidden sm:anim-pop">
            {/* grab handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <div className="h-1.5 w-10 rounded-full bg-neutral-300"></div>
            </div>
            <div className="flex items-center justify-between px-6 pt-3 pb-4 border-b border-neutral-100 sm:pt-5">
              <div className="text-lg font-semibold">Add photos</div>
              <button onClick={() => setAddPhotosOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg text-neutral-500 hover:bg-neutral-100 transition">
                <Icon kind="close" className="h-4 w-4" />
              </button>
            </div>
            {/* tab switcher */}
            <div className="flex border-b border-neutral-100 px-6">
              {[["upload", "Upload & Library"], ["templates", "Templates"]].map(([id, label]) => (
                <button key={id} type="button" onClick={() => setAddPhotosTab(id)}
                  className={cx("py-3 px-1 mr-6 text-[13px] font-semibold border-b-2 -mb-px transition",
                    addPhotosTab === id ? "border-ink text-ink" : "border-transparent text-neutral-400 hover:text-neutral-600")}>
                  {label}
                </button>
              ))}
            </div>

            {addPhotosTab === "templates" ? (
              <div className="px-6 py-5">
                <TemplatesTab onSelect={(tpl) => {
                  setAddPhotosOpen(false);
                  const tplDef = window.TEMPLATE_DEFS && window.TEMPLATE_DEFS.find(t => t.id === tpl.id);
                  setTemplateEditor({ tpl, photos: {}, texts: Object.fromEntries((tplDef?.textFields || []).map(f => [f.id, f.default])) });
                }} />
              </div>
            ) : (
              <>
                <div className="px-6 pt-5">
                  <button type="button"
                    onClick={() => { setAddPhotosOpen(false); fileRef.current && fileRef.current.click(); }}
                    className="flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-neutral-300 p-8 text-center transition hover:border-neutral-400 hover:bg-neutral-50">
                    <div className="grid h-12 w-12 place-items-center rounded-full bg-neutral-100">
                      <Icon kind="upload" className="h-6 w-6 text-neutral-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm">Upload from device</div>
                      <div className="text-xs text-neutral-500 mt-0.5">JPG, PNG, HEIC — up to 50 MB</div>
                    </div>
                  </button>
                </div>
                {!templateBannerDismissed && (
                  <div className="mx-6 mt-4 flex items-center gap-3 rounded-xl bg-lavender border border-accent/10 px-4 py-3">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent/10">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#121670" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[12px] font-semibold text-accent">Try our design templates</span>
                      <span className="text-[12px] text-accent/70"> — editorial layouts, diptychs, wedding designs & more.</span>
                      <button type="button" onClick={() => setAddPhotosTab("templates")} className="ml-1 text-[12px] font-semibold text-accent underline underline-offset-2 hover:no-underline">Browse →</button>
                    </div>
                    <button type="button" onClick={() => setTemplateBannerDismissed(true)} className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-accent/50 hover:bg-accent/10 hover:text-accent transition">
                      <Icon kind="close" className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
                {library.length > 0 ? (
                  <>
                  <div className="px-6 pb-4 pt-5">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-[12px] text-neutral-500">{library.length} photo{library.length === 1 ? "" : "s"}</span>
                        {/* View toggle */}
                        <div className="inline-flex rounded-lg border border-neutral-200 overflow-hidden">
                          <button type="button" onClick={() => setLibraryView("grid")} title="Grid view"
                            className={cx("flex h-7 w-7 items-center justify-center transition",
                              libraryView === "grid" ? "bg-neutral-900 text-white" : "bg-white text-neutral-400 hover:bg-neutral-50 hover:text-neutral-700")}>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="0" y="0" width="5" height="5" rx="0.5"/><rect x="7" y="0" width="5" height="5" rx="0.5"/><rect x="0" y="7" width="5" height="5" rx="0.5"/><rect x="7" y="7" width="5" height="5" rx="0.5"/></svg>
                          </button>
                          <button type="button" onClick={() => setLibraryView("list")} title="List view"
                            className={cx("flex h-7 w-7 items-center justify-center border-l border-neutral-200 transition",
                              libraryView === "list" ? "bg-neutral-900 text-white" : "bg-white text-neutral-400 hover:bg-neutral-50 hover:text-neutral-700")}>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="0" y="0.5" width="12" height="2" rx="1"/><rect x="0" y="5" width="12" height="2" rx="1"/><rect x="0" y="9.5" width="12" height="2" rx="1"/></svg>
                          </button>
                        </div>
                      </div>
                      <button type="button" onClick={() => setLibrarySel(prev => prev.size === library.length ? new Set() : new Set(library.map(l => l.id)))} className="text-[12px] font-semibold text-neutral-600 transition hover:text-ink">
                        {librarySel.size === library.length ? "Clear all" : "Select all"}
                      </button>
                    </div>
                    <div className="-mt-1 mb-3 flex items-center gap-1.5 text-[11px] text-neutral-400">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                      <span>Uploaded photos are kept in your library for 90 days.</span>
                    </div>
                    {libraryView === "grid" ? (
                      <div className="flex flex-wrap gap-3 max-h-72 overflow-y-auto p-1.5">
                        {library.map(lib => {
                          const sel = librarySel.has(lib.id);
                          return (
                            <div key={lib.id} className={cx("relative group w-24 overflow-hidden rounded-xl border bg-white transition", sel ? "border-ink ring-1 ring-ink" : "border-neutral-200 hover:border-neutral-300")}>
                              <button type="button"
                                onClick={() => setLibrarySel(prev => { const n = new Set(prev); n.has(lib.id) ? n.delete(lib.id) : n.add(lib.id); return n; })}
                                className="relative block h-[88px] w-full overflow-hidden bg-neutral-100">
                                <img src={lib.artwork} alt={lib.name} className="h-full w-full object-cover" />
                                <div className={cx("absolute inset-0 transition", sel ? "bg-black/20" : "bg-black/0 group-hover:bg-black/10")} />
                                <span className={cx("absolute top-1.5 left-1.5 grid h-4 w-4 place-items-center rounded border-2 transition", sel ? "border-ink bg-ink text-white" : "border-white/90 bg-black/20 text-transparent")}>
                                  <Icon kind="check" className="h-2.5 w-2.5" />
                                </span>
                              </button>
                              <div className="border-t border-neutral-100 px-2 py-1.5">
                                <div className="truncate text-[11px] font-medium text-neutral-800" title={lib.name}>{lib.name}</div>
                                <div className="text-[10px] text-neutral-400"><window.PixelDims url={lib.artwork} fallback="—" /></div>
                              </div>
                              <button type="button" onClick={() => setLibrary(prev => prev.filter(l => l.id !== lib.id))}
                                className="absolute top-1 right-1 h-5 w-5 rounded-full bg-white/90 border border-neutral-200 text-neutral-500 hover:bg-red-50 hover:text-red-500 transition shadow-sm opacity-0 group-hover:opacity-100 flex items-center justify-center">
                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
                        {library.map(lib => {
                          const sel = librarySel.has(lib.id);
                          const fmtDate = lib.uploadedAt ? new Date(lib.uploadedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
                          const fmtSize = lib.fileSize ? (lib.fileSize >= 1048576 ? (lib.fileSize/1048576).toFixed(1)+"MB" : Math.round(lib.fileSize/1024)+"KB") : "—";
                          return (
                            <div key={lib.id} className={cx("flex items-center gap-3 rounded-xl px-3 py-2 transition cursor-pointer group", sel ? "bg-neutral-100 ring-1 ring-ink" : "hover:bg-neutral-50")}
                              onClick={() => setLibrarySel(prev => { const n = new Set(prev); n.has(lib.id) ? n.delete(lib.id) : n.add(lib.id); return n; })}>
                              <span className={cx("grid h-4 w-4 shrink-0 place-items-center rounded border-2 transition", sel ? "border-ink bg-ink text-white" : "border-neutral-300 bg-white text-transparent")}>
                                <Icon kind="check" className="h-2.5 w-2.5" />
                              </span>
                              <img src={lib.artwork} alt={lib.name} className="h-10 w-10 rounded-lg object-cover shrink-0" />
                              <div className="min-w-0 flex-1">
                                <div className="text-[12px] font-semibold text-neutral-800 truncate">{lib.name}</div>
                                <div className="text-[11px] text-neutral-400">{fmtDate} · <window.PixelDims url={lib.artwork} fallback="" suffix=" px · " />{fmtSize}</div>
                              </div>
                              <button type="button" onClick={e => { e.stopPropagation(); setLibrary(prev => prev.filter(l => l.id !== lib.id)); }}
                                className="h-7 w-7 rounded-lg flex items-center justify-center text-neutral-400 hover:bg-red-50 hover:text-red-500 transition opacity-0 group-hover:opacity-100 shrink-0">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-neutral-100 px-6 py-4">
                    <span className="text-[13px] text-neutral-500">{librarySel.size} selected</span>
                    <ActionButton size="sm" disabled={librarySel.size === 0} onClick={() => { const picks = library.filter(l => librarySel.has(l.id)); addManyFromLibrary(picks); setLibrarySel(new Set()); setAddPhotosOpen(false); }}>
                      {`Add ${librarySel.size > 0 ? librarySel.size + " " : ""}photo${librarySel.size === 1 ? "" : "s"}`}
                    </ActionButton>
                  </div>
                  </>
                ) : <div className="pb-6" />}
              </>
            )}
          </div>
        </div>
      )}

      {order && <OrderConfirmed order={order} onClose={() => { setOrder(null); setItems([]); }} />}
      {checkoutActive ? (
        <CheckoutFlow items={items.filter(i => allCoreDone && allCoreDone(i) && i.userEdited)} library={library} greetingCards={greetingCards} setGreetingCards={setGreetingCards} onClose={() => setCheckoutActive(false)} onPlaced={(o) => { setCheckoutActive(false); setCartActive(false); setOrder(o); setGreetingCards([]); }} onEditItem={(id) => { setCheckoutActive(false); setCartActive(false); setCurrentId(id); setLastSelectedId(id); setSelectMode(false); setItems((prev) => prev.map((it) => ({ ...it, selected: it.id === id }))); }} onAddAnother={() => { setCheckoutActive(false); setAddPhotosOpen(true); }} />
      ) : null}

      <TweaksPanel>
        <TweakSection label="Brand" />
        <TweakRadio label="Headings" value={t.headings} options={["Serif", "Sans"]} onChange={(v) => setTweak("headings", v)} />
        <TweakRadio label="Banner" value={t.bannerTheme} options={["Lavender", "Indigo", "Plain"]} onChange={(v) => setTweak("bannerTheme", v)} />
        <TweakSection label="Editor" />
        <TweakRadio label="Setup flow" value={t.editorFlow} options={["Guided", "All open"]} onChange={(v) => setTweak("editorFlow", v)} />
        <TweakSection label="Studio" />
        <TweakRadio label="Backdrop" value={t.backdrop} options={["Light", "Cool", "Gallery"]} onChange={(v) => setTweak("backdrop", v)} />
        <TweakRadio label="Print corners" value={t.corners} options={["Soft", "Sharp"]} onChange={(v) => setTweak("corners", v)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
