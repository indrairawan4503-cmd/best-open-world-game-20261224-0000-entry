// main.js — Lantern Vale Courier: wires input, movement, quests, camera and
// rendering into one open-world loop. Cross the vale on foot or by cart,
// follow the dashed route, choose bridge / ford / pass, deliver six parcels.
import { LANDMARKS } from './world-data.js';
import { buildTerrainCanvas, drawTerrain } from './terrain.js';
import { makeCamera, updateCamera, worldToScreen, screenToWorld } from './camera.js';
import { createInput, moveVector, sprintHeld } from './input.js';
import { makeCourier, updateCourier, drawCourier } from './character.js';
import { makeCart, updateCart, drawCart } from './vehicle.js';
import { updateQuests, currentQuest } from './quests.js';
import { drawWorldRoute } from './route.js';
import { drawLandmarks, drawLandmarkLabels, drawLanterns } from './render-world.js';
import { drawMinimap, drawFullMap, drawCompass } from './minimap.js';
import {
  drawTaskPanel, drawStatusBar, drawToast, drawControlsFooter,
  drawObjectiveEdgeMarker, drawDawnVignette,
} from './hud.js';
import { playLanternChime, playDeliveryFanfare, playCartBell, playDiscoveryHorn } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const terrainCanvas = buildTerrainCanvas();

const state = {
  courier: makeCourier(930, 2680),
  cart: makeCart(1030, 2760),
  inCart: false,
  questIndex: 0,
  delivered: 0,
  lanternsLit: new Set(),
  discovered: new Set(['emberford']),
  waypoint: null,
  mapOpen: false,
  toast: null,
  time: 0,
};
state.cart.angle = -0.7;
const cam = makeCamera(state.courier.x, state.courier.y);

function traveller() { return state.inCart ? state.cart : state.courier; }
function showToast(title, body, seconds = 4.5) {
  state.toast = { title, body, until: state.time + seconds };
  document.getElementById('status').textContent = `${title}. ${body}`;
}

function tryEnterOrExitCart() {
  if (state.inCart) {
    state.inCart = false;
    state.courier.x = state.cart.x + Math.cos(state.cart.angle + Math.PI / 2) * 78;
    state.courier.y = state.cart.y + Math.sin(state.cart.angle + Math.PI / 2) * 78;
    state.courier.vx = state.courier.vy = 0;
    showToast('ON FOOT', 'The cart waits here. Press E beside it to drive again.', 2.6);
  } else if (Math.hypot(state.courier.x - state.cart.x, state.courier.y - state.cart.y) < 150) {
    state.inCart = true;
    playCartBell();
    showToast('DELIVERY CART', 'W drive · A/D steer · S brake · Shift hurry · E hop out.', 3);
  } else {
    showToast('NO CART NEARBY', 'Walk to your delivery cart, then press E.', 2.4);
  }
}

const input = createInput(canvas, {
  onKey(key) {
    if (key === 'e') tryEnterOrExitCart();
    if (key === 'm') state.mapOpen = !state.mapOpen;
    if (key === 'r') { // reset to Emberford if ever stuck
      state.courier.x = 930; state.courier.y = 2680;
      state.cart.x = 1030; state.cart.y = 2760; state.cart.speed = 0;
      state.inCart = false;
      showToast('BACK AT EMBERFORD', 'Fresh start from the home depot.', 2.4);
    }
  },
  onClick(sx, sy) {
    if (sx > 933 && sx < 1269 && sy > 11 && sy < 248) { // clicked the minimap
      state.waypoint = { x: (sx - 940) / 322 * 5200, y: (sy - 18) / 223 * 3600 };
    } else {
      const [wx, wy] = screenToWorld(cam, sx, sy);
      state.waypoint = { x: wx, y: wy };
    }
    showToast('WAYPOINT SET', 'Follow the white marker, or click again to move it.', 2);
  },
  onWheel(deltaY) {
    cam.targetZoom = Math.max(0.52, Math.min(1.25, cam.targetZoom - Math.sign(deltaY) * 0.09));
  },
});

