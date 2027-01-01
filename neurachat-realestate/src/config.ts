// Neura Chat for real estate: a motion-graphics reel with a narrator. Scene windows come from the voiceover
// timing in src/vo.json (written by scripts/make_voiceover.py), so the picture always follows the voice.
import vo from './vo.json';

export const VIDEO = {width: 1080, height: 1920, fps: 30};
export const fr = (s: number) => Math.round(s * VIDEO.fps);

export const BRAND = {
  name: 'Neura Chat',
  logo: 'brand/logo.png',
  keyword: 'PROPERTY',
  purple: '#7C3AED',
  violet: '#6D28D9',
  lilac: '#C4B5FD',
  wa: '#25D366',
};

// Warm sand and stone with deep navy, brand purple for Neura Chat, coral for loss. (mint/teal keep their names as the scene accents.)
export const C = {
  paper: '#F6F2EC',
  paper2: '#ECE4D8',
  mint: '#EFE6D8',
  teal: '#22406B',
  teal2: '#3D6AA8',
  ink: '#121826',
  night: '#141A2B',
  text: '#162026',
  muted: '#7D8A90',
  lost: '#E0614A',
  amber: '#F2B45A',
  purple: '#7C3AED',
  lilac: '#C4B5FD',
  green: '#22A06B',
};

export const FONT = {
  serif: '"Instrument Serif", Georgia, serif',
  sans: 'Inter, sans-serif',
  display: '"Inter Display", Inter, sans-serif',
};

export type SceneId = 'hook' | 'flood' | 'late' | 'visits' | 'switch' | 'instant' | 'visit' | 'nurture' | 'crm' | 'result' | 'payoff' | 'end';
export const SCENE_IDS: SceneId[] = ['hook', 'flood', 'late', 'visits', 'switch', 'instant', 'visit', 'nurture', 'crm', 'result', 'payoff', 'end'];
export type VoLine = {scene: SceneId; start: number; dur: number; text: string};
export const VO = vo.lines as VoLine[];
export const TOTAL = vo.total;
export const TOTAL_FRAMES = fr(TOTAL);

const PRE = 0.3; // picture leads the voice slightly
const startOf = (id: SceneId) => (id === 'hook' ? 0 : VO.find((l) => l.scene === id)!.start - PRE);
export const SCENES = Object.fromEntries(
  SCENE_IDS.map((id, i) => {
    const s = startOf(id);
    const e = i + 1 < SCENE_IDS.length ? startOf(SCENE_IDS[i + 1]) : TOTAL;
    return [id, {start: s, end: e, from: fr(s), dur: fr(e) - fr(s)}];
  }),
) as Record<SceneId, {start: number; end: number; from: number; dur: number}>;
/** Frame (local to the scene) where its n-th voice line starts. */
export const lineAt = (id: SceneId, n = 0) => fr(VO.filter((l) => l.scene === id)[n].start) - SCENES[id].from;

// Fictional agency, project and people for the story.
export const AGENCY = {name: 'Skyline Realty', agent: 'Aarav Shah', project: 'Green Valley', place: 'Baner, Pune'};
export const LEAD = {name: 'Neha Kapoor', first: 'Neha'};

export const AUDIO = {music: 'audio/music.mp3', musicVolume: 0.32, voice: 'audio/voiceover.mp3', voiceVolume: 1, sfxVolume: 0.55};
