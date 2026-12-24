// hud.js — task panel, counters, stamina/speed bar, toasts, edge objective
// marker and the controls footer. Big type: it must read on a contact sheet.
import { currentQuest, questDistanceMeters } from './quests.js';
import { worldToScreen } from './camera.js';

function panel(ctx, x, y, w, h, fill = 'rgba(43,32,18,0.9)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
}

export function drawTaskPanel(ctx, state, traveller) {
  const quest = currentQuest(state);
  panel(ctx, 18, 18, 392, 150);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166'; ctx.font = '700 21px Georgia, serif';
  ctx.fillText('🏮 LANTERN VALE COURIER', 38, 50);
  if (quest) {
    ctx.fillStyle = '#fff7e0'; ctx.font = '700 27px Georgia, serif';
    ctx.fillText(`TASK ${quest.index + 1}/6: Deliver to`, 38, 86);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(quest.target.name, 38, 118);
    ctx.fillStyle = 'rgba(247,234,210,0.9)'; ctx.font = '600 18px Georgia, serif';
    ctx.fillText(`${quest.parcel} · ${questDistanceMeters(state, traveller.x, traveller.y)} m away`, 38, 146);
  } else {
    ctx.fillStyle = '#95d46a'; ctx.font = '700 27px Georgia, serif';
    ctx.fillText('ALL PARCELS DELIVERED!', 38, 92);
    ctx.fillStyle = 'rgba(247,234,210,0.9)'; ctx.font = '600 18px Georgia, serif';
    ctx.fillText('Roam free: light every lantern, find every landmark.', 38, 126);
  }
  // counters under the task panel
  panel(ctx, 18, 180, 392, 52);
  ctx.fillStyle = '#f7ead2'; ctx.font = '700 20px Georgia, serif';
  ctx.fillText(`🏮 Lanterns ${state.lanternsLit.size}/12`, 38, 214);
  ctx.fillText(`✦ Landmarks ${state.discovered.size}/8`, 218, 214);
}

export function drawStatusBar(ctx, state, traveller) {
  panel(ctx, 18, 622, 392, 80);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166'; ctx.font = '700 20px Georgia, serif';
  if (state.inCart) {
    const kmh = Math.round(Math.abs(state.cart.speed) / 14);
    ctx.fillText(`🛻 DELIVERY CART · ${kmh} km/h`, 38, 652);
    ctx.fillStyle = 'rgba(247,234,210,0.9)'; ctx.font = '600 17px Georgia, serif';
    ctx.fillText(state.cart.blockedByWater ? 'Deep water! Reverse out (S) or press E.' :
      `On ${state.cart.groundType} — roads are fastest. E to hop out.`, 38, 682);
  } else {
    ctx.fillText('🚶 ON FOOT', 38, 652);
    ctx.fillStyle = 'rgba(247,234,210,0.9)'; ctx.font = '600 17px Georgia, serif';
    const nearCart = Math.hypot(state.courier.x - state.cart.x, state.courier.y - state.cart.y) < 130;
    ctx.fillText(nearCart ? 'Press E to drive the delivery cart!' :
      `Crossing ${state.courier.groundType ?? 'meadow'} · Shift = sprint`, 38, 682);
  }
  // stamina / speed bar
  const frac = state.inCart ? Math.min(1, Math.abs(state.cart.speed) / 700) : state.courier.stamina;
  ctx.fillStyle = 'rgba(247,234,210,0.25)';
  ctx.beginPath(); ctx.roundRect(308, 634, 84, 14, 7); ctx.fill();
  ctx.fillStyle = state.inCart ? '#4cc9f0' : '#95d46a';
  ctx.beginPath(); ctx.roundRect(308, 634, 84 * frac, 14, 7); ctx.fill();
}

export function drawToast(ctx, state, time) {
  if (!state.toast || time > state.toast.until) return;
  const w = 640, x = 640 - w / 2, y = 548;
  panel(ctx, x, y, w, 86, 'rgba(62,44,14,0.95)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = '700 29px Georgia, serif';
  ctx.fillText(state.toast.title, 640, y + 38);
  ctx.fillStyle = '#fff7e0'; ctx.font = '600 19px Georgia, serif';
  ctx.fillText(state.toast.body, 640, y + 68);
  ctx.textAlign = 'left';
}

export function drawControlsFooter(ctx) {
  ctx.fillStyle = 'rgba(35,50,35,0.8)';
  ctx.beginPath(); ctx.roundRect(428, 676, 824, 36, 18); ctx.fill();
  ctx.fillStyle = '#f7ead2'; ctx.font = '600 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('WASD move · Shift sprint · E cart · M map · Click = waypoint · Wheel = zoom', 840, 700);
  ctx.textAlign = 'left';
}

// Off-screen objective arrow pinned to the screen edge, with name + distance.
export function drawObjectiveEdgeMarker(ctx, cam, state, traveller) {
  const quest = currentQuest(state);
  if (!quest) return;
  const [sx, sy] = worldToScreen(cam, quest.target.x, quest.target.y);
  if (sx > 90 && sx < 1190 && sy > 90 && sy < 640) return; // beacon already visible
  const ex = Math.max(120, Math.min(1160, sx));
  let ey = Math.max(96, Math.min(600, sy));
  if (ex > 800 && ey < 300) ey = 306; // never cover the minimap
  const angle = Math.atan2(sy - ey, sx - ex);
  ctx.save(); ctx.translate(ex, ey);
  ctx.fillStyle = 'rgba(120,70,5,0.92)';
  ctx.beginPath(); ctx.roundRect(-118, -26, 236, 52, 26); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.rotate(angle);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(74, -11); ctx.lineTo(74, 11); ctx.closePath(); ctx.fill();
  ctx.rotate(-angle);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e0'; ctx.font = '700 19px Georgia, serif';
  ctx.fillText(quest.target.name, -8, -2);
  ctx.fillStyle = '#ffd166'; ctx.font = '600 16px Georgia, serif';
  ctx.fillText(`${questDistanceMeters(state, traveller.x, traveller.y)} m`, -8, 19);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawDawnVignette(ctx, time) {
  const grad = ctx.createRadialGradient(640, 330, 420, 640, 360, 860);
  grad.addColorStop(0, 'rgba(255,214,140,0.05)');
  grad.addColorStop(1, 'rgba(30,40,60,0.28)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  void time;
}
