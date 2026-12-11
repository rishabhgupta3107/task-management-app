/**
 * Trend: a client report laid on the desk, a tray holding twelve daily bars
 * that climb toward a dashed target. The pointer picks a day: its bar stands
 * up and takes the bright edge, and its neighbours lift less the farther they
 * are, the stagger spreading out from the pointer. At rest the trend climbs
 * with a dip mid-month and the last day, today, is bright. The slider is the
 * stagger step, in ms.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, open, mk, put, solid,
  tween, tset, tval, tdone, pointer, register, disposer,
} = HL;

const N = 12, CELL = 13, FOOT = 10, DEPTH = 13, PB = 4, LIFT = 28, TARGET = 44;
const REST = [9, 13, 11, 17, 22, 19, 15, 25, 31, 28, 36, 43];
// The row runs along y, today at the back: on screen time reads left to right, climbing.
const X0 = -8, X1 = DEPTH + 8, Y0 = -7, Y1 = N * CELL + 7;
const yOf = (i) => (N - 1 - i) * CELL + (CELL - FOOT) / 2;
/** Extra height by distance from the picked day: the reach ends three bars out. */
const reach = (d) => (d === 0 ? LIFT : d === 1 ? 11 : d === 2 ? 5 : d === 3 ? 2 : 0);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[X0, Y0, -PB], [X1, Y1, -PB], [X1, Y0, -PB], [X0, Y1, -PB], [0, yOf(N - 1), REST[N - 1] + LIFT]], 200, 170);
  const P = proj(C), front = facing(C);
  let step = value, picked = -1;

  const g = mk("g", {}, svg);
  const [tr, ti] = rings(X0, Y0, X1, Y1, 7, 2);
  put(solid(g), prism(P, front, tr, ti, -PB, 0));
  // The target runs along the back edge, behind every bar, so a bar that clears it covers it.
  mk("path", { class: "dash nf", d: open([P(0, Y0 + 4, TARGET), P(0, Y1 - 4, TARGET)]) }, g);

  // Built today first: the smallest y is the back, so this order paints back to front.
  const bars = [];
  for (let i = N - 1; i >= 0; i--) {
    const y0 = yOf(i);
    const [ring, inner] = rings(0, y0, DEPTH, y0 + FOOT, 2.4, 0.9);
    bars[i] = { h0: REST[i], ring, inner, tw: tween(REST[i]), el: solid(g), drawn: NaN, cx: P(DEPTH / 2, y0 + FOOT / 2, 0)[0] };
  }

  function draw(b, h, bright) {
    if (h !== b.drawn) { b.drawn = h; put(b.el, prism(P, front, b.ring, b.inner, 0, Math.max(0.6, h))); }
    b.el.sil.classList.toggle("hi", bright);
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    const lit = picked >= 0 ? picked : N - 1;
    bars.forEach((b, i) => { draw(b, tval(b.tw, now), i === lit); if (!tdone(b.tw, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // Pick by the bars' rest centres on screen: they never move, so the hover cannot flicker.
  function pick(sx) {
    let best = 0;
    bars.forEach((b, i) => { if (Math.abs(b.cx - sx) < Math.abs(bars[best].cx - sx)) best = i; });
    return best;
  }

  function retarget(a) {
    if (a === picked) return;
    const now = performance.now(), from = a >= 0 ? a : picked;
    picked = a;
    bars.forEach((b, i) => {
      const lift = a >= 0 ? reach(Math.abs(i - a)) : 0;
      tset(b.tw, clamp(b.h0 + lift, 0, REST[N - 1] + LIFT), now, Math.abs(i - from) * step);
    });
    read.textContent = a >= 0 ? "day " + String(a + 1).padStart(2, "0") : "rest";
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => retarget(p[0] < bars[0].cx - CELL || p[0] > bars[N - 1].cx + CELL ? -1 : pick(p[0])),
    leave: () => retarget(-1),
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { step = v; }, destroy: bag.dispose };
}

hairline({
  name: "trend",
  means: "A client's daily bars climb toward a target; the day under the pointer stands up.",
  rules: [1, 2, 4, 5, 9],
  range: [30, 45, 60],
  tour: [[150, 180], [214, 150], [270, 120], null],
  mount,
});
