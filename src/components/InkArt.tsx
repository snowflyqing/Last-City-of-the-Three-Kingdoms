import React from 'react';
import { PortraitId } from '../game/types';

export function MountainBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 25%, #3d3428 0%, #241f18 55%, #171410 100%)',
        }}
      />
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full opacity-55"
      >
        <defs>
          <linearGradient id="mistLow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9c9a6" stopOpacity="0" />
            <stop offset="100%" stopColor="#d9c9a6" stopOpacity="0.16" />
          </linearGradient>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5e6c4" stopOpacity="0.24" />
            <stop offset="35%" stopColor="#e8d5ad" stopOpacity="0.14" />
            <stop offset="70%" stopColor="#d8c39b" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#d8c39b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pale ink moon */}
        <circle cx="250" cy="190" r="145" fill="url(#moonGlow)" />
        <circle cx="250" cy="190" r="42" fill="#efe3c6" fillOpacity="0.22" />

        {/* Distant ink mountains */}
        <path
          d="M0 640 L140 500 L260 560 L430 410 L590 520 L760 440 L960 530 L1140 370 L1320 490 L1440 430 L1440 900 L0 900 Z"
          fill="#1b1712"
          fillOpacity="0.72"
        />
        <path
          d="M0 710 L190 610 L370 675 L540 565 L760 650 L940 590 L1180 620 L1350 545 L1440 600 L1440 900 L0 900 Z"
          fill="#13100d"
          fillOpacity="0.88"
        />

        {/* Far watchtower silhouette on left ridge */}
        <g transform="translate(115, 456)" fill="#0f0c09" fillOpacity="0.85">
          <rect x="0" y="32" width="44" height="58" />
          <path d="M-8 32 L52 32 L40 20 L4 20 Z" />
          <path d="M-3 18 L47 18 L22 4 Z" />
          <rect x="17" y="4" width="10" height="16" />
          {/* Tiny warm lantern dot */}
          <circle cx="22" cy="40" r="2.2" fill="#e06f3e" fillOpacity="0.85" />
        </g>

        {/* Right ridge lone pine */}
        <g transform="translate(1240, 392)" stroke="#0e0c09" strokeWidth="4" fill="#0e0c09" fillOpacity="0.85">
          <path d="M22 92 Q20 55 18 28 Q16 14 26 2" fill="none" />
          <ellipse cx="14" cy="24" rx="22" ry="6" />
          <ellipse cx="28" cy="14" rx="18" ry="5" />
          <ellipse cx="20" cy="4" rx="14" ry="4" />
        </g>

        {/* Soft mist bands */}
        <rect
          x="0"
          y="540"
          width="1440"
          height="360"
          fill="url(#mistLow)"
          className="animate-mist"
        />
      </svg>
    </div>
  );
}

export function TitleSealBadge() {
  return (
    <svg
      viewBox="0 0 88 88"
      className="h-16 w-16 shrink-0"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="80"
        height="80"
        rx="8"
        fill="#a82b20"
        stroke="#7f1e15"
        strokeWidth="2.5"
      />
      <rect
        x="10"
        y="10"
        width="68"
        height="68"
        rx="4"
        fill="none"
        stroke="#f7f0e0"
        strokeWidth="1.8"
        strokeOpacity="0.72"
      />
      <text
        x="44"
        y="38"
        textAnchor="middle"
        fill="#f7f0e0"
        fontSize="24"
        fontWeight="700"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        孤城
      </text>
      <text
        x="44"
        y="66"
        textAnchor="middle"
        fill="#f7f0e0"
        fontSize="24"
        fontWeight="700"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        印记
      </text>
    </svg>
  );
}

