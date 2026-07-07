import React, { useMemo, useRef, useState } from "react";

const shapes = ["Rectangle", "Square", "Panoramic"];
const finishes = ["Glossy White", "Matte White", "Glossy Silver", "Matte Silver"];
const mounts = ["No Mount", "Fridge Magnet", "Mini Easel", '3/4" Hanger Float Mount'];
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
const borderColors = ["#000000", "#F5F5F5", "#9E9E9E", "#DDD3C1", "#F4E300", "#10C26E", "#81BFAE", "#8D8CC3", "#B2BDD8", "#EDB8BB", "#FB6265"];
const mountDetails = {
  "No Mount": { title: "No Mount", description: "Just the metal print with no mount or hanging option.", accent: "Clean, minimal profile" },
  "Fridge Magnet": { title: "Magnet", description: "Personalize your refrigerator or any magnetic surface with your favorite metal photos.", accent: "Best for small casual display" },
  "Mini Easel": { title: "Easel", description: "Display your print on a nightstand, desk, or table.", accent: "Best for tabletop display" },
  '3/4" Hanger Float Mount': { title: "Hanger Float Mount", description: "Display your print with a clean lifted look off the wall.", accent: "Best for easy wall hanging" },
};
const FIRST_TIME_DISCOUNT = 0.1;
const BULK_10_DISCOUNT = 0.08;
const BULK_THRESHOLD = 10;
const LOGO_SVG = `data:image/svg+xml;utf8,<svg width='203' height='30' viewBox='0 0 203 30' fill='none' xmlns='http://www.w3.org/2000/svg'><g clip-path='url(%23clip0_100_720)'><path d='M84.7035 15.0663L78.7352 0H72.7236V20.1389H77.0701V8.77962C77.0701 7.84746 77.3512 7.80411 77.6756 8.64955L82.2383 20.1389H87.0822L91.6666 8.56284C92.0125 7.7174 92.272 7.76075 92.272 8.69291V20.1389H96.6185V0H90.6502L84.6819 15.0663H84.7035Z' fill='black'/><path d='M14.1856 11.5111H8.45512L11.0284 5.74469C11.1798 5.37616 11.4393 5.37616 11.6123 5.74469L14.1856 11.5111ZM9.10385 0L0 20.1389H4.64923L6.6603 15.5649H16.002L18.0131 20.1389H22.7272L13.6666 0H9.10385Z' fill='black'/><path d='M31.3777 0H27.0312V20.1389H44.028V16.0851H31.3777V0Z' fill='black'/><path d='M61.738 11.9013C61.738 14.8061 60.2459 16.367 57.4348 16.367H57.0023C54.1911 16.367 52.699 14.8278 52.699 11.9013V0H48.3525V12.118C48.3525 17.3858 51.5962 20.3991 57.2401 20.3991C62.8841 20.3991 66.1277 17.3858 66.1277 12.118V0H61.7813V11.9013H61.738Z' fill='black'/><path d='M107.841 0H103.494V20.1389H107.841V0Z' fill='black'/><path d='M128.514 12.725L119.951 0H114.718V20.1389H119.064V7.37055C119.064 6.78524 119.324 6.69853 119.648 7.17544L128.384 20.1389H133.444V0H129.098V12.5299C129.098 13.1152 128.838 13.2019 128.514 12.725Z' fill='black'/><path d='M148.085 7.50062L142.895 0H137.835L145.879 11.4677V20.1389H150.247V11.4243L158.292 0H153.231L148.085 7.50062Z' fill='black'/><path d='M178.92 3.8587V0H161.707V4.0538H172.043C172.454 4.0538 172.562 4.31394 172.281 4.61743L161.447 16.2802V20.1389H179.179V16.0851H168.302C167.891 16.0851 167.783 15.825 168.064 15.5215L178.898 3.8587H178.92Z' fill='black'/><path d='M189.192 16.0851V11.8146H200.523V7.76075H189.192V4.0538H202.145V0H184.824V20.1389H202.405V16.0851H189.192Z' fill='black'/><path d='M22.7272 25.3203H0V29.3741H22.7272V25.3203Z' fill='black'/></g><defs><clipPath id='clip0_100_720'><rect width='202.404' height='29.3738' fill='white'/></clipPath></defs></svg>`;

