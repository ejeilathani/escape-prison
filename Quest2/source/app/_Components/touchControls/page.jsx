'use client';

import { useEffect, useRef, useState } from 'react';

export function useTouchInput() {
  const input = useRef({ enabled: false, x: 0, z: 0, look: null });
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)');
    let touched = false;
    const update = () => {
      const enabled = touched || coarse.matches || navigator.maxTouchPoints > 0;
      if (enabled && document.pointerLockElement) document.exitPointerLock?.();
      input.current.enabled = enabled;
      setTouch(enabled);
    };
    function detect(e) {
      if (e.pointerType !== 'touch' || touched) return;
      touched = true;
      update();
    }
    update();
    window.addEventListener('pointerdown', detect, true);
    coarse.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('pointerdown', detect, true);
      coarse.removeEventListener?.('change', update);
    };
  }, []);
  return [touch, input];
}

function keyEvent(code, down) {
  window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }));
}

export function tapKey(code) {
  keyEvent(code, true);
  keyEvent(code, false);
}

export default function TouchControls({ input, buttons, onPause }) {
  const stick = useRef(null);
  const look = useRef(null);
  const knob = useRef(null);
  const held = useRef(new Set());
  const [active, setActive] = useState([]);

  useEffect(() => {
    const state = input.current;
    const toggled = held.current;
    function release() {
      state.x = 0;
      state.z = 0;
      stick.current = null;
      look.current = null;
      if (knob.current) knob.current.style.transform = '';
      for (const code of toggled) keyEvent(code, false);
      toggled.clear();
    }
    const blur = () => {
      release();
      setActive([]);
    };
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('blur', blur);
      release();
    };
  }, [input]);

  function moveStick(event) {
    if (stick.current !== event.pointerId) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const radius = width * 0.32;
    const dx = event.clientX - left - width / 2;
    const dz = event.clientY - top - height / 2;
    const distance = Math.hypot(dx, dz);
    const divisor = Math.max(radius, distance);
    input.current.x = distance < 7 ? 0 : dx / divisor;
    input.current.z = distance < 7 ? 0 : dz / divisor;
    const knobX = input.current.x * radius;
    const knobZ = input.current.z * radius;
    knob.current.style.transform = `translate(${knobX}px, ${knobZ}px)`;
  }

  function releaseStick(event) {
    if (stick.current !== event.pointerId) return;
    stick.current = null;
    input.current.x = 0;
    input.current.z = 0;
    knob.current.style.transform = '';
  }

  function releaseLook(event) {
    if (look.current?.id === event.pointerId) look.current = null;
  }

  function press(button) {
    if (!button.toggle) {
      if (button.action) button.action();
      else tapKey(button.code);
      return;
    }
    const enabled = !held.current.has(button.code);
    if (enabled) held.current.add(button.code);
    else held.current.delete(button.code);
    keyEvent(button.code, enabled);
    setActive([...held.current]);
  }

  return (
    <div className="touch-controls">
      <div className="touch-look" aria-label="Swipe to look"
        onPointerDown={(event) => {
          if (look.current || event.button !== 0) return;
          try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { return; }
          look.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onPointerMove={(event) => {
          const last = look.current;
          if (last?.id !== event.pointerId) return;
          input.current.look?.(event.clientX - last.x, event.clientY - last.y);
          last.x = event.clientX;
          last.y = event.clientY;
        }}
        onPointerUp={releaseLook} onPointerCancel={releaseLook} onLostPointerCapture={releaseLook} />
      <div className="touch-stick" aria-label="Movement joystick"
        onPointerDown={(event) => {
          if (stick.current !== null || event.button !== 0) return;
          try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { return; }
          stick.current = event.pointerId;
          moveStick(event);
        }}
        onPointerMove={moveStick}
        onPointerUp={releaseStick} onPointerCancel={releaseStick} onLostPointerCapture={releaseStick}>
        <span ref={knob} />
      </div>
      <button type="button" className="touch-button touch-pause" aria-label="Pause"
        onClick={(event) => { event.stopPropagation(); onPause(); }}>Ⅱ</button>
      <div className="touch-actions">
        {buttons.map((button) => (
          <button key={button.label} type="button" className="touch-button"
            aria-pressed={button.toggle ? active.includes(button.code) : button.pressed}
            onClick={(event) => { event.stopPropagation(); press(button); }}>
            {button.label}
          </button>
        ))}
      </div>
    </div>
  );
}