// Deterministic screenshot poses (?shot=cover|vehicle|discovery|map): real
// game state, placed mid-journey so each frame shows the actual systems.
function applyShotPose(name) {
  if (name === 'cover') {
    state.questIndex = 1; state.delivered = 1;
    state.discovered = new Set(['emberford', 'willowmere']);
    state.lanternsLit = new Set([0, 1, 2]);
    state.courier.x = 2240; state.courier.y = 1640; state.courier.facing = 1;
    state.cart.x = 2140; state.cart.y = 1785; state.cart.angle = -0.12;
    cam.x = 2480; cam.y = 1600; cam.zoom = cam.targetZoom = 0.64;
    showToast('CHOOSE YOUR CROSSING', 'Bridge ahead, ford to the south, mountain pass to the north.', 999);
  } else if (name === 'vehicle') {
    state.questIndex = 1; state.delivered = 1;
    state.discovered = new Set(['emberford', 'willowmere', 'arch']);
    state.lanternsLit = new Set([0, 1, 2, 7]);
    state.inCart = true;
    state.cart.x = 2630; state.cart.y = 1750; state.cart.angle = 0; state.cart.speed = 520;
    state.courier.x = 2630; state.courier.y = 1750;
    cam.x = 2960; cam.y = 1660; cam.zoom = cam.targetZoom = 0.8;
    showToast('CROSSING THE RIVER LISS', 'Stone Arch ahead — the lighthouse road climbs beyond it.', 999);
  } else if (name === 'discovery') {
    state.questIndex = 2; state.delivered = 2;
    state.discovered = new Set(['emberford', 'willowmere', 'arch', 'lighthouse']);
    state.lanternsLit = new Set([0, 1, 2, 4, 7]);
    state.courier.x = 4370; state.courier.y = 790; state.courier.facing = 1;
    state.cart.x = 4250; state.cart.y = 880; state.cart.angle = -0.5;
    cam.x = 4460; cam.y = 700; cam.zoom = cam.targetZoom = 0.82;
    showToast('DISCOVERED: Lantern Lighthouse', 'Parcel delivered! Next: carry lamp oil west to the Old Windmill.', 999);
  } else if (name === 'map') {
    state.questIndex = 1; state.delivered = 1;
    state.discovered = new Set(['emberford', 'willowmere']);
    state.lanternsLit = new Set([0, 1, 2]);
    state.courier.x = 2240; state.courier.y = 1640;
    state.cart.x = 2140; state.cart.y = 1785;
    state.mapOpen = true;
    cam.x = 2420; cam.y = 1620;
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotPose(shot);
else showToast('WELCOME, COURIER', 'Deliver plum jam north to Willowmere. Your cart is beside you — press E.', 6);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  const move = moveVector(input);
  const sprint = sprintHeld(input);

  if (!state.mapOpen) {
    if (state.inCart) {
      updateCart(state.cart, move, sprint, dt);
      state.courier.x = state.cart.x; state.courier.y = state.cart.y;
    } else {
      updateCourier(state.courier, move, sprint, dt);
    }
    const t = traveller();
    for (const event of updateQuests(state, t.x, t.y)) {
      if (!shot) showToast(event.title, event.body, 5);
      if (event.type === 'delivered') playDeliveryFanfare();
      else if (event.type === 'lantern') playLanternChime();
      else if (event.type === 'discovered') playDiscoveryHorn();
    }
    if (state.waypoint && Math.hypot(t.x - state.waypoint.x, t.y - state.waypoint.y) < 70) {
      state.waypoint = null;
      showToast('WAYPOINT REACHED', 'Nice navigating, courier.', 2.4);
    }
  }

  const t = traveller();
  if (!shot) updateCamera(cam, t.x, t.y, t.vx ?? 0, t.vy ?? 0, dt);
  else { cam.zoom = cam.targetZoom; }

  // ---- draw the world ----
  drawTerrain(ctx, terrainCanvas, cam, cam.zoom);
  const quest = currentQuest(state);
  drawWorldRoute(ctx, cam, quest, t.x, t.y, state.time);
  if (state.waypoint) {
    const [wx, wy] = worldToScreen(cam, state.waypoint.x, state.waypoint.y);
    const [px, py] = worldToScreen(cam, t.x, t.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4; ctx.setLineDash([10, 14]);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(wx, wy); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(wx, wy, 10, 0, 7); ctx.fill();
  }
  drawLanterns(ctx, cam, state.lanternsLit, state.time);
  drawLandmarks(ctx, cam, state.time);
  // cart dust
  for (const d of state.cart.dust) {
    const [dx, dy] = worldToScreen(cam, d.x, d.y);
    ctx.fillStyle = `rgba(220,190,140,${d.life * 0.5})`;
    ctx.beginPath(); ctx.arc(dx, dy, (1 - d.life) * 26 + 8, 0, 7); ctx.fill();
  }
  const [cartSx, cartSy] = worldToScreen(cam, state.cart.x, state.cart.y);
  drawCart(ctx, cartSx, cartSy, cam.zoom, state.cart, state.inCart, state.time);
  if (!state.inCart) {
    const [px, py] = worldToScreen(cam, state.courier.x, state.courier.y);
    drawCourier(ctx, px, py, cam.zoom, state.courier, state.time);
    if (Math.hypot(state.courier.x - state.cart.x, state.courier.y - state.cart.y) < 150) {
      ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(43,32,18,0.85)';
      ctx.strokeText('E — DRIVE CART', cartSx, cartSy - 74 * cam.zoom);
      ctx.fillStyle = '#ffd166'; ctx.fillText('E — DRIVE CART', cartSx, cartSy - 74 * cam.zoom);
      ctx.textAlign = 'left';
    }
  }
  drawLandmarkLabels(ctx, cam, quest?.target.id);
  drawDawnVignette(ctx, state.time);

  // ---- HUD ----
  if (state.mapOpen) {
    drawFullMap(ctx, state, t, state.time);
  } else {
    drawTaskPanel(ctx, state, t);
    drawMinimap(ctx, state, t, state.time);
    drawCompass(ctx, state, t);
    drawStatusBar(ctx, state, t);
    drawObjectiveEdgeMarker(ctx, cam, state, t);
    drawToast(ctx, state, state.time);
    drawControlsFooter(ctx);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Small API for automated playthrough checks (and curious couriers).
window.__lanternVale = {
  state, cam,
  landmarks: LANDMARKS,
  teleport(x, y) { state.courier.x = x; state.courier.y = y; state.cart.x = x + 60; state.cart.y = y + 40; },
  summary() {
    return {
      questIndex: state.questIndex, delivered: state.delivered,
      lanterns: state.lanternsLit.size, discovered: state.discovered.size,
      inCart: state.inCart, mapOpen: state.mapOpen,
      courier: [Math.round(state.courier.x), Math.round(state.courier.y)],
      cart: [Math.round(state.cart.x), Math.round(state.cart.y)],
      cartSpeed: Math.round(state.cart.speed),
    };
  },
};
