// Neural Talks: bulk WhatsApp marketing, done the safe way (official API, opt-in, approved templates). A light, flat-illustration explainer with a Hinglish
// narrator. Scene windows come from the voiceover timing in src/vo.json (scripts/make_voiceover.py).
import vo from './vo.json';

export const VIDEO = {width: 1080, height: 1920, fps: 30};
export const fr = (s: number) => Math.round(s * VIDEO.fps);

// Warm paper, ink type, one violet brand accent, coral for warm props, red for problems, green for done.
export const C = {
  paper: '#F6F3EE',
  grid: 'rgba(22,22,29,0.045)',
  ink: '#16161D',
  ink2: '#3A3A46',
  muted: '#9A97A6',
  ghost: '#CFCBD8',
  card: '#FFFFFF',
  line: '#E6E1EA',
  violet: '#5B3FE4',
  violet2: '#8C75FF',
  lav: '#EEEAFE',
  coral: '#FF7A59',
  peach: '#FFE3D6',
  red: '#E5484D',
  green: '#1FAF6B',
  wa: '#25D366',
  box: '#E7B97A',
  skin: '#E8B48F',
  skin2: '#C98D66',
  hair: '#22202A',
};

export const FONT = {
  serif: '"Instrument Serif", Georgia, serif',
  sans: 'Inter, sans-serif',
  display: '"Inter Display", Inter, sans-serif',
};

export type SceneId = 'hook' | 'scene' | 'problem' | 'fix' | 'list' | 'template' | 'send' | 'track' | 'reply' | 'result' | 'cta';
export const SCENE_IDS: SceneId[] = ['hook', 'scene', 'problem', 'fix', 'list', 'template', 'send', 'track', 'reply', 'result', 'cta'];
export const LABEL: Record<SceneId, string> = {
  hook: 'BULK WHATSAPP',
  scene: 'THE SCENE',
  problem: 'PROBLEM',
  fix: 'THE RIGHT WAY',
  list: 'STEP 1 · OPT-IN LIST',
  template: 'STEP 2 · TEMPLATE',
  send: 'STEP 3 · ONE CLICK SEND',
  track: 'STEP 4 · LIVE TRACKING',
  reply: 'STEP 5 · AI REPLIES',
  result: 'RESULT',
  cta: 'YOUR TURN',
};
export type VoLine = {scene: SceneId; start: number; dur: number; text: string};
export const VO = vo.lines as VoLine[];
export const TOTAL = vo.total;
export const TOTAL_FRAMES = fr(TOTAL);

const PRE = 0.25;
const startOf = (id: SceneId) => (id === 'hook' ? 0 : VO.find((l) => l.scene === id)!.start - PRE);
export const SCENES = Object.fromEntries(
  SCENE_IDS.map((id, i) => {
    const s = startOf(id);
    const e = i + 1 < SCENE_IDS.length ? startOf(SCENE_IDS[i + 1]) : TOTAL;
    return [id, {start: s, end: e, from: fr(s), dur: fr(e) - fr(s)}];
  }),
) as Record<SceneId, {start: number; end: number; from: number; dur: number}>;

/** Global frame where scene `id` starts. */
export const S = (id: SceneId) => SCENES[id].from;
/** The scene playing at global frame g. */
export const sceneAt = (g: number): SceneId => [...SCENE_IDS].reverse().find((id) => g >= SCENES[id].from) ?? 'hook';

/** Caption words: "*word*" marks an accent word. */
export const words = (text: string) => text.split(' ').map((w) => ({w: w.replace(/\*/g, ''), acc: w.includes('*')}));
const weight = (w: string) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, '').length) + 1.5;
/** Global frame where word `w` of the n-th line of scene `id` is spoken. */
export const wordAt = (id: SceneId, n: number, w: number) => {
  const l = VO.filter((x) => x.scene === id)[n];
  const ws = words(l.text).map((x) => weight(x.w));
  const sum = ws.reduce((a, b) => a + b, 0);
  const before = ws.slice(0, w).reduce((a, b) => a + b, 0);
  return fr(l.start + (before / sum) * l.dur);
};
/** Global frame where the n-th line of scene `id` starts. */
export const lineAt = (id: SceneId, n = 0) => fr(VO.filter((l) => l.scene === id)[n].start);
export {weight};

export const AUDIO = {music: 'audio/music.mp3', musicVolume: 0.22, voice: 'audio/voiceover.mp3', voiceVolume: 1, sfxVolume: 0.45};
