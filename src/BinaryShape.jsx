import { useEffect, useRef, useState } from "react";

const shapes = ["Ring", "Globe", "Wave"];
const { sin, cos, PI } = Math;

// The same bit keeps its identity across the three surfaces.
function makeBits(columns, rows) {
  return Array.from({ length: columns * rows }, (_, i) => {
    const u = (i % columns) / columns;
    const v = (Math.floor(i / columns) + .5) / rows;
    const a = u * 2 * PI, b = v * 2 * PI;
    const r = .62 + .27 * cos(b);
    const lat = Math.acos(2 * v - 1);
    return {
      glyph: (i * 73 % 113) % 2 ? "1" : "0",
      warm: i % 13 < 2,
      points: [
        [r * cos(a), r * sin(a), .27 * sin(b)],
        [.81 * cos(a) * sin(lat), .81 * sin(a) * sin(lat), .81 * cos(lat)],
        [(u - .5) * 1.6, (v - .5) * 1.24, .32 * sin(a + b * .65)]
      ]
    };
  });
}

export function BinaryShape() {
  const canvas = useRef(null);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const el = canvas.current;
    const button = el.parentElement;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let bits, size, frame, scroll = 0, target = 0, phase = 0;
    let pointer = null, strength = 0, hover = 0;

    function draw() {
      frame = null;
      if (!size) return;
      const diff = target - phase;
      phase = reduced.matches || diff < .002 ? target : phase + diff * .105;
      strength = reduced.matches ? 0 : strength + (hover - strength) * .2;
      const index = Math.floor(phase) % shapes.length;
      const mix = phase % 1;
      const tilt = .88 + scroll * 3.8;
      const spin = -.53 + scroll * 2.4;
      const c = cos(tilt), s = sin(tilt), p = cos(spin), q = sin(spin);
      const radius = size * .48;
      ctx.clearRect(0, 0, size, size);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "600 " + Math.max(9, size * .022) + "px monospace";
      for (const bit of bits) {
        const from = bit.points[index], to = bit.points[(index + 1) % shapes.length];
        const x = from[0] + (to[0] - from[0]) * mix;
        const y = from[1] + (to[1] - from[1]) * mix;
        const z = from[2] + (to[2] - from[2]) * mix;
        const depth = y * s + z * c;
        const height = y * c - z * s;
        let left = size / 2 + radius * (x * p - height * q);
        let top = size / 2 + radius * (x * q + height * p);
        // Hit-test the projected surface before hover pushes the digits away.
        bit.x = left;
        bit.y = top;
        let force = 0;
        if (pointer && strength > .002) {
          const dx = left - pointer.x, dy = top - pointer.y;
          force = strength * Math.max(0, 1 - Math.hypot(dx, dy) / (size * .22)) ** 2;
          left += dx * force * 2;
          top += dy * force * 2;
        }
        ctx.globalAlpha = Math.min(1, .56 + depth * .49 + force);
        ctx.fillStyle = bit.warm || force > .12 ? "#a04a18" : "#173b57";
        ctx.fillText(bit.glyph, left, top);
      }
      if (target !== phase || (!reduced.matches && Math.abs(hover - strength) > .002)) schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      size = el.clientWidth;
      const ratio = Math.min(devicePixelRatio, 2);
      el.width = el.height = Math.round(size * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      bits = size < 420 ? makeBits(42, 14) : makeBits(68, 22);
      schedule();
    }
    function hitsShape(x, y) {
      const radius = Math.max(10, size * .026);
      return bits?.some(bit => (bit.x - x) ** 2 + (bit.y - y) ** 2 <= radius ** 2);
    }
    function move(event) {
      const box = el.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      el.style.cursor = hitsShape(pointer.x, pointer.y) ? "pointer" : "default";
      hover = 1;
      schedule();
    }
    function leave() { hover = 0; schedule(); }
    function turn(event) { scroll = event.detail; schedule(); }
    function change(event) {
      // Keyboard and assistive technology activation have no pointer coordinates.
      if (event.detail !== 0) {
        const box = el.getBoundingClientRect();
        if (!hitsShape(event.clientX - box.left, event.clientY - box.top)) return;
      }
      target++;
      setActive(target % shapes.length);
      schedule();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    el.addEventListener("turn", turn);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);
    button.addEventListener("click", change);
    reduced.addEventListener("change", schedule);
    setActive(0);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener("turn", turn);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
      button.removeEventListener("click", change);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  return <button className="binary" type="button" disabled={active === null}
    aria-label={`Binary ${shapes[active ?? 0]}. Activate to cycle shapes`}>
    <canvas ref={canvas} aria-hidden="true" />
  </button>;
}
