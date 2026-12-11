// Only request capture from a deliberate click. A rejected request leaves drag-look available.
export function mouseCamera(getCanvas, enabled, look, onUnlock) {
  let held = false, moved = false, pending = null, owned = null, timer;
  function settle() {
    pending = null;
    clearTimeout(timer);
  }
  function release() {
    held = false;
    settle();
    if (owned && document.pointerLockElement === owned) {
      try { document.exitPointerLock?.(); } catch {}
    }
  }
  function changed() {
    const previous = owned;
    const target = document.pointerLockElement;
    owned = target && target === getCanvas() ? target : null;
    const expected = owned && pending === owned;
    settle();
    held = false;
    if (owned && (!enabled() || (!expected && !previous))) release();
    if (previous && !owned) onUnlock?.();
  }
  function request() {
    const canvas = getCanvas();
    if (!enabled() || pending || document.pointerLockElement || !canvas?.isConnected ||
        typeof canvas.requestPointerLock !== 'function' || navigator.userActivation?.isActive === false) return;
    pending = canvas;
    timer = setTimeout(settle, 1800);
    try {
      const result = canvas.requestPointerLock();
      result?.catch?.(() => { if (pending === canvas) settle(); });
    } catch { settle(); }
  }
  function down(e) {
    moved = false;
    held = e.pointerType === 'mouse' && e.button === 0 && enabled() && e.target === getCanvas();
  }
  function up() { held = false; }
  function move(e) {
    if (!enabled() || e.sourceCapabilities?.firesTouchEvents) return;
    if (!owned || owned !== document.pointerLockElement) {
      if (!held || !(e.buttons & 1)) return;
      moved = true;
    }
    look(e);
  }
  function click(e) {
    if (!moved && e.isTrusted && e.detail && !e.sourceCapabilities?.firesTouchEvents &&
        (!e.pointerType || e.pointerType === 'mouse') && e.target === getCanvas()) request();
  }
  const events = { pointerdown: down, pointerup: up, pointercancel: up, mousemove: move,
    click, pointerlockchange: changed, pointerlockerror: settle };
  for (const [name, fn] of Object.entries(events)) document.addEventListener(name, fn);
  window.addEventListener('blur', release);
  function dispose() {
    for (const [name, fn] of Object.entries(events)) document.removeEventListener(name, fn);
    window.removeEventListener('blur', release);
    release();
  }
  return { request, release, dispose };
}
