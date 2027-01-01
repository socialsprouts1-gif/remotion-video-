// Digital Buddiess (Nagpur) — advanced motion-graphics reel with a Hinglish narrator. Scene windows come from
// the voiceover timing in src/vo.json (written by scripts/make_voiceover.py), so the picture follows the voice.
import vo from './vo.json';

export const VIDEO = {width: 1080, height: 1920, fps: 30};
export const fr = (s: number) => Math.round(s * VIDEO.fps);

export const BRAND = {name: 'Digital Buddiess', handle: 'db_agency_and_institute', tagline: 'BRANDING IS BETTER', city: 'Nagpur', logo: 'brand/logo.png', violet: '#FF7A1A', purple: '#FF4D00', wa: '#25D366'};

// Ink-black studio, warm white type, one hot-orange brand accent; red for "galti", green for "sahi".
export const C = {
  bg: '#0A0A0E',
  bg2: '#121218',
  panel: '#18181F',
  line: '#2A2A33',
  silver: '#DADBE0',
  white: '#F7F6F3',
  muted: '#80818C',
  lime: '#F26A2E', // brand accent (kept under this key so the shared toolkit picks it up)
  lime2: '#FF9A5C',
  red: '#FF3355',
  amber: '#FFB547',
  good: '#2EE6A6',
  blue: '#4C7DFF',
  text: '#F7F6F3',
  purple: '#F26A2E',
};

export const FONT = {
  serif: '"Instrument Serif", Georgia, serif',
  sans: 'Inter, sans-serif',
  display: '"Inter Display", Inter, sans-serif',
  wide: '"Archivo", Inter, sans-serif',
};

export type SceneId = 'hook' | 'poster' | 'reach' | 'trust' | 'brand' | 'proof' | 'services' | 'problem' | 'cta';
export const SCENE_IDS: SceneId[] = ['hook', 'poster', 'reach', 'trust', 'brand', 'proof', 'services', 'problem', 'cta'];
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

export const AUDIO = {music: 'audio/music.mp3', musicVolume: 0.3, voice: 'audio/voiceover.mp3', voiceVolume: 1, sfxVolume: 0.55};
/** Frame (local to the scene) where word `w` of its n-th voice line is spoken (same weighting as the captions). */
export const wordAt = (id: SceneId, n: number, w: number) => {
  const l = VO.filter((x) => x.scene === id)[n];
  const words = l.text.split(' ');
  const wt = words.map((x) => Math.max(2, x.replace(/[^\p{L}\p{N}]/gu, '').length) + 1.5);
  const sum = wt.reduce((a, b) => a + b, 0);
  const before = wt.slice(0, w).reduce((a, b) => a + b, 0);
  return fr(l.start + (before / sum) * l.dur) - SCENES[id].from;
};
