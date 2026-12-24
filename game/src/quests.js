// quests.js — the parcel chain and discovery systems: deliveries, lantern
// collecting and landmark discovery, each rewarding route choice.
import { QUESTS, LANDMARKS, LANTERNS, landmarkById, distanceBetween } from './world-data.js';

export function currentQuest(state) {
  if (state.questIndex >= QUESTS.length) return null;
  const q = QUESTS[state.questIndex];
  return { ...q, index: state.questIndex, target: landmarkById(q.to), origin: landmarkById(q.from) };
}

// Checks arrivals each frame; returns event strings for toasts/sound.
export function updateQuests(state, travellerX, travellerY) {
  const events = [];
  const quest = currentQuest(state);
  if (quest && distanceBetween(travellerX, travellerY, quest.target.x, quest.target.y) < quest.target.r + 55) {
    state.delivered += 1;
    state.questIndex += 1;
    const next = currentQuest(state);
    events.push({
      type: 'delivered',
      title: `DELIVERED to ${quest.target.name}!`,
      body: next ? `Next: carry ${next.parcel} to ${next.target.name}.` : 'Every parcel delivered — the vale is yours to roam!',
    });
  }
  for (const lantern of LANTERNS) {
    if (!state.lanternsLit.has(lantern.id) && distanceBetween(travellerX, travellerY, lantern.x, lantern.y) < 78) {
      state.lanternsLit.add(lantern.id);
      events.push({
        type: 'lantern',
        title: `VALE LANTERN LIT  ${state.lanternsLit.size} / ${LANTERNS.length}`,
        body: 'Off-road lanterns mark the shortcuts worth taking.',
      });
    }
  }
  for (const landmark of LANDMARKS) {
    if (!state.discovered.has(landmark.id) && distanceBetween(travellerX, travellerY, landmark.x, landmark.y) < landmark.r + 190) {
      state.discovered.add(landmark.id);
      events.push({
        type: 'discovered',
        title: `DISCOVERED: ${landmark.name}`,
        body: `${landmark.note}  (${state.discovered.size} / ${LANDMARKS.length} landmarks)`,
      });
    }
  }
  return events;
}

export function questDistanceMeters(state, x, y) {
  const quest = currentQuest(state);
  if (!quest) return 0;
  return Math.round(distanceBetween(x, y, quest.target.x, quest.target.y) / 10) * 10;
}
