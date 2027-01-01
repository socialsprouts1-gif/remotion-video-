// Neura Chat — "The lead that went cold". A wordless story: animation, on-screen lines, music and sound.
// Every beat time lives here (seconds); scenes read their window from SCENES.

export const VIDEO = {width: 1080, height: 1920, fps: 30};
export const fr = (s: number) => Math.round(s * VIDEO.fps);

export const BRAND = {
  name: 'Neura Chat',
  logo: 'brand/logo.png',
  keyword: 'FOLLOWUP',
  purple: '#7C3AED',
  violet: '#6D28D9',
  lilac: '#C4B5FD',
  wa: '#25D366',
};

// Palette: warm paper by day, deep ink by night, one accent (brand purple) and a muted terracotta for "lost".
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
  purple: '#7C3AED',
  lilac: '#C4B5FD',
};

export const FONT = {
  serif: '"Instrument Serif", Georgia, serif',
  sans: 'Inter, sans-serif',
  display: '"Inter Display", Inter, sans-serif',
};

// Scene windows [start, end) in seconds.
const T: [string, number][] = [
  ['hook', 0],
  ['night', 3.8],
  ['busy', 8.2],
  ['wait', 12.9],
  ['late', 18.4],
  ['rewind', 22.4],
  ['instant', 25.0],
  ['followup', 32.6],
  ['morning', 37.6],
  ['payoff', 42.4],
  ['end', 45.6],
];
export const TOTAL = 50.5;
export const TOTAL_FRAMES = fr(TOTAL);
export type SceneId = 'hook' | 'night' | 'busy' | 'wait' | 'late' | 'rewind' | 'instant' | 'followup' | 'morning' | 'payoff' | 'end';
export const SCENE_IDS = T.map(([id]) => id as SceneId);
export const SCENES = Object.fromEntries(
  T.map(([id, s], i) => {
    const e = i + 1 < T.length ? T[i + 1][1] : TOTAL;
    return [id, {start: s, end: e, from: fr(s), dur: fr(e) - fr(s)}];
  }),
) as Record<SceneId, {start: number; end: number; from: number; dur: number}>;

// Fictional people for the story.
export const LEAD = {name: 'Meera Joshi', first: 'Meera'};
export const AGENT = {name: 'Aarav', biz: 'Aarav Realty'};
export const RIVAL = {name: 'Kabir', biz: 'Kabir Homes'};

export const AUDIO = {music: 'audio/music.mp3', musicVolume: 0.9, sfxVolume: 0.75};