function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}
function money(n) {
  return `$${Number(n).toFixed(0)}`;
}
function Icon({ kind, className = "h-5 w-5" }) {
  if (kind === "upload") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path d="M12 16V6" /><path d="M8 10l4-4 4 4" /><rect x="4" y="16" width="16" height="4" rx="1.5" /></svg>;
  if (kind === "bag") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path d="M6 8h12l-1 12H7L6 8z" /><path d="M9 8a3 3 0 116 0" /></svg>;
  if (kind === "trash") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="M6 7l1 12h10l1-12" /><path d="M9 7V4h6v3" /></svg>;
  if (kind === "close") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M12 5v14M5 12h14" /></svg>;
}
function ActionButton({ children, onClick, secondary = false, disabled = false, className = "" }) {
  return <button type="button" onClick={onClick} disabled={disabled} className={cx("inline-flex h-12 items-center justify-center rounded-lg px-4 text-sm font-semibold transition", disabled ? "cursor-not-allowed bg-neutral-200 text-neutral-500" : secondary ? "border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50" : "bg-black text-white shadow-lg shadow-black/10 hover:bg-neutral-800", className)}>{children}</button>;
}
function PillGroup({ options, value, onChange, disabled = false, compact = false }) {
  return <div className="flex flex-wrap gap-2">{options.map((option) => <button key={option} type="button" disabled={disabled} onClick={() => onChange(option)} className={cx("rounded-full border transition", compact ? "px-3 py-1.5 text-[12px] font-medium" : "px-3 py-2 text-xs", disabled ? (value === option ? "border-neutral-300 bg-neutral-100 text-neutral-500" : "border-neutral-200 bg-neutral-50 text-neutral-400") : (value === option ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"))}>{option}</button>)}</div>;
}
function SizeSection({ shape, range, value, onRangeChange, onChange, disabled = false }) {
  const groups = sizeGroupsByShape[shape] || {};
  const rangeOptions = Object.keys(groups);
  const visibleSizes = groups[range] || [];
  return <div className="space-y-3"><div><div className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-500">Size range</div><PillGroup options={rangeOptions} value={range} onChange={onRangeChange} disabled={disabled} compact /></div><div><div className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-500">Exact size</div><div className="grid grid-cols-3 gap-1.5">{visibleSizes.map((size) => <button key={size} type="button" disabled={disabled} onClick={() => onChange(size)} className={cx("rounded-xl border px-2.5 py-2 text-center text-[12px] font-medium leading-none transition", disabled ? (value === size ? "border-neutral-300 bg-neutral-100 text-neutral-500" : "border-neutral-200 bg-neutral-50 text-neutral-400") : (value === size ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"))}>{size.replace("×", " × ")}</button>)}</div></div></div>;
}
function BorderSection({ border, thickness, color, onToggle, onThicknessChange, onColorChange, disabled = false }) {
  const colorRef = useRef(null);
  return <div className="space-y-4"><div className="flex items-center justify-between rounded-[18px] bg-white p-3"><div className="text-sm font-medium">Add Border</div><button type="button" disabled={disabled} onClick={onToggle} className={cx("relative h-7 w-12 rounded-full transition disabled:opacity-50", border ? "bg-neutral-900" : "bg-neutral-200")}><span className={cx("absolute top-[2px] h-6 w-6 rounded-full bg-white shadow transition", border ? "left-[22px]" : "left-[2px]")} /></button></div>{border ? <><div><div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium">Thickness</span><span className="text-neutral-500">{thickness}</span></div><PillGroup options={borderThicknessOptions} value={thickness} onChange={onThicknessChange} disabled={disabled} compact /></div><div><div className="mb-2 text-sm font-medium">Color</div><input ref={colorRef} type="color" value={color} onChange={(e) => onColorChange(e.target.value)} className="sr-only" /><div className="flex flex-wrap gap-3"><button type="button" disabled={disabled} onClick={() => colorRef.current?.click()} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-neutral-300 bg-white text-neutral-400 transition hover:border-neutral-500 hover:text-neutral-700 disabled:opacity-50"><Icon kind="plus" className="h-4 w-4" /></button>{borderColors.map((swatch) => <button key={swatch} type="button" disabled={disabled} onClick={() => onColorChange(swatch)} className={cx("h-8 w-8 rounded-full border-2 transition disabled:opacity-50", color.toLowerCase() === swatch.toLowerCase() ? "border-neutral-900" : "border-transparent")} style={{ backgroundColor: swatch }} />)}</div></div></> : null}</div>;
}
function MountInfoModal({ open, selectedMount, onClose, onSelect }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-6 backdrop-blur-sm"><div className="w-full max-w-[980px] rounded-[32px] border border-black/5 bg-white p-6 shadow-2xl shadow-black/20"><div className="mb-5 flex items-center justify-between"><div><div className="text-xl font-semibold">Mount details</div><div className="mt-1 text-sm text-neutral-500">Learn what each mounting option is best for.</div></div><button type="button" onClick={onClose} className="rounded-full bg-neutral-100 p-2 text-neutral-600 hover:bg-neutral-200"><Icon kind="close" /></button></div><div className="grid gap-4 md:grid-cols-2">{mounts.map((mount) => { const detail = mountDetails[mount]; const selected = selectedMount === mount; return <div key={mount} className={cx("rounded-[24px] border p-5 transition", selected ? "border-neutral-900 bg-neutral-50" : "border-neutral-200 bg-white")}><div className="text-lg font-semibold">{detail.title}</div><div className="mt-2 text-sm leading-6 text-neutral-700">{detail.description}</div><div className="mt-3 text-sm font-medium text-neutral-500">{detail.accent}</div><ActionButton onClick={() => onSelect(mount)} secondary={selected} className="mt-5 min-w-[160px]">{selected ? "Selected" : "Select this option"}</ActionButton></div>; })}</div></div></div>;
}
function CropModal({ open, item, items, needsCropCount, onClose, onSelectItem, onApprove, onZoomIn, onZoomOut, onReset, onStartDrag, onMoveDrag, onEndDrag, artWidth, finishBg, borderThicknessMap }) {
  if (!open || !item) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-6 backdrop-blur-sm"><div className="w-full max-w-[980px] rounded-[32px] border border-black/5 bg-white p-5 shadow-2xl shadow-black/20"><div className="mb-4 flex items-center justify-between"><div><div className="text-xl font-semibold">Crop review queue</div><div className="mt-1 text-sm text-neutral-500">Confirm crop for every image. {needsCropCount} image{needsCropCount === 1 ? "" : "s"} still need review.</div></div><button type="button" onClick={onClose} className="rounded-full bg-neutral-100 p-2 text-neutral-600 hover:bg-neutral-200"><Icon kind="close" /></button></div><div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]"><div><div className="relative flex min-h-[460px] items-center justify-center overflow-hidden rounded-[28px] bg-white p-8"><div style={{ width: artWidth }}><div className={cx("relative overflow-hidden rounded-[22px] cursor-grab select-none active:cursor-grabbing", finishBg, item.shape === "Square" ? "aspect-square" : item.shape === "Panoramic" ? "aspect-[16/9]" : "aspect-[5/7]", item.border ? "border-solid" : "border border-black/5")} style={item.border ? { borderWidth: `${borderThicknessMap[item.borderThickness || '1/4"']}px`, borderColor: item.borderColor || "#000000" } : undefined} onMouseDown={onStartDrag} onMouseMove={onMoveDrag} onMouseUp={onEndDrag} onMouseLeave={onEndDrag}><img src={item.artwork} alt={item.name} draggable={false} className="h-full w-full object-cover" style={{ transform: `translate(${item.cropX}px, ${item.cropY}px) scale(${item.zoom})` }} /></div></div></div><div className="mt-4 flex flex-wrap items-center gap-2"><div className="px-1 text-sm text-neutral-500">Drag image to reposition</div><button type="button" onClick={onZoomOut} className="rounded-full bg-neutral-100 px-3 py-2 text-sm">Smaller</button><button type="button" onClick={onZoomIn} className="rounded-full bg-neutral-100 px-3 py-2 text-sm">Larger</button><button type="button" onClick={onReset} className="rounded-full bg-neutral-100 px-3 py-2 text-sm">Reset</button></div></div><aside className="rounded-[24px] bg-neutral-50 p-4"><div className="text-sm font-semibold">{item.name}</div><div className="mt-1 text-xs text-neutral-500">{item.size} · {item.finish} · {item.mount}</div><div className="mt-3 rounded-2xl bg-white p-3 text-sm text-neutral-700">Any image must be reviewed individually before checkout.</div><div className="mt-4 grid max-h-[280px] gap-2 overflow-auto">{items.map((queueItem) => <button key={queueItem.id} type="button" onClick={() => onSelectItem(queueItem.id)} className={cx("flex items-center justify-between rounded-2xl px-3 py-2 text-left text-sm", queueItem.id === item.id ? "bg-neutral-900 text-white" : "bg-white text-neutral-700")}><span>{queueItem.name}</span><span className="text-xs">{queueItem.cropConfirmed ? "Ready" : "Needs crop"}</span></button>)}</div><div className="mt-4"><ActionButton onClick={onApprove} className="w-full">{needsCropCount <= 1 ? "Approve and checkout" : "Approve & next"}</ActionButton></div></aside></div></div></div>;
}
function getFinishBg(finish) {
  if (finish === "Matte White") return "bg-[#efede8]";
  if (finish === "Matte Silver") return "bg-[#ececec]";
  return "bg-neutral-100";
}

export default function CanvasCheckoutExperienceConcept() {
  const [items, setItems] = useState([]);
  const [currentId, setCurrentId] = useState("");
  const [lastSelectedId, setLastSelectedId] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [cropMode, setCropMode] = useState(false);
  const [mountInfoOpen, setMountInfoOpen] = useState(false);
  const fileInputRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const thumbDragRef = useRef({ active: false, anchorId: "", moved: false });

  const currentItem = items.find((item) => item.id === currentId) || null;
  const readyCount = items.filter((item) => item.cropConfirmed).length;
  const needsCropCount = items.length - readyCount;
  const selectedCount = Math.max(1, items.filter((item) => item.selected).length || 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (32.95 + (item.finish.includes("Silver") ? 8 : 0) + (item.mount === '3/4" Hanger Float Mount' ? 5.95 : 0)) * item.quantity, 0), [items]);
  const firstTimeDiscountAmount = subtotal * FIRST_TIME_DISCOUNT;
  const bulkQualified = itemCount >= BULK_THRESHOLD;
  const bulkDiscountAmount = bulkQualified ? subtotal * BULK_10_DISCOUNT : 0;
  const total = Math.max(0, subtotal - firstTimeDiscountAmount - bulkDiscountAmount);
  const remainingToBulk = Math.max(0, BULK_THRESHOLD - itemCount);
  const shapePreviewWidths = { Rectangle: 320, Square: 320, Panoramic: 320 };
  const borderThicknessMap = { '1/4"': 10, '3/8"': 16, '1/2"': 22, '3/4"': 30, '1"': 40 };
  const artWidth = !currentItem ? 280 : shapePreviewWidths[currentItem.shape] || 320;
  const selectedShape = currentItem?.shape || "Rectangle";
  const selectedRange = currentItem?.sizeRange || "Small";
  const selectedSize = currentItem?.size || (sizeGroupsByShape[selectedShape]?.[selectedRange]?.[0] || "5×7");

  const targetIds = () => {
    const ids = items.filter((item) => item.selected).map((item) => item.id);
    return ids.length ? ids : (currentId ? [currentId] : []);
  };
  const applySetting = (key, value) => {
    const ids = new Set(targetIds());
    setItems((prev) => prev.map((item) => {
      if (!ids.has(item.id)) return item;
      const next = { ...item, [key]: value };
      if ((key === "shape" || key === "size") && item[key] !== value) next.cropConfirmed = false;
      return next;
    }));
  };
  const updateCurrent = (patch) => {
    if (!currentId) return;
    setItems((prev) => prev.map((item) => item.id === currentId ? { ...item, ...patch } : item));
  };
  const selectThumbnail = (id, event) => {
    const isShift = Boolean(event?.shiftKey);
    setItems((prev) => {
      if (isShift && lastSelectedId) {
        const start = prev.findIndex((item) => item.id === lastSelectedId);
        const end = prev.findIndex((item) => item.id === id);
        if (start !== -1 && end !== -1) {
          const [from, to] = start < end ? [start, end] : [end, start];
          return prev.map((item, index) => ({ ...item, selected: index >= from && index <= to }));
        }
      }

      const clicked = prev.find((item) => item.id === id);
      const selectedTotal = prev.filter((item) => item.selected).length;

      if (clicked?.selected && selectedTotal > 1) {
        return prev;
      }

      return prev.map((item) => ({ ...item, selected: item.id === id }));
    });
    setCurrentId(id);
    setLastSelectedId(id);
  };

  const dragSelectToThumbnail = (id) => {
    if (!thumbDragRef.current.active || !thumbDragRef.current.anchorId) return;
    thumbDragRef.current.moved = true;
    setItems((prev) => {
      const start = prev.findIndex((item) => item.id === thumbDragRef.current.anchorId);
      const end = prev.findIndex((item) => item.id === id);
      if (start === -1 || end === -1) return prev;
      const [from, to] = start < end ? [start, end] : [end, start];
      return prev.map((item, index) => ({ ...item, selected: index >= from && index <= to }));
    });
    setCurrentId(id);
  };

  const startThumbDrag = (id, shiftKey = false) => {
    if (shiftKey && lastSelectedId) {
      setItems((prev) => {
        const start = prev.findIndex((item) => item.id === lastSelectedId);
        const end = prev.findIndex((item) => item.id === id);
        if (start === -1 || end === -1) return prev;
        const [from, to] = start < end ? [start, end] : [end, start];
        return prev.map((item, index) => ({ ...item, selected: index >= from && index <= to }));
      });
      setCurrentId(id);
      return;
    }
    thumbDragRef.current = { active: true, anchorId: id, moved: false };
    setLastSelectedId(id);
    setCurrentId(id);
    setItems((prev) => prev.map((item) => ({ ...item, selected: item.id === id })));
  };

  const endThumbDrag = () => {
    thumbDragRef.current.active = false;
    thumbDragRef.current.moved = false;
  };
  const removeImage = (id) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (!next.length) {
        setCurrentId("");
        setLastSelectedId("");
        setCheckoutOpen(false);
        setCropMode(false);
        return [];
      }
      const normalized = next.some((item) => item.selected) ? next : next.map((item, index) => ({ ...item, selected: index === 0 }));
      if (id === currentId) setCurrentId(normalized[0].id);
      if (id === lastSelectedId) setLastSelectedId(normalized[0].id);
      return normalized;
    });
  };
  const changeZoom = (delta) => {
    if (!currentItem) return;
    updateCurrent({ zoom: Math.max(0.8, Math.min(2.4, Number((currentItem.zoom + delta).toFixed(2)))), cropConfirmed: false });
  };
  const startCropDrag = (event) => {
    if (!currentItem) return;
    dragStateRef.current = { active: true, startX: event.clientX, startY: event.clientY, originX: currentItem.cropX, originY: currentItem.cropY };
  };
  const onCropDrag = (event) => {
    if (!dragStateRef.current.active || !currentItem) return;
    const dx = event.clientX - dragStateRef.current.startX;
    const dy = event.clientY - dragStateRef.current.startY;
    updateCurrent({ cropX: dragStateRef.current.originX + dx, cropY: dragStateRef.current.originY + dy, cropConfirmed: false });
  };
  const endCropDrag = () => {
    dragStateRef.current.active = false;
  };
  const approveCropAndNext = () => {
    if (!currentId) return;
    const nextItems = items.map((item) => item.id === currentId ? { ...item, cropConfirmed: true } : item);
    setItems(nextItems);
    const pending = nextItems.filter((item) => !item.cropConfirmed);
    if (pending.length) setCurrentId(pending[0].id);
    else {
      setCropMode(false);
      setCheckoutOpen(true);
    }
  };
  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const uploadedAssets = await Promise.all(files.map(async (file, index) => ({ id: `img-${Date.now()}-${index}`, name: file.name.replace(/\.[^.]+$/, "") || `Upload ${index + 1}`, artwork: await readFileAsDataUrl(file), cropX: 0, cropY: 0, zoom: 1, cropConfirmed: false, selected: index === 0, shape: currentItem?.shape || "Rectangle", sizeRange: currentItem?.sizeRange || "Small", size: currentItem?.size || "5×7", finish: currentItem?.finish || "Glossy White", mount: currentItem?.mount || "Mini Easel", border: currentItem?.border || false, borderThickness: currentItem?.borderThickness || '1/4"', borderColor: currentItem?.borderColor || "#000000", quantity: 1 })));
    setItems((prev) => [...prev.map((item) => ({ ...item, selected: false })), ...uploadedAssets]);
    setCurrentId(uploadedAssets[0].id);
    setLastSelectedId(uploadedAssets[0].id);
    event.target.value = "";
  };

  return <div className="h-screen overflow-hidden bg-[#f4f1ec] text-neutral-900"><input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} /><div className="border-b border-black/5 bg-[#d9ecff] px-6 py-3 text-sm"><div className="flex w-full flex-wrap items-center justify-between gap-3"><div className="font-medium text-[#123a66]">First-time discount applied automatically: <span className="font-semibold">-{Math.round(FIRST_TIME_DISCOUNT * 100)}%</span></div><div className="text-[#2a5788]">{bulkQualified ? `Bulk discount unlocked: extra -${Math.round(BULK_10_DISCOUNT * 100)}% applied.` : `Add ${remainingToBulk} more image${remainingToBulk === 1 ? "" : "s"} to unlock an extra ${Math.round(BULK_10_DISCOUNT * 100)}% off at ${BULK_THRESHOLD}+ images.`}</div></div></div><div className="h-[calc(100vh-53px)] w-full"><div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden border border-[#e5e5e5] bg-white"><div className="flex items-center justify-between border-b border-[#e8e8e8] bg-white px-6 py-4"><div className="flex items-center gap-8"><img src={LOGO_SVG} alt="Aluminyze" className="h-6 w-auto" /><button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-2 rounded-full px-2 py-1.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"><Icon kind="upload" className="h-4 w-4" />Upload photos</button></div><ActionButton disabled={items.length === 0} onClick={() => (items.length <= 1 || needsCropCount === 0) ? setCheckoutOpen((v) => !v) : setCropMode(true)}><span className="inline-flex items-center gap-2"><Icon kind="bag" />{items.length === 0 ? "Checkout" : items.length <= 1 || needsCropCount === 0 ? `Checkout ${money(total)}` : `Review and checkout (${needsCropCount})`}</span></ActionButton></div><div className="flex flex-1 min-h-0"><div className="flex min-h-0 flex-1 flex-col overflow-hidden"><div className={cx("border-b border-[#e8e8e8] bg-white", items.length <= 1 ? "flex-1" : "")}><div className={cx("relative overflow-hidden bg-[#f3f3f3]", items.length <= 1 ? "h-full" : "")}><button type="button" className="absolute bottom-4 right-4 z-10 rounded-full bg-white/92 px-4 py-2 text-sm font-medium text-neutral-800 shadow-lg shadow-black/10 backdrop-blur hover:bg-white">3D preview</button><div className={cx("relative flex items-center justify-center p-6", items.length <= 1 ? "h-full min-h-[520px]" : "min-h-[360px] lg:min-h-[460px]")}>{currentItem ? <div style={{ width: artWidth }}><div className={cx("relative overflow-hidden rounded-[24px]", getFinishBg(currentItem.finish), currentItem.shape === "Square" ? "aspect-square" : currentItem.shape === "Panoramic" ? "aspect-[16/9]" : "aspect-[5/7]", currentItem.border ? "border-solid" : "border border-black/5")} style={currentItem.border ? { borderWidth: `${borderThicknessMap[currentItem.borderThickness || '1/4"']}px`, borderColor: currentItem.borderColor || "#000000" } : undefined}><img src={currentItem.artwork} alt={currentItem.name} className="h-full w-full object-cover" style={{ transform: `translate(${currentItem.cropX}px, ${currentItem.cropY}px) scale(${currentItem.zoom})` }} /></div></div> : <div className="flex flex-col items-center justify-center px-10 py-12 text-center"><div className="mb-3 rounded-full bg-white p-3 shadow-sm"><Icon kind="upload" /></div><div className="text-base font-semibold text-neutral-900">Upload your first image</div><ActionButton onClick={() => fileInputRef.current?.click()} className="mt-4">Upload photos</ActionButton></div>}</div></div></div>{items.length > 1 ? <div className="bg-white p-3"><div className="mb-2 flex items-center justify-between gap-3 text-xs text-neutral-500"><div>Click to focus · Shift-click or drag across thumbnails to batch select</div><div className="rounded-full bg-white px-3 py-2 text-xs font-medium text-neutral-700 shadow-sm">{selectedCount === items.length ? `Editing all ${items.length}` : `Editing ${selectedCount} selected`}</div></div><div className="flex gap-2 overflow-x-auto pb-1" onMouseUp={endThumbDrag} onMouseLeave={endThumbDrag}>{items.map((item) => <div key={item.id} className={cx("relative h-[132px] w-[104px] shrink-0 overflow-hidden rounded-2xl transition", item.selected ? "ring-2 ring-black shadow-sm" : "ring-1 ring-black/8", item.id === currentId ? "shadow-md" : "")} onMouseEnter={(event) => { if (event.buttons === 1) dragSelectToThumbnail(item.id); }}><button type="button" onMouseDown={(event) => startThumbDrag(item.id, event.shiftKey)} onClick={(event) => selectThumbnail(item.id, event)} className="h-full w-full text-left"><img src={item.artwork} alt={item.name} className="h-full w-full object-cover" style={{ transform: `translate(${item.cropX}px, ${item.cropY}px) scale(${item.zoom})` }} />{item.selected ? <div className="absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-white"><svg viewBox="0 0 24 24" className="h-3 w-3 fill-none stroke-current" strokeWidth="3"><path d="M5 13l4 4L19 7" /></svg></div> : null}{item.quantity > 1 ? <div className="absolute left-2 bottom-2 rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-neutral-800">×{item.quantity}</div> : null}</button><button type="button" onClick={() => removeImage(item.id)} className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-neutral-600 shadow-sm"><Icon kind="trash" className="h-3.5 w-3.5" /></button></div>)}</div></div> : null}</div>{!checkoutOpen ? <aside className="w-[340px] shrink-0 overflow-y-auto border-l border-[#e8e8e8] bg-white p-4"><div className="mb-4 flex flex-wrap items-start justify-between gap-3 pb-4"><div><div className="text-sm font-semibold">{currentItem ? currentItem.name : "No image selected"}</div><div className="mt-1 text-xs text-neutral-500">{currentItem ? `${currentItem.cropConfirmed ? "Ready" : "Needs crop"} · Uploaded` : "Upload an image to begin editing."}</div></div><div className="flex items-center gap-2"><ActionButton secondary disabled={!currentItem} onClick={() => setCropMode(true)}>Adjust crop</ActionButton><ActionButton secondary disabled={!currentItem} onClick={() => removeImage(currentId)}><span className="inline-flex items-center gap-2"><Icon kind="trash" className="h-4 w-4" />Remove</span></ActionButton></div></div><div className="border-t border-[#ececec] py-4"><div className="text-sm font-semibold">Quantity</div><div className="mt-3 inline-flex items-center rounded-full border border-neutral-200 bg-white"><button type="button" disabled={!currentItem || currentItem.quantity <= 1} onClick={() => currentItem && applySetting("quantity", Math.max(1, currentItem.quantity - 1))} className="px-3 py-2 text-sm text-neutral-700 disabled:opacity-40">−</button><div className="min-w-[44px] border-x border-neutral-200 px-3 py-2 text-center text-sm font-semibold text-neutral-900">{currentItem ? currentItem.quantity : 1}</div><button type="button" disabled={!currentItem} onClick={() => currentItem && applySetting("quantity", currentItem.quantity + 1)} className="px-3 py-2 text-sm text-neutral-700 disabled:opacity-40">+</button></div></div>{items.length > 1 && selectedCount > 1 ? <div className="mb-4 rounded-2xl bg-neutral-50 px-3 py-2 text-sm text-neutral-600">Changes apply to {selectedCount} selected images.</div> : null}<div className="border-t border-[#ececec] py-4"><div className="text-sm font-semibold">Shape</div><div className="mt-3"><PillGroup options={shapes} value={selectedShape} onChange={(shape) => { const firstRange = Object.keys(sizeGroupsByShape[shape] || {})[0] || "Small"; const firstSize = sizeGroupsByShape[shape]?.[firstRange]?.[0] || selectedSize; applySetting("shape", shape); applySetting("sizeRange", firstRange); applySetting("size", firstSize); }} disabled={!currentItem} /></div></div><div className="border-t border-[#ececec] py-4"><div className="text-sm font-semibold">Size</div><div className="mt-3"><SizeSection shape={selectedShape} range={selectedRange} value={selectedSize} onRangeChange={(range) => { const firstSize = sizeGroupsByShape[selectedShape]?.[range]?.[0] || selectedSize; applySetting("sizeRange", range); applySetting("size", firstSize); }} onChange={(size) => applySetting("size", size)} disabled={!currentItem} /></div></div><div className="border-t border-[#ececec] py-4"><div className="text-sm font-semibold">Finish</div><div className="mt-3"><PillGroup options={finishes} value={currentItem?.finish || null} onChange={(finish) => applySetting("finish", finish)} disabled={!currentItem} /></div></div><div className="border-t border-[#ececec] py-4"><div className="text-sm font-semibold">Effects</div><div className="mt-3"><BorderSection border={currentItem?.border || false} thickness={currentItem?.borderThickness || '1/4"'} color={currentItem?.borderColor || "#000000"} onToggle={() => applySetting("border", !currentItem?.border)} onThicknessChange={(value) => applySetting("borderThickness", value)} onColorChange={(value) => applySetting("borderColor", value)} disabled={!currentItem} /></div></div><div className="border-t border-[#ececec] pt-5"><div className="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">Mounting & display</div><div className="mt-3 flex items-center justify-between gap-3"><div className="text-sm font-semibold">Choose mount</div><button type="button" onClick={() => setMountInfoOpen(true)} className="text-xs font-medium text-black hover:text-neutral-700">View details</button></div><div className="mt-3"><PillGroup options={mounts} value={currentItem?.mount || null} onChange={(mount) => applySetting("mount", mount)} disabled={!currentItem} /></div></div></aside> : <aside className="w-[320px] shrink-0 overflow-y-auto border-l border-[#e8e8e8] bg-white p-6"><div className="mb-6 flex items-center justify-between"><div><div className="text-2xl font-semibold">Review</div><div className="mt-1 text-xs text-neutral-500">All items must be crop-confirmed before checkout</div></div><button type="button" onClick={() => setCheckoutOpen(false)} className="rounded-full bg-neutral-100 p-2 text-neutral-600 hover:bg-neutral-200"><Icon kind="close" /></button></div><div className="space-y-3">{(firstTimeDiscountAmount > 0 || (bulkQualified && bulkDiscountAmount > 0)) ? <div className="rounded-[24px] bg-neutral-50 p-4"><div className="mb-2 text-sm font-medium text-neutral-700">Discounts</div>{firstTimeDiscountAmount > 0 ? <div className="flex items-center justify-between text-sm text-neutral-600"><span>First-time discount</span><span>-{money(firstTimeDiscountAmount)}</span></div> : null}{bulkQualified && bulkDiscountAmount > 0 ? <div className="mt-2 flex items-center justify-between text-sm text-neutral-600"><span>10+ images discount</span><span>-{money(bulkDiscountAmount)}</span></div> : null}</div> : null}<div className="rounded-[24px] border border-neutral-200 p-4"><div className="mb-3 text-sm font-medium text-neutral-700">Order total</div><div className="flex items-center justify-between text-sm text-neutral-600"><span>Subtotal</span><span>{money(subtotal)}</span></div>{firstTimeDiscountAmount > 0 ? <div className="mt-2 flex items-center justify-between text-sm text-neutral-600"><span>First-time discount</span><span>-{money(firstTimeDiscountAmount)}</span></div> : null}{bulkQualified && bulkDiscountAmount > 0 ? <div className="mt-2 flex items-center justify-between text-sm text-neutral-600"><span>10+ images discount</span><span>-{money(bulkDiscountAmount)}</span></div> : null}<div className="mt-2 flex items-center justify-between text-sm text-neutral-600"><span>Shipping</span><span>Free</span></div><div className="mt-4 flex items-center justify-between text-lg font-semibold"><span>Total</span><span>{money(total)}</span></div></div><ActionButton onClick={() => { if (items.length > 1 && needsCropCount > 0) { setCheckoutOpen(false); setCropMode(true); } }} className="w-full">{items.length > 1 && needsCropCount > 0 ? `Review and checkout (${needsCropCount})` : "Proceed to checkout"}</ActionButton></div></aside>}</div></div></div><MountInfoModal open={mountInfoOpen} selectedMount={currentItem?.mount} onClose={() => setMountInfoOpen(false)} onSelect={(mount) => { if (currentItem) applySetting("mount", mount); setMountInfoOpen(false); }} /><CropModal open={cropMode} item={currentItem} items={items} needsCropCount={needsCropCount} onClose={() => setCropMode(false)} onSelectItem={setCurrentId} onApprove={approveCropAndNext} onZoomIn={() => changeZoom(0.1)} onZoomOut={() => changeZoom(-0.1)} onReset={() => updateCurrent({ cropX: 0, cropY: 0, zoom: 1, cropConfirmed: false })} onStartDrag={startCropDrag} onMoveDrag={onCropDrag} onEndDrag={endCropDrag} artWidth={artWidth} finishBg={getFinishBg(currentItem?.finish || "Glossy White")} borderThicknessMap={borderThicknessMap} /></div>;
}
