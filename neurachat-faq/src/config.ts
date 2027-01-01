// Neura Chat — "Same sawaal, 200 baar". A wordless motion-graphics story: animation, on-screen lines, music and sound.
// Every beat time lives here (seconds); scenes read their window from SCENES.

export const VIDEO = {width: 1080, height: 1920, fps: 30};
export const fr = (s: number) => Math.round(s * VIDEO.fps);

export const BRAND = {
  name: 'Neura Chat',
  logo: 'brand/logo.png',
  keyword: 'AI',
  purple: '#7C3AED',
  violet: '#6D28D9',
  lilac: '#C4B5FD',
  wa: '#25D366',
};

// Palette: warm paper, deep ink, brand purple, a teal for the boutique, gold for the real buyer.
export const C = {
  paper: '#F3EEE6',
  paper2: '#E9E1D4',
  ink: '#15141F',
  ink2: '#1E1C2E',
  night: '#16152A',
  night2: '#24223F',
  text: '#1B1A24',
  muted: '#8A8496',
  lost: '#C8553D',
  amber: '#F2B45A',
  gold: '#E8B04B',
  teal: '#2E6B66',
  purple: '#7C3AED',
  lilac: '#C4B5FD',
  green: '#2FA56A',
};

export const FONT = {
  serif: '"Instrument Serif", Georgia, serif',
  sans: 'Inter, sans-serif',
  display: '"Inter Display", Inter, sans-serif',
};

// Scene windows [start, end) in seconds.
const T: [string, number][] = [
  ['hook', 0],
  ['shop', 3.6],
  ['flood', 8.0],
  ['clock', 13.0],
  ['miss', 17.4],
  ['switch', 21.6],
  ['sort', 24.2],
  ['crm', 31.6],
  ['calm', 37.2],
  ['payoff', 42.4],
  ['end', 45.8],
];
export const TOTAL = 50.8;
export const TOTAL_FRAMES = fr(TOTAL);
export type SceneId = 'hook' | 'shop' | 'flood' | 'clock' | 'miss' | 'switch' | 'sort' | 'crm' | 'calm' | 'payoff' | 'end';
export const SCENE_IDS = T.map(([id]) => id as SceneId);
export const SCENES = Object.fromEntries(
  T.map(([id, s], i) => {
    const e = i + 1 < T.length ? T[i + 1][1] : TOTAL;
    return [id, {start: s, end: e, from: fr(s), dur: fr(e) - fr(s)}];
  }),
) as Record<SceneId, {start: number; end: number; from: number; dur: number}>;

// Fictional people for the story.
export const OWNER = {name: 'Riya', biz: 'Riya Ethnic Studio'};
export const BUYER = {name: 'Sana Kapoor', msg: '5 kurtis chahiye, wedding ke liye. Aaj order karna hai.'};

// The questions every boutique gets all day.
export const FAQS = ['Price?', 'COD hai?', 'Size M milega?', 'Delivery kab tak?', 'Price kya hai?', 'Available hai?', 'Return policy?', 'Kitne ka hai?', 'Colour aur hai?', 'Shipping free?', 'Price pls', 'Same design L me?'];

export const AUDIO = {music: 'audio/music.mp3', musicVolume: 0.9, sfxVolume: 0.75};
