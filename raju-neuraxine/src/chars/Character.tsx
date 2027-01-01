// Flat-vector cartoon cast for the Raju / Neuraxine story, built from SVG shapes so every part can move:
// arms (shoulder + elbow), head tilt, blinking eyes, eyebrows, lip-synced mouth, breathing, props.
// Local coordinates: origin at the feet, y up is negative, ~1000 units tall.
import React from 'react';
import {rand} from '../lib/anim';

export type Kind = 'raju' | 'pappu' | 'gurmeet' | 'ghanshyam' | 'vicky' | 'bunty';
export type Expr = 'neutral' | 'smile' | 'happy' | 'shock' | 'worried' | 'sad' | 'confused' | 'sleep' | 'laugh';
export type Arm = [shoulder: number, elbow: number];
export type Prop = {hand: 'l' | 'r'; kind: 'phone' | 'samosa' | 'spatula' | 'phoneGlow'};

type Look = {
  skin: string;
  skinShade: string;
  shirt: string;
  shirtShade: string;
  sleeve: 'long' | 'short' | 'none';
  pants: string;
  shoes: string;
  belly: number;
  hem: number;
  hair: string;
  height: number;
  eye: number; // eye size factor
  iris: string;
};

const LOOKS: Record<Kind, Look> = {
  // Hero: mustard hoodie, olive joggers, white sneakers with red laces, springy cowlick, big amber eyes.
  raju: {skin: '#D9A072', skinShade: '#BD8256', shirt: '#F4B43A', shirtShade: '#D9951F', sleeve: 'long', pants: '#6F7548', shoes: '#FBFBF8', belly: 122, hem: -420, hair: '#1B1414', height: 0.9, eye: 1.4, iris: '#B8752A'},
  // Nashta stall owner: tall and lanky, white vest, checked gamchha, orange bandana, handlebar moustache.
  pappu: {skin: '#C4855A', skinShade: '#A86C43', shirt: '#F5F2EA', shirtShade: '#DCD7CB', sleeve: 'none', pants: '#3A6EA5', shoes: '#4A3020', belly: 92, hem: -430, hair: '#151111', height: 1.12, eye: 0.95, iris: '#2A1C14'},
  // Driver: big and burly, navy turban, silver beard, white kurta under a grey jacket.
  gurmeet: {skin: '#D8A57B', skinShade: '#BE8A60', shirt: '#F3F1EB', shirtShade: '#DDD9CF', sleeve: 'long', pants: '#3B3F4A', shoes: '#231F1C', belly: 165, hem: -380, hair: '#D9D9D9', height: 1.06, eye: 1, iris: '#2A1C14'},
  // Agent 1 (asleep): bald, round, fluffy white moustache, cream half-shirt.
  ghanshyam: {skin: '#C98F63', skinShade: '#AE764C', shirt: '#EFE0B8', shirtShade: '#D8C798', sleeve: 'short', pants: '#5B4E3E', shoes: '#2E2420', belly: 168, hem: -420, hair: '#EDEDED', height: 0.98, eye: 1, iris: '#2A1C14'},
  // Agent 2 (busy): skinny, spiky gelled quiff, shiny blue shirt.
  vicky: {skin: '#C68A5D', skinShade: '#AA7046', shirt: '#2E7DE1', shirtShade: '#1F63BD', sleeve: 'long', pants: '#25272F', shoes: '#151515', belly: 100, hem: -440, hair: '#0F0D0D', height: 1.02, eye: 1.05, iris: '#2A1C14'},
  // Agent 3 (switched off): chubby, gold sherwani, pink safa.
  bunty: {skin: '#D6A06F', skinShade: '#BA8452', shirt: '#E8C15C', shirtShade: '#CDA23E', sleeve: 'long', pants: '#F3EBD8', shoes: '#8A3B1E', belly: 152, hem: -330, hair: '#151111', height: 0.98, eye: 1, iris: '#2A1C14'},
};

const SH_Y = -742;
const SH_X = 124;
const UPPER = 172;
const FORE = 156;