export function CityHorizonStrip({
  isCrisis,
  season = 'spring',
  stats,
  bannerColor = '#a82b20',
}: {
  isCrisis: boolean;
  season?: 'spring' | 'summer' | 'autumn' | 'winter';
  stats?: { grain: number; people: number; army: number; fame: number };
  bannerColor?: string;
}) {
  const people = stats?.people ?? 50;
  const grain = stats?.grain ?? 50;
  const army = stats?.army ?? 50;
  const flagCount = army >= 72 ? 4 : army >= 45 ? 2 : army >= 22 ? 1 : 0;
  const showLanterns = people >= 36;
  const showSmoke = grain >= 44 && !isCrisis;
  const showCrows = grain < 32 || isCrisis;

  const skyStart = isCrisis
    ? '#a82b20'
    : season === 'winter'
      ? '#9fb0bd'
      : season === 'autumn'
        ? '#cf9c5d'
        : season === 'summer'
          ? '#d8be85'
          : '#9db49d';
  const hillFill = isCrisis
    ? '#4a231c'
    : season === 'winter'
      ? '#6e767a'
      : season === 'autumn'
        ? '#8b6a48'
        : '#7d735c';
  const wallFill = isCrisis ? '#381914' : season === 'winter' ? '#363b3e' : '#332b22';

  return (
    <div className="relative h-14 w-full overflow-hidden">
      <svg
        viewBox="0 0 480 62"
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="skyDynamic" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyStart} stopOpacity={isCrisis ? '0.26' : '0.08'} />
            <stop offset="100%" stopColor={skyStart} stopOpacity={isCrisis ? '0.42' : '0.24'} />
          </linearGradient>
        </defs>
        <rect width="480" height="62" fill="url(#skyDynamic)" />

        {/* Far rolling ink hills */}
        <path
          d="M0 44 Q85 20 175 38 T340 28 T480 40 L480 62 L0 62 Z"
          fill={hillFill}
          fillOpacity="0.3"
        />

        {/* Subtle chimney smoke when grain is healthy */}
        {showSmoke && (
          <g fill="#f7f0e0">
            <circle cx="92" cy="40" r="3" className="animate-smoke" />
            <circle cx="386" cy="40" r="3" className="animate-smoke" style={{ animationDelay: '1.6s' }} />
          </g>
        )}

        {/* Circling crows when grain runs scarce or siege begins */}
        {showCrows && (
          <g stroke="#241e18" strokeWidth="1.5" fill="none" strokeLinecap="round">
            <path d="M120 18 Q124 14 128 18 Q132 14 136 18" className="animate-crow" />
            <path
              d="M270 14 Q274 10 278 14 Q282 10 286 14"
              className="animate-crow"
              style={{ animationDelay: '2.8s' }}
            />
          </g>
        )}

        {/* Side village silhouettes */}
        <g fill={wallFill} fillOpacity="0.48">
          <path d="M68 54 L68 46 L94 40 L118 46 L118 54 Z" />
          <path d="M362 54 L362 46 L388 40 L414 46 L414 54 Z" />
        </g>

        {/* Warm lantern windows when people's trust is intact */}
        {showLanterns && (
          <g fill="#f2b857" fillOpacity="0.85">
            <rect x="82" y="48" width="4" height="4" rx="0.5" />
            <rect x="98" y="48" width="4" height="4" rx="0.5" />
            <rect x="378" y="48" width="4" height="4" rx="0.5" />
            <rect x="394" y="48" width="4" height="4" rx="0.5" />
          </g>
        )}

        {/* Waving banners reflecting army strength */}
        {flagCount >= 1 && (
          <g transform="translate(152, 24)">
            <line x1="0" y1="0" x2="0" y2="20" stroke={wallFill} strokeWidth="1.6" />
            <path d="M0 1 L12 4.5 L0 8 Z" fill={bannerColor} className="animate-flag" />
          </g>
        )}
        {flagCount >= 2 && (
          <g transform="translate(326, 24)">
            <line x1="0" y1="0" x2="0" y2="20" stroke={wallFill} strokeWidth="1.6" />
            <path d="M0 1 L12 4.5 L0 8 Z" fill={bannerColor} className="animate-flag" style={{ animationDelay: '0.6s' }} />
          </g>
        )}
        {flagCount >= 3 && (
          <g transform="translate(184, 24)">
            <line x1="0" y1="0" x2="0" y2="20" stroke={wallFill} strokeWidth="1.6" />
            <path d="M0 1 L11 4 L0 7 Z" fill="#8f6b32" className="animate-flag" style={{ animationDelay: '1.1s' }} />
          </g>
        )}
        {flagCount >= 4 && (
          <g transform="translate(294, 24)">
            <line x1="0" y1="0" x2="0" y2="20" stroke={wallFill} strokeWidth="1.6" />
            <path d="M0 1 L11 4 L0 7 Z" fill="#8f6b32" className="animate-flag" style={{ animationDelay: '0.3s' }} />
          </g>
        )}

        {/* Main city wall and gatehouse */}
        <path
          d="M0 62 L0 51 L130 51 L130 44 L146 44 L146 51 L168 51 L168 44 L184 44 L184 51 L202 51 L202 31 L194 31 L208 21 L222 21 L222 15 L258 15 L258 21 L272 21 L286 31 L278 31 L278 51 L296 51 L296 44 L312 44 L312 51 L334 51 L334 44 L350 44 L350 51 L480 51 L480 62 Z"
          fill={wallFill}
          fillOpacity={isCrisis ? '0.82' : '0.62'}
        />
        {/* Gate arch */}
        <path
          d="M232 62 L232 46 A8 8 0 0 1 248 46 L248 62 Z"
          fill={isCrisis ? '#e0632c' : showLanterns ? '#f5dca4' : '#d2c6ae'}
          fillOpacity="0.82"
        />

        {/* Crisis watchfires */}
        {isCrisis && (
          <>
            <circle cx="156" cy="40" r="2.6" fill="#ff7a3d" />
            <circle cx="322" cy="40" r="2.6" fill="#ff7a3d" />
            <circle cx="62" cy="44" r="2.2" fill="#ff7a3d" />
            <circle cx="422" cy="44" r="2.2" fill="#ff7a3d" />
          </>
        )}
      </svg>
    </div>
  );
}

