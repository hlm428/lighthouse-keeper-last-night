// config.js — every constant the lighthouse game runs on: canvas size, palette,
// hotspot geometry, puzzle chain, Mara's dialogue and the inventory items.
// One job: hold the data. Nothing here draws or decides anything.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const DIALOGUE_H = 66;
export const INVENTORY_H = 104;
export const SCENE_TOP = DIALOGUE_H;
export const SCENE_BOTTOM = VIEW_H - INVENTORY_H;

// Hand-painted palette: warm lamp room against a cold foggy dusk sea.
export const PALETTE = {
  skyTop: '#1c2340',
  skyMid: '#3a3f66',
  skyHorizon: '#c97a4a',
  seaDeep: '#16283e',
  seaLight: '#2c4a66',
  fog: '#aebfd0',
  wall: '#4a3428',
  wallDark: '#33241c',
  floor: '#5d4128',
  floorLight: '#7a5a36',
  brass: '#c9973f',
  brassDark: '#8a6420',
  brassLight: '#f0c96a',
  glass: '#9fd8e8',
  lampGlow: '#ffd98a',
  beam: '#ffe9a8',
  ink: '#f4ead2',
  inkDim: '#c9b896',
  panel: 'rgba(20, 14, 10, 0.82)',
  panelEdge: '#c9973f',
};

// The three hotspots the player can click. Geometry is in scene coordinates.
export const HOTSPOTS = [
  {
    id: 'telescope',
    name: 'Brass Telescope',
    hint: 'Look through the telescope',
    x: 196, y: 300, r: 74,
    labelX: 196, labelY: 178,
  },
  {
    id: 'chest',
    name: 'Locked Sea Chest',
    hint: 'Open the sea chest',
    x: 330, y: 520, r: 70,
    labelX: 330, labelY: 428,
  },
  {
    id: 'lamp',
    name: 'The Great Lamp',
    hint: 'Tend the great lamp',
    x: 1000, y: 320, r: 92,
    labelX: 1000, labelY: 168,
  },
];

// The puzzle chain, in story order. Each step names what the lamp room needs next.
export const STEPS = [
  { id: 'look', objective: 'Look through the telescope' },
  { id: 'open', objective: 'Open the sea chest' },
  { id: 'oil', objective: 'Oil the lamp wick' },
  { id: 'lens', objective: 'Fit the spare lens' },
  { id: 'light', objective: 'Light the lamp' },
  { id: 'done', objective: 'The light is lit' },
];

// Inventory items. The keeper starts with the key and the oil can; the lens
// is found inside the chest.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Cold, heavy, worn smooth by forty years of nights.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil. Half full — enough for one last night.' },
  lens: { id: 'lens', name: 'Spare Lens', blurb: 'A Fresnel lens, wrapped in oilcloth. It catches the light even unlit.' },
};

// Mara's lines. She remembers what the player already did: the same click
// later in the night gets a different line.
export const LINES = {
  start: 'Last night of the light, and the fog is thick as wool. Something is out there.',
  lookFirst: 'There — a ship in the fog, headed straight for the rocks.',
  lookAgain: 'Still there. Still coming. The fog has not moved, and neither has she.',
  chestLocked: 'Locked. Forty years, and I still lock it. The brass key should fit.',
  chestWrongItem: 'That will not open a chest. The brass key, Mara. Use the brass key.',
  chestOpen: 'The spare lens — wrapped in oilcloth, just where I left it in \u201971.',
  chestAgain: 'Empty now, save for the smell of cedar and old rope.',
  lampDry: 'The wick is dry as bone. Oil first, or the flame will starve.',
  lampOiled: 'Oil on the wick. She drinks it up, thirsty after all these years.',
  lampLensFirst: 'A lamp with no lens is a candle in a storm. Fit the spare lens first.',
  lampFitted: 'The lens seats with a click. Forty years, and it still fits like it was made for her.',
  lampLit: 'Light her up, Mara. One last time.',
  ending: 'There she goes — the beam finds her, and she turns. Goodnight, old friend.',
  wrongKeyOnLamp: 'The key will not light anything. Oil the wick, then the lens, then the flame.',
  wrongOilOnChest: 'Oil on a lock? The key opens it, not the can.',
  wrongLensOnTelescope: 'The telescope needs an eye, not a lens. Look through it.',
  generic: 'Not that. Think, Mara — the ship is waiting.',
  telescopeBefore: 'The fog is too thick to see by eye. The telescope, Mara.',
};

export const OBJECTIVE_PREFIX = 'Tonight: ';
export const TITLE = 'The Lighthouse Keeper\u2019s Last Night';
export const SUBTITLE = 'A point & click story in one lamp room';