const PropShape: React.FC<{kind: Prop['kind']; s: number; frame: number}> = ({kind, s, frame}) => {
  if (kind === 'phone' || kind === 'phoneGlow')
    return (
      <g transform={`translate(${-6 * s}, -60) rotate(${-8 * s})`}>
        {kind === 'phoneGlow' && <ellipse cx={0} cy={0} rx={120} ry={130} fill="#3DFFB0" opacity={0.18 + Math.sin(frame / 4) * 0.05} />}
        <rect x={-30} y={-58} width={60} height={112} rx={12} fill="#1F2230" />
        <rect x={-25} y={-50} width={50} height={94} rx={8} fill={kind === 'phoneGlow' ? '#DFFFF0' : '#CFE3F5'} />
        <rect x={-25} y={-50} width={50} height={16} rx={6} fill={kind === 'phoneGlow' ? '#1FAF6B' : '#5C7BA6'} />
        <rect x={-19} y={-26} width={34} height={9} rx={4} fill="#fff" />
        <rect x={-14} y={-10} width={34} height={9} rx={4} fill={kind === 'phoneGlow' ? '#C9F7DD' : '#fff'} />
        <circle cx={14} cy={36} r={6} fill="#FFD23F" />
      </g>
    );
  if (kind === 'samosa')
    return (
      <g transform="translate(0,-44)">
        <path d="M -42 22 L 0 -40 L 42 22 Q 0 34 -42 22 Z" fill="#E3A33C" />
        <path d="M -30 16 L 0 -28 L 14 -8" stroke="#C47E22" strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={-10} cy={8} r={4} fill="#F6D27E" />
        <circle cx={14} cy={12} r={3} fill="#F6D27E" />
      </g>
    );
  return (
    <g transform={`translate(0,-20) rotate(${-30 * s})`}>
      <rect x={-6} y={-150} width={12} height={150} rx={5} fill="#6B4A2B" />
      <ellipse cx={0} cy={-170} rx={38} ry={28} fill="#A7A9AE" />
      <ellipse cx={-8} cy={-176} rx={14} ry={8} fill="#E4E5E8" opacity={0.7} />
    </g>
  );
};

