// Neura Chat for clinics: a motion-graphics reel with a narrator. Scene windows come from the voiceover
// timing in src/vo.json (written by scripts/make_voiceover.py), so the picture always follows the voice.
import vo from './vo.json';

export const VIDEO = {width: 1080, height: 1920, fps: 30};
export const fr = (s: number) => Math.round(s * VIDEO.fps);

export const BRAND = {
  name: 'Neura Chat',
  logo: 'brand/logo.png',
  keyword: 'CLINIC',
  purple: '#7C3AED',
  violet: '#6D28D9',
  lilac: '#C4B5FD',
  wa: '#25D366',
};

// Clinical but warm: soft white, mint and teal, deep ink at night, brand purple for Neura Chat, coral for loss.
export const C = {
  paper: '#F4F7F6',
  paper2: '#E6EEEC',
  mint: '#D7EFE8',
  teal: '#1F7A72',
  teal2: '#2FA39A',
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

export type SceneId = 'hook' | 'calls' | 'night' | 'noshow' | 'switch' | 'booking' | 'reminder' | 'recall' | 'crm' | 'result' | 'payoff' | 'end';
export const SCENE_IDS: SceneId[] = ['hook', 'calls', 'night', 'noshow', 'switch', 'booking', 'reminder', 'recall', 'crm', 'result', 'payoff', 'end'];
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

// Fictional clinic and people for the story.
export const CLINIC = {name: 'Smile Care Dental', doctor: 'Dr. Kavya Mehta'};
export const PATIENT = {name: 'Rohan Verma', first: 'Rohan'};

export const AUDIO = {music: 'audio/music.mp3', musicVolume: 0.32, voice: 'audio/voiceover.mp3', voiceVolume: 1, sfxVolume: 0.55};
