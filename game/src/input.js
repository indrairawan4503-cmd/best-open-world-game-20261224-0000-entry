// input.js — keyboard + mouse state. WASD/arrows move, Shift sprints,
// E enters/leaves the cart, M opens the full map, click sets a waypoint,
// mouse wheel zooms the camera.
export function createInput(canvas, hooks) {
  const keys = new Set();
  const input = { keys, mouseX: 640, mouseY: 360 };
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) hooks.onKey?.(k);
    keys.add(k);
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) / r.width * 1280;
    input.mouseY = (e.clientY - r.top) / r.height * 720;
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    hooks.onClick?.((e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720);
  });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); hooks.onWheel?.(e.deltaY); }, { passive: false });
  return input;
}

export function moveVector(input) {
  const k = input.keys;
  let x = 0, y = 0;
  if (k.has('a') || k.has('arrowleft')) x -= 1;
  if (k.has('d') || k.has('arrowright')) x += 1;
  if (k.has('w') || k.has('arrowup')) y -= 1;
  if (k.has('s') || k.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
}
export function sprintHeld(input) { return input.keys.has('shift'); }