const ArmShape: React.FC<{side: 'l' | 'r'; arm: Arm; L: Look; kind: Kind; prop?: Prop; frame: number}> = ({side, arm, L, kind, prop, frame}) => {
  const s = side === 'l' ? 1 : -1;
  const [a, b] = arm;
  const long = L.sleeve === 'long';
  const sleeveLen = L.sleeve === 'none' ? 0 : long ? UPPER + 14 : 96;
  const jacket = kind === 'gurmeet';
  return (
    <g transform={`translate(${-s * SH_X}, ${SH_Y}) rotate(${s * a})`}>
      <rect x={-27} y={-10} width={54} height={UPPER + 12} rx={27} fill={L.skin} />
      {sleeveLen > 0 && (
        <>
          <path d={`M -34 -18 Q -38 ${sleeveLen * 0.5} -31 ${sleeveLen} L 31 ${sleeveLen} Q 38 ${sleeveLen * 0.5} 34 -18 Q 0 -40 -34 -18 Z`} fill={L.shirt} />
          <path d={`M ${12 * s} -14 Q ${20 * s} ${sleeveLen * 0.5} ${16 * s} ${sleeveLen} L ${31 * s} ${sleeveLen} Q ${38 * s} ${sleeveLen * 0.5} ${34 * s} -18 Z`} fill={L.shirtShade} opacity={0.55} />
        </>
      )}
      {jacket && <path d="M -36 -20 Q -40 30 -34 60 L 34 60 Q 40 30 36 -20 Q 0 -42 -36 -20 Z" fill="#4A4F5A" opacity={0} />}
      <g transform={`translate(0, ${UPPER}) rotate(${s * b})`}>
        <rect x={-24} y={-14} width={48} height={FORE + 10} rx={24} fill={long ? L.shirt : L.skin} />
        {long && <rect x={-24} y={FORE - 30} width={48} height={20} rx={8} fill={L.shirtShade} />}
        {long && <rect x={-20} y={FORE - 12} width={40} height={20} rx={8} fill={L.skin} />}
        {kind === 'pappu' && <rect x={-21} y={FORE - 48} width={42} height={9} rx={4} fill="#D94A3A" />}
        {kind === 'bunty' && <rect x={-21} y={FORE - 42} width={42} height={10} rx={5} fill="#C0392B" />}
        <g transform={`translate(0, ${FORE + 12})`}>
          <ellipse cx={0} cy={0} rx={29} ry={31} fill={L.skin} />
          <ellipse cx={14 * s} cy={-8} rx={11} ry={17} fill={L.skin} transform={`rotate(${-25 * s} ${14 * s} -8)`} />
          <path d="M -18 14 Q 0 24 18 14" stroke={L.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
          {prop && prop.hand === side && <PropShape kind={prop.kind} s={s} frame={frame} />}
        </g>
      </g>
    </g>
  );
};

const Head: React.FC<{kind: Kind; L: Look; expr: Expr; mouth: number; blink: number; look: number; frame: number; spring: number}> = ({kind, L, expr, mouth, blink, look, frame, spring}) => {
  const browLift = expr === 'shock' ? -16 : expr === 'worried' || expr === 'sad' ? -6 : expr === 'happy' || expr === 'laugh' ? -8 : 0;
  const browTilt = expr === 'worried' || expr === 'sad' ? 14 : 0;
  const eyeOpen = expr === 'shock' ? 1.25 : expr === 'happy' ? 0.75 : expr === 'sad' ? 0.8 : 1;
  const eyeY = -892;
  const mouthY = -834;
  const open = expr === 'shock' ? Math.max(0.65, mouth) : expr === 'laugh' ? Math.max(0.55, mouth) : mouth;
  const smiling = expr === 'smile' || expr === 'happy' || expr === 'laugh';
  const closedEyes = expr === 'happy' || expr === 'sleep' || expr === 'laugh';
  const E = L.eye;
  const bald = kind === 'ghanshyam';
  const turban = kind === 'gurmeet' || kind === 'bunty';
  return (
    <g>
      <rect x={-32} y={-810} width={64} height={70} rx={14} fill={L.skinShade} />
      {!turban && (
        <>
          <ellipse cx={-80} cy={-880} rx={17} ry={24} fill={L.skin} />
          <ellipse cx={80} cy={-880} rx={17} ry={24} fill={L.skin} />
          <ellipse cx={-80} cy={-880} rx={7} ry={12} fill={L.skinShade} opacity={0.6} />
          <ellipse cx={80} cy={-880} rx={7} ry={12} fill={L.skinShade} opacity={0.6} />
        </>
      )}
      {turban && (
        <>
          <ellipse cx={-80} cy={-872} rx={15} ry={20} fill={L.skin} />
          <ellipse cx={80} cy={-872} rx={15} ry={20} fill={L.skin} />
        </>
      )}
      {/* face: Raju's is rounder and a touch wider (cute proportions) */}
      <ellipse cx={0} cy={-880} rx={kind === 'raju' ? 88 : kind === 'pappu' ? 74 : 82} ry={kind === 'pappu' ? 104 : 96} fill={L.skin} />
      {bald && <ellipse cx={-22} cy={-948} rx={30} ry={14} fill="#fff" opacity={0.25} />}

      {/* hair */}
      {kind === 'raju' && (
        <g fill={L.hair}>
          <path d="M -90 -872 Q -104 -1004 -6 -1008 Q 80 -1012 96 -944 Q 102 -906 90 -868 L 80 -906 Q 64 -950 20 -946 Q -10 -968 -40 -944 Q -60 -960 -74 -924 Q -82 -900 -82 -868 Z" />
          {/* springy cowlick: his signature */}
          <g transform={`rotate(${spring} 10 -1000)`}>
            <path d="M -4 -1002 Q -30 -1060 14 -1082 Q 44 -1094 40 -1064 Q 24 -1076 14 -1060 Q 6 -1040 18 -1004 Z" />
          </g>
        </g>
      )}
      {kind === 'pappu' && (
        <g>
          <path d="M -76 -900 Q -80 -996 0 -1000 Q 80 -996 76 -900 Q 60 -960 0 -962 Q -60 -960 -76 -900 Z" fill="#E8732C" />
          <path d="M -76 -918 L 76 -918 L 74 -900 L -74 -900 Z" fill="#C85A1B" />
          <path d="M 70 -930 Q 110 -920 116 -880 Q 96 -900 74 -904 Z" fill="#E8732C" />
          {[-40, 0, 40].map((x) => (
            <circle key={x} cx={x} cy={-950} r={6} fill="#FFD7A8" opacity={0.8} />
          ))}
        </g>
      )}
      {kind === 'vicky' && (
        <g fill={L.hair}>
          <path d="M -86 -876 Q -96 -960 -50 -990 L -40 -1040 L -14 -1000 L 6 -1058 L 24 -1002 L 54 -1046 L 56 -992 Q 96 -960 88 -876 L 80 -910 Q 60 -950 0 -950 Q -60 -950 -78 -910 Z" />
        </g>
      )}
      {kind === 'ghanshyam' && (
        <g fill={L.hair}>
          <path d="M -88 -878 Q -96 -930 -72 -946 Q -76 -916 -76 -878 Z" />
          <path d="M 88 -878 Q 96 -930 72 -946 Q 76 -916 76 -878 Z" />
        </g>
      )}
      {kind === 'gurmeet' && (
        <g>
          <path d="M -92 -880 Q -100 -1010 0 -1020 Q 100 -1010 92 -880 Q 70 -930 0 -934 Q -70 -930 -92 -880 Z" fill="#1F3A7A" />
          <path d="M -90 -900 Q -30 -990 92 -930" stroke="#2D4E9C" strokeWidth={16} fill="none" />
          <path d="M -86 -930 Q 0 -1000 88 -960" stroke="#2D4E9C" strokeWidth={14} fill="none" />
          {/* aviators pushed up on the turban */}
          <g transform="translate(0,-968)">
            <path d="M -62 0 Q -62 28 -34 28 Q -8 28 -8 4 Z" fill="#3B4B5E" />
            <path d="M 62 0 Q 62 28 34 28 Q 8 28 8 4 Z" fill="#3B4B5E" />
            <path d="M -62 0 L 62 0" stroke="#C9B27A" strokeWidth={4} />
          </g>
        </g>
      )}
      {kind === 'bunty' && (
        <g>
          <path d="M -92 -880 Q -100 -1004 0 -1014 Q 100 -1004 92 -880 Q 70 -930 0 -934 Q -70 -930 -92 -880 Z" fill="#E0507A" />
          <path d="M -88 -910 Q 0 -960 90 -920" stroke="#F27A9C" strokeWidth={14} fill="none" />
          <circle cx={0} cy={-950} r={14} fill="#F5D36B" />
          <path d="M 86 -900 Q 130 -860 124 -760 Q 108 -840 80 -880 Z" fill="#E0507A" />
        </g>
      )}

      {/* eyebrows */}
      <g stroke={kind === 'ghanshyam' ? '#E0E0E0' : kind === 'gurmeet' ? '#CFCFCF' : '#1E1A1A'} strokeWidth={kind === 'raju' ? 9 : 7} strokeLinecap="round" fill="none">
        <path d={`M -52 ${-924 + browLift + (browTilt > 0 ? 6 : 0)} Q -34 ${-936 + browLift} -14 ${-924 + browLift - browTilt}`} />
        <path d={`M 52 ${-924 + browLift + (browTilt > 0 ? 6 : 0) - (expr === 'confused' ? 18 : 0)} Q 34 ${-936 + browLift - (expr === 'confused' ? 22 : 0)} 14 ${-924 + browLift - browTilt - (expr === 'confused' ? 8 : 0)}`} />
      </g>

      {/* eyes */}
      {[-34, 34].map((x) => (
        <g key={x} transform={`translate(${x}, ${eyeY}) scale(${E}, ${E * (closedEyes ? 1 : Math.max(0.08, blink * eyeOpen))})`}>
          {closedEyes ? (
            expr === 'sleep' ? (
              <path d="M -13 0 Q 0 8 13 0" stroke="#1E1A1A" strokeWidth={5} fill="none" strokeLinecap="round" />
            ) : (
              <path d="M -14 4 Q 0 -12 14 4" stroke="#1E1A1A" strokeWidth={6} fill="none" strokeLinecap="round" />
            )
          ) : (
            <>
              <ellipse cx={0} cy={0} rx={15} ry={16} fill="#fff" />
              <circle cx={look * 5} cy={1} r={kind === 'raju' ? 10 : 8.5} fill={L.iris} />
              <circle cx={look * 5} cy={1} r={kind === 'raju' ? 5.5 : 4} fill="#1A110B" />
              <circle cx={look * 5 + 3.5} cy={-3.5} r={kind === 'raju' ? 3.4 : 2.6} fill="#fff" />
              {kind === 'raju' && <circle cx={look * 5 - 3} cy={4} r={1.6} fill="#fff" />}
            </>
          )}
        </g>
      ))}
      {kind === 'pappu' && (
        <g stroke="#2B2B2B" strokeWidth={4} fill="none">
          <circle cx={-34} cy={eyeY + 4} r={18} />
          <circle cx={34} cy={eyeY + 4} r={18} />
          <path d="M -16 -888 Q 0 -894 16 -888" />
        </g>
      )}

      {/* nose */}
      <path d={kind === 'raju' ? 'M -2 -872 Q -10 -856 0 -852 Q 8 -852 10 -858' : 'M -4 -880 Q -14 -858 -2 -852 Q 8 -850 14 -856'} stroke={L.skinShade} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* cheeks */}
      <ellipse cx={-54} cy={-854} rx={15} ry={9} fill="#EE7F6C" opacity={kind === 'raju' ? 0.45 : smiling ? 0.35 : 0.18} />
      <ellipse cx={54} cy={-854} rx={15} ry={9} fill="#EE7F6C" opacity={kind === 'raju' ? 0.45 : smiling ? 0.35 : 0.18} />
      {kind === 'raju' && smiling && <circle cx={-44} cy={-830} r={4} fill={L.skinShade} opacity={0.7} />}

      {/* beard (drawn before the mouth so the mouth reads on top) */}
      {kind === 'gurmeet' && <path d="M -82 -880 Q -90 -780 -40 -752 Q 0 -736 40 -752 Q 90 -780 82 -880 Q 70 -830 40 -818 Q 0 -808 -40 -818 Q -70 -830 -82 -880 Z" fill={L.hair} />}

      {/* mouth */}
      {open > 0.06 ? (
        <g transform={`translate(0, ${mouthY + 4})`}>
          <ellipse cx={0} cy={0} rx={18 + open * 8} ry={4 + open * 17} fill="#5E1A1A" />
          <ellipse cx={0} cy={4 + open * 9} rx={10 + open * 4} ry={2 + open * 6} fill="#D9606A" />
          <rect x={-12 - open * 4} y={-4 - open * 15} width={24 + open * 8} height={5} rx={2} fill="#fff" opacity={open > 0.3 ? 0.9 : 0} />
          {kind === 'raju' && open > 0.3 && <rect x={-1.5} y={-6 - open * 15} width={3} height={7} fill="#5E1A1A" />}
        </g>
      ) : smiling ? (
        <path d={`M -26 ${mouthY - 4} Q 0 ${mouthY + 20} 26 ${mouthY - 4}`} stroke="#6B2A22" strokeWidth={6} fill={expr === 'happy' ? '#7A1F1F' : 'none'} strokeLinecap="round" />
      ) : expr === 'worried' || expr === 'sad' ? (
        <path d={`M -20 ${mouthY + 6} Q 0 ${mouthY - 6} 20 ${mouthY + 6}`} stroke="#6B2A22" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : expr === 'confused' ? (
        <path d={`M -18 ${mouthY + 2} Q 0 ${mouthY - 4} 18 ${mouthY + 6}`} stroke="#6B2A22" strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : expr === 'sleep' ? (
        <ellipse cx={0} cy={mouthY + 2} rx={9} ry={7 + Math.sin(frame / 12) * 3} fill="#5E1A1A" />
      ) : (
        <path d={`M -18 ${mouthY} Q 0 ${mouthY + 8} 18 ${mouthY}`} stroke="#6B2A22" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}

      {/* moustaches */}
      {kind === 'pappu' && (
        <path d="M -8 -846 Q -40 -866 -70 -846 Q -92 -834 -96 -862 Q -104 -836 -80 -826 Q -40 -818 0 -836 Q 40 -818 80 -826 Q 104 -836 96 -862 Q 92 -834 70 -846 Q 40 -866 8 -846 Z" fill={L.hair} />
      )}
      {kind === 'ghanshyam' && <path d="M -50 -840 Q -30 -872 0 -852 Q 30 -872 50 -840 Q 40 -822 20 -832 Q 0 -828 -20 -832 Q -40 -822 -50 -840 Z" fill="#F2F2F2" />}
      {kind === 'gurmeet' && <path d="M -46 -846 Q -24 -862 0 -850 Q 24 -862 46 -846 Q 30 -838 0 -842 Q -30 -838 -46 -846 Z" fill="#E6E6E6" />}
      {kind === 'bunty' && <path d="M -30 -846 Q -14 -856 0 -848 Q 14 -856 30 -846 Q 14 -842 0 -844 Q -14 -842 -30 -846 Z" fill={L.hair} />}
    </g>
  );
};

const Torso: React.FC<{kind: Kind; L: Look}> = ({kind, L}) => {
  const w = L.belly;
  const top = -786;
  const body = `M -118 ${top + 8} Q -150 ${top + 16} -146 ${top + 80} L ${-w} -560 Q ${-w - 8} ${L.hem + 40} ${-w + 6} ${L.hem} L ${w - 6} ${L.hem} Q ${w + 8} ${L.hem + 40} ${w} -560 L 146 ${top + 80} Q 150 ${top + 16} 118 ${top + 8} Q 60 ${top - 6} 0 ${top - 6} Q -60 ${top - 6} -118 ${top + 8} Z`;
  return (
    <g>
      <path d={body} fill={L.shirt} />
      <path d={`M ${w - 34} -600 Q ${w - 10} ${L.hem + 60} ${w - 30} ${L.hem} L ${w - 6} ${L.hem} Q ${w + 8} ${L.hem + 40} ${w} -560 L 146 ${top + 80} Q 120 -680 ${w - 34} -600 Z`} fill={L.shirtShade} opacity={0.55} />
      {kind === 'raju' && (
        <g>
          {/* hood bunched behind the neck */}
          <path d={`M -96 ${top + 4} Q -100 ${top - 46} -40 ${top - 40} L 40 ${top - 40} Q 100 ${top - 46} 96 ${top + 4} Q 50 ${top + 30} 0 ${top + 30} Q -50 ${top + 30} -96 ${top + 4} Z`} fill={L.shirtShade} />
          {/* white earphones around the neck */}
          <path d={`M -60 ${top + 6} Q -40 ${top + 80} -20 ${top + 120}`} stroke="#fff" strokeWidth={5} fill="none" />
          <path d={`M 60 ${top + 6} Q 40 ${top + 80} 24 ${top + 116}`} stroke="#fff" strokeWidth={5} fill="none" />
          <circle cx={-20} cy={top + 124} r={7} fill="#fff" />
          <circle cx={24} cy={top + 120} r={7} fill="#fff" />
          {/* hood cords with metal tips */}
          <path d={`M -26 ${top + 20} L -30 ${top + 150}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          <path d={`M 26 ${top + 20} L 30 ${top + 140}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          <rect x={-34} y={top + 146} width={8} height={14} rx={2} fill="#B9BCC2" />
          <rect x={26} y={top + 136} width={8} height={14} rx={2} fill="#B9BCC2" />
          {/* teal steam-engine patch */}
          <g transform={`translate(64 ${top + 110})`}>
            <circle r={24} fill="#138C86" />
            <rect x={-12} y={-8} width={22} height={12} rx={2} fill="#FBE9B7" />
            <rect x={6} y={-16} width={6} height={9} fill="#FBE9B7" />
            <circle cx={-7} cy={8} r={4} fill="#FBE9B7" />
            <circle cx={6} cy={8} r={4} fill="#FBE9B7" />
          </g>
          {/* kangaroo pocket + ribbed hem */}
          <path d={`M -70 ${L.hem - 110} L 70 ${L.hem - 110} L 86 ${L.hem - 24} L -86 ${L.hem - 24} Z`} fill={L.shirtShade} opacity={0.5} />
          <rect x={-w + 4} y={L.hem - 20} width={(w - 4) * 2} height={22} rx={8} fill={L.shirtShade} />
          {/* bag strap across the chest */}
          <path d={`M -120 ${top + 20} L 90 ${L.hem - 40}`} stroke="#0F6F6A" strokeWidth={22} strokeLinecap="round" />
          <path d={`M -120 ${top + 20} L 90 ${L.hem - 40}`} stroke="#16958E" strokeWidth={12} strokeLinecap="round" />
        </g>
      )}
      {kind === 'pappu' && (
        <g>
          {/* vest neckline + checked gamchha on the shoulder */}
          <path d={`M -60 ${top - 2} Q 0 ${top + 90} 60 ${top - 2}`} fill={L.skin} />
          <path d={`M 70 ${top - 10} Q 130 ${top + 10} 120 ${top + 160} L 92 ${top + 160} Q 96 ${top + 40} 50 ${top + 6} Z`} fill="#D9453A" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M ${80 + i * 10} ${top} L ${96 + i * 6} ${top + 160}`} stroke="#fff" strokeWidth={4} opacity={0.7} />
          ))}
          {[0, 1, 2].map((i) => (
            <path key={`h${i}`} d={`M 60 ${top + 30 + i * 45} L 124 ${top + 38 + i * 45}`} stroke="#fff" strokeWidth={4} opacity={0.7} />
          ))}
          <rect x={-w + 4} y={L.hem - 24} width={(w - 4) * 2} height={24} rx={6} fill="#2C5A8C" />
        </g>
      )}
      {kind === 'gurmeet' && (
        <g>
          {/* grey sleeveless jacket over the kurta */}
          <path d={`M -112 ${top + 14} Q -150 -700 ${-w + 6} -560 L ${-w + 12} ${L.hem + 30} L -18 ${L.hem + 30} L -18 -680 L -46 ${top + 4} Z`} fill="#4A4F5A" />
          <path d={`M 112 ${top + 14} Q 150 -700 ${w - 6} -560 L ${w - 12} ${L.hem + 30} L 18 ${L.hem + 30} L 18 -680 L 46 ${top + 4} Z`} fill="#4A4F5A" />
          {[-660, -600, -540].map((y) => (
            <circle key={y} cx={-28} cy={y} r={6} fill="#C9B27A" />
          ))}
        </g>
      )}
      {kind === 'ghanshyam' && (
        <g>
          <path d={`M -12 ${top - 2} L 12 ${top - 2} L 8 ${L.hem} L -8 ${L.hem} Z`} fill={L.shirtShade} />
          {[-720, -650, -580, -510].map((y) => (
            <circle key={y} cx={0} cy={y} r={5} fill="#8A7A56" />
          ))}
          <rect x={40} y={-720} width={54} height={50} rx={6} fill={L.shirtShade} />
        </g>
      )}
      {kind === 'vicky' && (
        <g>
          <path d={`M -12 ${top - 2} L 12 ${top - 2} L 8 ${L.hem} L -8 ${L.hem} Z`} fill={L.shirtShade} />
          <path d={`M -80 -740 Q -40 -700 -70 -600`} stroke="#fff" strokeWidth={8} opacity={0.3} fill="none" strokeLinecap="round" />
          <path d={`M 60 -720 Q 90 -680 70 -620`} stroke="#fff" strokeWidth={6} opacity={0.25} fill="none" strokeLinecap="round" />
          <g fill={L.shirtShade}>
            <path d={`M -58 ${top - 8} L -4 ${top + 4} L -40 ${top + 46} Z`} />
            <path d={`M 58 ${top - 8} L 4 ${top + 4} L 40 ${top + 46} Z`} />
          </g>
        </g>
      )}
      {kind === 'bunty' && (
        <g>
          <path d={`M -10 ${top} L 10 ${top} L 10 ${L.hem} L -10 ${L.hem} Z`} fill={L.shirtShade} />
          {[-740, -690, -640, -590, -540, -490, -440, -390].map((y) => (
            <circle key={y} cx={0} cy={y} r={6} fill="#B0322A" />
          ))}
          {Array.from({length: 12}).map((_, i) => (
            <circle key={i} cx={-w + 30 + rand(i * 3.3) * (2 * w - 60)} cy={-720 + rand(i * 5.1) * 360} r={5} fill="#FFF3C2" opacity={0.8} />
          ))}
          <path d={`M -60 ${top - 4} Q 0 ${top + 24} 60 ${top - 4}`} stroke="#B0322A" strokeWidth={10} fill="none" />
          {/* garland of notes for the baraat */}
          <path d={`M -100 ${top + 10} Q 0 ${top + 240} 100 ${top + 10}`} stroke="#F26A8D" strokeWidth={16} fill="none" strokeDasharray="18 10" />
        </g>
      )}
    </g>
  );
};

const Legs: React.FC<{L: Look; kind: Kind; swing: number}> = ({L, kind, swing}) => {
  const top = L.hem + 10;
  const loose = kind === 'pappu' || kind === 'bunty';
  const wl = loose ? 84 : 70;
  const amp = 14;
  return (
    <g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`rotate(${-side * swing * amp} ${(side * wl) / 2} ${top - 40})`}>
          <path d={side < 0 ? `M ${-wl - 8} ${top - 40} L 8 ${top - 40} L 2 -40 L ${-wl + 4} -40 Z` : `M -8 ${top - 40} L ${wl + 8} ${top - 40} L ${wl - 4} -40 L -2 -40 Z`} fill={L.pants} />
          {kind === 'raju' && <rect x={side < 0 ? -wl + 2 : 0} y={-70} width={wl - 2} height={16} rx={6} fill="#5B6038" />}
          <ellipse cx={side * (wl / 2 + 6)} cy={-18} rx={52} ry={22} fill={L.shoes} />
          {kind === 'raju' && (
            <g>
              <ellipse cx={side * (wl / 2 + 6)} cy={-6} rx={52} ry={8} fill="#E4E4E0" />
              <path d={`M ${side * (wl / 2 + 6) - 20} -30 L ${side * (wl / 2 + 6) + 14} -30 M ${side * (wl / 2 + 6) - 16} -22 L ${side * (wl / 2 + 6) + 18} -22`} stroke="#E2342D" strokeWidth={5} strokeLinecap="round" />
            </g>
          )}
        </g>
      ))}
    </g>
  );
};

export type CharProps = {
  kind: Kind;
  x: number;
  y: number;
  scale?: number;
  frame: number;
  mouth?: number;
  expr?: Expr;
  armL?: Arm;
  armR?: Arm;
  prop?: Prop;
  prop2?: Prop;
  tilt?: number;
  look?: number;
  lean?: number;
  sweat?: number;
  opacity?: number;
  bob?: number;
  walk?: number; // walk-cycle phase in frames (0 = standing)
  run?: boolean;
  noLegs?: boolean;
  flip?: boolean;
};

export const Character: React.FC<CharProps> = ({kind, x, y, scale = 1, frame, mouth = 0, expr = 'neutral', armL = [8, 6], armR = [8, 6], prop, prop2, tilt = 0, look = 0, lean = 0, sweat = 0, opacity = 1, bob = 0, walk = 0, run = false, noLegs = false, flip = false}) => {
  const rate = run ? 2.4 : 4.5;
  const swing = walk ? Math.sin(walk / rate) : 0;
  const L = LOOKS[kind];
  const seed = ['raju', 'pappu', 'gurmeet', 'ghanshyam', 'vicky', 'bunty'].indexOf(kind) + 1;
  const period = 84 + Math.floor(rand(seed) * 40);
  const ph = (frame + seed * 17) % period;
  const blink = ph < 2 ? 1 - ph * 0.45 : ph < 4 ? 0.1 + (ph - 2) * 0.45 : 1;
  const breathe = Math.sin((frame + seed * 9) / 22) * (expr === 'sleep' ? 0.03 : 0.008);
  const talkBob = mouth * 4 + bob + (walk ? Math.abs(swing) * (run ? 22 : 10) : 0);
  const headTilt = tilt + Math.sin((frame + seed * 5) / 31) * 1.2 + mouth * 2 * Math.sin(frame / 4);
  // cowlick spring: lags the body's bounce, droops when sad, stands up in shock
  const spring = Math.sin(frame / 3.2) * (Math.abs(talkBob) * 0.9 + (walk ? 8 : 1.5)) + (expr === 'sad' || expr === 'worried' ? 38 : expr === 'shock' ? -18 : 0);
  const s = scale * L.height;
  const armSwing = walk ? swing * (run ? 50 : 14) : 0;
  const aL: Arm = walk && !prop ? [armL[0] + armSwing, armL[1] + (run ? -70 : 0)] : armL;
  const aR: Arm = walk && !(prop?.hand === 'r' || prop2?.hand === 'r') ? [armR[0] - armSwing, armR[1] + (run ? -70 : 0)] : armR;
  return (
    <g transform={`translate(${x}, ${y}) scale(${flip ? -s : s}, ${s}) rotate(${lean})`} opacity={opacity}>
      {!noLegs && <ellipse cx={0} cy={-6} rx={150} ry={22} fill="#000" opacity={0.13} />}
      {!noLegs && <Legs L={L} kind={kind} swing={swing} />}
      <g transform={`translate(0, ${-talkBob}) scale(${1 + breathe}, ${1 - breathe})`}>
        <Torso kind={kind} L={L} />
        <ArmShape side="r" arm={aR} L={L} kind={kind} prop={prop2?.hand === 'r' ? prop2 : prop} frame={frame} />
        <ArmShape side="l" arm={aL} L={L} kind={kind} prop={prop2?.hand === 'l' ? prop2 : prop} frame={frame} />
        <g transform={`rotate(${headTilt} 0 -790)`}>
          <Head kind={kind} L={L} expr={expr} mouth={mouth} blink={blink} look={look} frame={frame} spring={spring} />
          {sweat > 0 && (
            <g opacity={sweat}>
              <path d={`M 100 ${-930 + (frame % 40) * 1.5} q -14 22 0 30 q 14 -8 0 -30 Z`} fill="#6EC3F5" />
              <path d="M -104 -950 q -12 18 0 26 q 12 -8 0 -26 Z" fill="#6EC3F5" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