interface PortraitProps {
  portrait: PortraitId;
  accentColor?: string;
}

export function PortraitSeal({ portrait, accentColor = '#a82b20' }: PortraitProps) {
  return (
    <div
      className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-[#7f6a49]/45 bg-[#efe4cc] shadow-inner"
      aria-hidden="true"
    >
      <div className="absolute inset-1.5 rounded-full border border-dashed border-[#8f7b58]/35" />
      <svg viewBox="0 0 80 80" className="h-20 w-20">
        {/* Soft ink wash halo */}
        <circle cx="40" cy="40" r="30" fill={accentColor} fillOpacity="0.09" />
        {renderPortraitPath(portrait, accentColor)}
      </svg>
    </div>
  );
}

function renderPortraitPath(id: PortraitId, accent: string) {
  const ink = '#241f1a';
  const wash = '#5a4e3f';

  switch (id) {
    case 'cao_envoy':
      return (
        <g>
          {/* Northern tall cap & cloak */}
          <path d="M24 26 L56 26 L52 14 L28 14 Z" fill={ink} />
          <rect x="20" y="25" width="40" height="4" rx="2" fill={accent} />
          <circle cx="40" cy="38" r="10" fill={ink} />
          <path d="M18 68 Q22 50 40 50 Q58 50 62 68 Z" fill={ink} />
          <path d="M32 50 L40 60 L48 50" stroke="#f2e8d2" strokeWidth="2.5" fill="none" />
          {/* Scroll held */}
          <rect x="49" y="54" width="12" height="5" rx="2" fill="#e6d3ad" stroke={ink} strokeWidth="1.5" />
        </g>
      );
    case 'liu_bei':
      return (
        <g>
          {/* Benevolent high crown & long sleeves */}
          <path d="M31 12 L49 12 L46 25 L34 25 Z" fill="#2f5a44" />
          <rect x="28" y="24" width="24" height="3.5" rx="1.5" fill="#d9b468" />
          <circle cx="40" cy="37" r="10" fill={ink} />
          <path d="M18 68 Q20 49 40 49 Q60 49 62 68 Z" fill="#2f5a44" />
          {/* Gentle wide collar */}
          <path d="M30 49 L40 61 L50 49" stroke="#f2e8d2" strokeWidth="2.5" fill="none" />
          <path d="M29 44 Q40 48 51 44" stroke={ink} strokeWidth="2" fill="none" />
        </g>
      );
    case 'sun_envoy':
      return (
        <g>
          {/* Jiangdong ribboned cap */}
          <path d="M27 25 L53 25 L48 13 L32 13 Z" fill="#8a3a26" />
          <path d="M22 25 L32 32 M58 25 L48 32" stroke="#8a3a26" strokeWidth="3" strokeLinecap="round" />
          <circle cx="40" cy="37" r="9.5" fill={ink} />
          <path d="M19 68 Q22 49 40 49 Q58 49 61 68 Z" fill="#8a3a26" />
          <path d="M31 49 L40 59 L49 49" stroke="#f2e8d2" strokeWidth="2.2" fill="none" />
        </g>
      );
    case 'strategist':
      return (
        <g>
          {/* Scholarly taoist turban + feather fan */}
          <path d="M26 26 Q40 12 54 26 L51 30 L29 30 Z" fill={wash} />
          <circle cx="40" cy="38" r="9.5" fill={ink} />
          <path d="M18 68 Q21 50 40 50 Q59 50 62 68 Z" fill={wash} />
          {/* Feather fan */}
          <path d="M47 64 Q64 46 58 34 Q48 40 44 59 Z" fill="#f7f0e0" stroke={ink} strokeWidth="1.5" />
          <line x1="45" y1="65" x2="55" y2="41" stroke={ink} strokeWidth="1.5" />
        </g>
      );
    case 'general':
      return (
        <g>
          {/* Helmet + plume + spear tip */}
          <path d="M40 10 L46 18 L34 18 Z" fill={accent} />
          <path d="M24 34 Q24 18 40 18 Q56 18 56 34 Z" fill={ink} />
          <circle cx="40" cy="38" r="9" fill={ink} />
          <path d="M16 68 Q18 48 40 48 Q62 48 64 68 Z" fill={ink} />
          <line x1="60" y1="14" x2="60" y2="68" stroke={wash} strokeWidth="2.6" />
          <path d="M60 8 L64 20 L56 20 Z" fill={accent} />
        </g>
      );
    case 'scholar':
      return (
        <g>
          <rect x="29" y="14" width="22" height="12" rx="3" fill={ink} />
          <circle cx="40" cy="37" r="9.5" fill={ink} />
          <path d="M20 68 Q23 50 40 50 Q57 50 60 68 Z" fill="#5e5243" />
          {/* Bamboo slip */}
          <rect x="22" y="52" width="36" height="6" rx="2" fill="#d9c39c" stroke={ink} strokeWidth="1.5" />
        </g>
      );
    case 'spy':
      return (
        <g>
          {/* Bamboo sedge hat pulled low */}
          <path d="M12 34 L40 16 L68 34 Z" fill={ink} />
          <ellipse cx="40" cy="35" rx="14" ry="4" fill={wash} />
          <circle cx="40" cy="40" r="8" fill={ink} />
          <path d="M20 68 Q24 50 40 50 Q56 50 60 68 Z" fill="#2c2620" />
          <circle cx="37" cy="40" r="1.4" fill="#f2e8d2" />
          <circle cx="43" cy="40" r="1.4" fill="#f2e8d2" />
        </g>
      );
    case 'merchant':
      return (
        <g>
          <path d="M28 24 Q40 13 52 24 Z" fill="#8f6b32" />
          <circle cx="40" cy="36" r="9.5" fill={ink} />
          <path d="M18 68 Q22 48 40 48 Q58 48 62 68 Z" fill="#6d5228" />
          {/* Coin silhouette */}
          <circle cx="55" cy="56" r="9" fill="#d6b46c" stroke={ink} strokeWidth="1.5" />
          <rect x="52" y="53" width="6" height="6" fill="#6d5228" />
        </g>
      );
    case 'doctor':
      return (
        <g>
          <path d="M29 22 Q40 13 51 22 L49 27 L31 27 Z" fill="#35594f" />
          <circle cx="40" cy="37" r="9.5" fill={ink} />
          <path d="M19 68 Q22 49 40 49 Q58 49 61 68 Z" fill="#35594f" />
          {/* Medicine gourd */}
          <circle cx="56" cy="50" r="5" fill="#d9b468" stroke={ink} strokeWidth="1.5" />
          <circle cx="56" cy="59" r="7" fill="#d9b468" stroke={ink} strokeWidth="1.5" />
        </g>
      );
    case 'gentry':
      return (
        <g>
          <rect x="27" y="15" width="26" height="11" rx="2" fill="#4f4337" />
          <path d="M20 26 L60 26" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="40" cy="37" r="10" fill={ink} />
          <path d="M17 68 Q20 49 40 49 Q60 49 63 68 Z" fill="#4f4337" />
          <path d="M29 49 L40 60 L51 49" stroke="#d9b468" strokeWidth="2.2" fill="none" />
        </g>
      );
    case 'omen':
      return (
        <g>
          {/* Comet / locust sky ink motif */}
          <path d="M18 58 Q36 32 62 18" stroke={accent} strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M24 62 Q40 40 58 26" stroke={wash} strokeWidth="2" strokeLinecap="round" fill="none" strokeDasharray="3 4" />
          <circle cx="62" cy="18" r="7" fill={accent} />
          <path d="M14 66 Q40 52 66 66" fill={ink} fillOpacity="0.82" />
        </g>
      );
    case 'edict':
      return (
        <g>
          {/* Imperial scroll with vermilion seal */}
          <rect x="18" y="18" width="44" height="44" rx="4" fill="#e8d4a6" stroke={ink} strokeWidth="2.2" />
          <rect x="14" y="14" width="52" height="7" rx="3.5" fill="#8f6b32" />
          <rect x="14" y="59" width="52" height="7" rx="3.5" fill="#8f6b32" />
          <line x1="28" y1="30" x2="52" y2="30" stroke={ink} strokeWidth="2" />
          <line x1="28" y1="38" x2="52" y2="38" stroke={ink} strokeWidth="2" />
          <rect x="33" y="44" width="14" height="11" rx="1.5" fill={accent} />
        </g>
      );
    case 'siege':
      return (
        <g>
          {/* Battlements + flames */}
          <path d="M12 66 L12 36 L22 36 L22 44 L34 44 L34 32 L46 32 L46 44 L58 44 L58 36 L68 36 L68 66 Z" fill={ink} />
          <path d="M35 66 L35 54 A5 5 0 0 1 45 54 L45 66 Z" fill="#f2e8d2" />
          <path d="M24 28 Q26 16 32 22 Q36 12 40 24 Q46 14 50 26 Q54 20 56 30" stroke={accent} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'refugee':
    default:
      return (
        <g>
          {/* Humble cloth wrap & shoulder */}
          <circle cx="40" cy="34" r="10" fill={wash} />
          <path d="M18 68 Q22 47 40 47 Q58 47 62 68 Z" fill={wash} />
          {/* Companion child silhouette */}
          <circle cx="56" cy="48" r="6" fill={ink} />
          <path d="M46 68 Q49 56 56 56 Q63 56 66 68 Z" fill={ink} />
        </g>
      );
  }
}
