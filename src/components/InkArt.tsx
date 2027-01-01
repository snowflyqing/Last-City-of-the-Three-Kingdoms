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
  size?: 'sm' | 'md';
}

export function PortraitSeal({
  portrait,
  accentColor = '#a82b20',
  size = 'md',
}: PortraitProps) {
  const outerCls = size === 'sm' ? 'h-[74px] w-[74px]' : 'h-[88px] w-[88px]';
  const svgCls = size === 'sm' ? 'h-[66px] w-[66px]' : 'h-[78px] w-[78px]';
  const gradId = `sealWash-${portrait}`;
  const clipId = `sealClip-${portrait}`;

  return (
    <div
      className={`relative flex ${outerCls} shrink-0 items-center justify-center rounded-full border border-[#6e5a3b]/55 bg-gradient-to-b from-[#f6eedb] to-[#e4d4b2] shadow-[inset_0_2px_6px_rgba(62,46,24,0.16),0_2px_8px_rgba(40,30,18,0.14)]`}
      aria-hidden="true"
    >
      {/* Crisp double antique bronze ring */}
      <div className="pointer-events-none absolute inset-[3px] rounded-full border border-[#8f7449]/40" />
      <svg viewBox="0 0 80 80" className={`relative z-10 ${svgCls}`}>
        <defs>
          <radialGradient id={gradId} cx="50%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#fcf7eb" stopOpacity="0.92" />
            <stop offset="68%" stopColor={accentColor} stopOpacity="0.11" />
            <stop offset="100%" stopColor="#6f5a3c" stopOpacity="0.22" />
          </radialGradient>
          <clipPath id={clipId}>
            <circle cx="40" cy="40" r="35" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          {/* Warm silk-wash medallion backdrop */}
          <circle cx="40" cy="40" r="35" fill={`url(#${gradId})`} />
          {/* Subtle ink mist mountains inside medallion */}
          <path
            d="M4 58 Q18 46 30 53 T54 49 T78 57 L78 78 L4 78 Z"
            fill="#6c5c46"
            fillOpacity="0.11"
          />
          <path
            d="M4 64 Q24 54 42 61 T78 60 L78 78 L4 78 Z"
            fill={accentColor}
            fillOpacity="0.09"
          />
          {/* Faint calligraphic sun/cloud ring */}
          <circle cx="55" cy="24" r="9" fill={accentColor} fillOpacity="0.09" />
          <path
            d="M12 24 Q20 21 26 24"
            stroke="#7d694b"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          {renderPortraitPath(portrait, accentColor)}
        </g>
        {/* Subtle inner rim stroke */}
        <circle
          cx="40"
          cy="40"
          r="35"
          fill="none"
          stroke="#6b5638"
          strokeOpacity="0.32"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

function renderPortraitPath(id: PortraitId, accent: string) {
  const ink = '#211c17';
  const inkSoft = '#3f362d';
  const skin = '#efe2c7';
  const robeLight = '#f6eedc';
  const gold = '#c89e4c';
  const vermilion = '#a82b20';
  const wash = '#5a4e3f';

  switch (id) {
    case 'cao_envoy':
      return (
        <g>
          {/* Flowing back silk cloak shoulder sweep */}
          <path
            d="M12 78 Q15 54 27 49 Q40 46 53 49 Q65 54 68 78 Z"
            fill="#28231f"
          />
          {/* Outer robe accent lapels (交领右衽) */}
          <path
            d="M27 49 L40 65 L53 49 L58 53 Q47 68 40 78 Q33 68 22 53 Z"
            fill={accent}
            fillOpacity="0.88"
          />
          {/* Crisp cream inner collar */}
          <path
            d="M31 48 L40 60 L49 48"
            stroke={robeLight}
            strokeWidth="2.8"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M33 47 L40 56 L47 47"
            stroke={ink}
            strokeWidth="1"
            fill="none"
          />
          {/* Neck */}
          <path d="M35.5 43 L35.5 50 Q40 53 44.5 50 L44.5 43 Z" fill="#dfcda9" />
          <path d="M35.5 43 Q40 46.5 44.5 43" fill="#211c17" fillOpacity="0.18" />

          {/* Ribbons hanging from official cap (帽带) */}
          <path
            d="M26 27 Q22 39 24 50 M54 27 Q58 39 56 50"
            stroke={ink}
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M25 27 Q21 38 23 48 M55 27 Q59 38 57 48"
            stroke={accent}
            strokeWidth="0.9"
            strokeLinecap="round"
            fill="none"
          />

          {/* Sculpted classical face */}
          <path
            d="M29.5 29 Q29.5 45 40 46.5 Q50.5 45 50.5 29 Z"
            fill={skin}
            stroke={ink}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Side ears */}
          <ellipse cx="29" cy="34" rx="1.8" ry="3.2" fill="#e5d3b0" stroke={ink} strokeWidth="1" />
          <ellipse cx="51" cy="34" rx="1.8" ry="3.2" fill="#e5d3b0" stroke={ink} strokeWidth="1" />
          {/* Stern calligraphic brows & ink eyes */}
          <path
            d="M33.2 31.8 Q35.8 30.8 38.2 32.3 M46.8 31.8 Q44.2 30.8 41.8 32.3"
            stroke={ink}
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M34.2 34.4 Q36 33.8 37.8 34.4" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M42.2 34.4 Q44 33.8 45.8 34.4" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          {/* Subtle nose bridge */}
          <path d="M40 33.5 L39.2 38.2 L40.8 38.6" stroke={inkSoft} strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.7" />
          {/* Fine mustache & goatee brush stroke */}
          <path
            d="M35.5 41 Q38 39.8 40 40.6 Q42 39.8 44.5 41"
            stroke={ink}
            strokeWidth="1.3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M38.6 42.8 Q40 48.5 41.4 42.8"
            fill={ink}
            fillOpacity="0.88"
          />

          {/* Han chancellor tall crown cap (进贤冠 / 高山冠) */}
          <path
            d="M27 28 L29 14 Q40 10.5 51 14 L53 28 Z"
            fill={ink}
          />
          {/* Subtle cap ridge fold lines */}
          <path
            d="M33 15 L33 25 M40 13.5 L40 25 M47 15 L47 25"
            stroke="#4c4338"
            strokeWidth="0.8"
            strokeOpacity="0.7"
          />
          {/* Curved crown headband with jade hairpin (玉簪) */}
          <path
            d="M25 26.5 Q40 29.8 55 26.5 L55 29.5 Q40 32.5 25 29.5 Z"
            fill={accent}
          />
          <line x1="21" y1="21.5" x2="59" y2="21.5" stroke={gold} strokeWidth="2" strokeLinecap="round" />
          <circle cx="20.5" cy="21.5" r="2.2" fill={gold} stroke={ink} strokeWidth="0.8" />
          <circle cx="59.5" cy="21.5" r="2.2" fill={gold} stroke={ink} strokeWidth="0.8" />
          {/* Tiny center jade ornament */}
          <rect x="38" y="24.5" width="4" height="5" rx="1" fill={gold} stroke={ink} strokeWidth="0.7" />

          {/* Imperial decree scroll held upright diagonally */}
          <g transform="translate(54, 59) rotate(-18)">
            <rect x="-4" y="-12" width="8" height="24" rx="2" fill="#e9d8b3" stroke={ink} strokeWidth="1.2" />
            <rect x="-5.5" y="-13.5" width="11" height="3" rx="1.2" fill="#7c5b2e" stroke={ink} strokeWidth="0.8" />
            <rect x="-5.5" y="10.5" width="11" height="3" rx="1.2" fill="#7c5b2e" stroke={ink} strokeWidth="0.8" />
            <rect x="-4.5" y="-1.8" width="9" height="3.6" rx="0.5" fill={vermilion} />
          </g>
        </g>
      );

    case 'liu_bei':
      return (
        <g>
          {/* Wide benevolent green robe */}
          <path d="M12 78 Q15 53 28 49 Q40 46 52 49 Q65 53 68 78 Z" fill="#294e3b" />
          <path d="M27 49 L40 66 L53 49 L57 53 L40 76 L23 53 Z" fill={gold} fillOpacity="0.32" />
          <path d="M30 48 L40 61 L50 48" stroke={robeLight} strokeWidth="3" fill="none" strokeLinejoin="round" />
          <path d="M35.5 43 L35.5 50 Q40 53 44.5 50 L44.5 43 Z" fill="#dfcda9" />
          {/* Gentle rounded face */}
          <path d="M29.5 28 Q29.5 44.5 40 46 Q50.5 44.5 50.5 28 Z" fill={skin} stroke={ink} strokeWidth="1.4" />
          <ellipse cx="28" cy="35" rx="2.6" ry="5" fill="#e5d3b0" stroke={ink} strokeWidth="1.1" />
          <ellipse cx="52" cy="35" rx="2.6" ry="5" fill="#e5d3b0" stroke={ink} strokeWidth="1.1" />
          {/* Calm brows & eyes */}
          <path d="M33.2 31.8 Q36 30.8 38.2 31.8 M41.8 31.8 Q44 30.8 46.8 31.8" stroke={ink} strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <path d="M34.2 34.4 Q36 34.8 37.8 34.4 M42.2 34.4 Q44 34.8 45.8 34.4" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M40 33.5 L39.5 38 L40.8 38.4" stroke={inkSoft} strokeWidth="0.9" fill="none" opacity="0.7" />
          <path d="M36 41 Q40 40 44 41" stroke={ink} strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M38.5 43 Q40 48 41.5 43" fill={ink} fillOpacity="0.82" />
          {/* Jade Han crown */}
          <path d="M28 27 L30 13 Q40 10 50 13 L52 27 Z" fill="#2f5a44" stroke={ink} strokeWidth="1" />
          <path d="M25.5 25.5 Q40 28.5 54.5 25.5 L54.5 28.5 Q40 31.2 25.5 28.5 Z" fill={gold} />
          <circle cx="40" cy="21" r="2.2" fill={gold} stroke={ink} strokeWidth="0.7" />
        </g>
      );

    case 'sun_envoy':
      return (
        <g>
          {/* Jiangdong crimson cloak */}
          <path d="M13 78 Q16 53 28 49 Q40 46 52 49 Q64 53 67 78 Z" fill="#7c301f" />
          <path d="M28 49 L40 65 L52 49" stroke={gold} strokeWidth="2.2" fill="none" opacity="0.72" />
          <path d="M31 48 L40 60 L49 48" stroke={robeLight} strokeWidth="2.6" fill="none" strokeLinejoin="round" />
          <path d="M35.5 43 L35.5 50 Q40 53 44.5 50 L44.5 43 Z" fill="#dfcda9" />
          {/* Flowing red ribbon ties */}
          <path d="M27 25 Q18 33 21 44 M53 25 Q62 33 59 44" stroke="#993420" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {/* Face */}
          <path d="M30 28 Q30 44.5 40 46 Q50 44.5 50 28 Z" fill={skin} stroke={ink} strokeWidth="1.4" />
          <path d="M33.5 31.5 Q36 30.8 38.2 32 M41.8 32 Q44 30.8 46.5 31.5" stroke={ink} strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <path d="M34.2 34.4 Q36 33.8 37.8 34.4 M42.2 34.4 Q44 33.8 45.8 34.4" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M36 41 Q40 40.2 44 41" stroke={ink} strokeWidth="1.2" strokeLinecap="round" fill="none" />
          {/* Ribboned eastern cap */}
          <path d="M27 26 L30 13 Q40 11 50 13 L53 26 Z" fill="#8a3a26" stroke={ink} strokeWidth="1" />
          <path d="M25.5 24.5 Q40 27.5 54.5 24.5 L54.5 27.5 Q40 30.5 25.5 27.5 Z" fill={gold} />
        </g>
      );

    case 'strategist':
      return (
        <g>
          {/* Taoist robes */}
          <path d="M13 78 Q17 53 28 49 Q40 46 52 49 Q63 53 67 78 Z" fill="#463d33" />
          <path d="M30 48 L40 62 L50 48" stroke={robeLight} strokeWidth="2.8" fill="none" />
          <path d="M35.5 43 L35.5 50 Q40 53 44.5 50 L44.5 43 Z" fill="#dfcda9" />
          {/* Face */}
          <path d="M30 28 Q30 44 40 45.5 Q50 44 50 28 Z" fill={skin} stroke={ink} strokeWidth="1.4" />
          <path d="M33.5 31.8 Q36 31.2 38 32.1 M42 32.1 Q44 31.2 46.5 31.8" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M34.5 34.4 L37.5 34.4 M42.5 34.4 L45.5 34.4" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M38.8 42.5 Q40 49 41.2 42.5" fill={ink} />
          {/* Scholarly wrapped turban */}
          <path d="M26 27 Q40 10 54 27 L52 30 Q40 27 28 30 Z" fill="#52463a" stroke={ink} strokeWidth="1" />
          <path d="M28 24 Q40 20 52 24" stroke={robeLight} strokeOpacity="0.45" strokeWidth="1" fill="none" />
          {/* Crane feather fan */}
          <path d="M48 67 Q68 47 61 31 Q49 38 45 61 Z" fill="#faf4e6" stroke={ink} strokeWidth="1.3" />
          <path d="M47 66 L57 38" stroke={ink} strokeWidth="1.1" />
          <path d="M51 56 L58 50 M52 48 L59 43" stroke="#8f7d63" strokeWidth="0.9" strokeLinecap="round" />
        </g>
      );

    case 'general':
      return (
        <g>
          {/* Armored shoulders */}
          <path d="M10 78 Q14 52 26 48 Q40 45 54 48 Q66 52 70 78 Z" fill={ink} />
          <path d="M16 62 Q28 53 40 57 Q52 53 64 62" stroke={gold} strokeWidth="1.5" fill="none" opacity="0.65" />
          <path d="M30 48 L40 60 L50 48" stroke={accent} strokeWidth="2.4" fill="none" />
          <path d="M35.5 43 L35.5 49 Q40 52 44.5 49 L44.5 43 Z" fill="#dfcda9" />
          {/* Face */}
          <path d="M30 28 Q30 44 40 45.5 Q50 44 50 28 Z" fill={skin} stroke={ink} strokeWidth="1.3" />
          <path d="M33 32 L38 33.4 M47 32 L42 33.4" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M34.5 35 L37.5 35 M42.5 35 L45.5 35" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M35 41.5 Q40 39.5 45 41.5" stroke={ink} strokeWidth="1.5" strokeLinecap="round" fill="none" />
          {/* War helmet + vermilion plume */}
          <path d="M39 16 Q46 5 55 12 Q49 12 43 18 Z" fill={accent} />
          <path d="M24 32 Q24 17 40 16 Q56 17 56 32 L52 30 Q40 27 28 30 Z" fill={ink} />
          <path d="M26 27 Q40 30 54 27" stroke={gold} strokeWidth="1.8" fill="none" />
          {/* Halberd blade */}
          <line x1="62" y1="14" x2="62" y2="76" stroke={wash} strokeWidth="2.4" />
          <path d="M62 8 L66 22 L62 20 L58 22 Z" fill="#d9cbb0" stroke={ink} strokeWidth="1" />
          <path d="M62 20 Q56 22 57 29 Q61 25 62 24 Z" fill={accent} />
        </g>
      );

    case 'scholar':
      return (
        <g>
          <path d="M14 78 Q18 53 28 49 Q40 46 52 49 Q62 53 66 78 Z" fill="#54483a" />
          <path d="M30 48 L40 60 L50 48" stroke={robeLight} strokeWidth="2.5" fill="none" />
          <path d="M35.5 43 L35.5 49 Q40 52 44.5 49 L44.5 43 Z" fill="#dfcda9" />
          <path d="M30 28 Q30 44 40 45.5 Q50 44 50 28 Z" fill={skin} stroke={ink} strokeWidth="1.3" />
          <path d="M34 32.5 Q36 31.8 38 32.5 M42 32.5 Q44 31.8 46 32.5" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M34.5 35 L37.5 35 M42.5 35 L45.5 35" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M38 41.5 Q40 42.2 42 41.5" stroke={ink} strokeWidth="1.2" fill="none" />
          <rect x="29" y="13" width="22" height="14" rx="2" fill={ink} />
          <path d="M27 25 Q40 28 53 25" stroke={gold} strokeWidth="1.6" fill="none" />
          {/* Bamboo memorial slip */}
          <rect x="22" y="54" width="36" height="8" rx="1.5" fill="#dfca9f" stroke={ink} strokeWidth="1.2" />
          <line x1="28" y1="54" x2="28" y2="62" stroke={inkSoft} strokeWidth="0.8" />
          <line x1="34" y1="54" x2="34" y2="62" stroke={inkSoft} strokeWidth="0.8" />
          <line x1="40" y1="54" x2="40" y2="62" stroke={inkSoft} strokeWidth="0.8" />
          <line x1="46" y1="54" x2="46" y2="62" stroke={inkSoft} strokeWidth="0.8" />
          <line x1="52" y1="54" x2="52" y2="62" stroke={inkSoft} strokeWidth="0.8" />
        </g>
      );

    case 'spy':
      return (
        <g>
          <path d="M14 78 Q18 53 28 49 Q40 46 52 49 Q62 53 66 78 Z" fill="#29231d" />
          <path d="M28 49 Q40 58 52 49" stroke="#5a4d3f" strokeWidth="2.4" fill="none" />
          {/* Shadowed face beneath bamboo hat */}
          <path d="M31 31 Q31 44 40 45.5 Q49 44 49 31 Z" fill="#2f2720" stroke={ink} strokeWidth="1.2" />
          <circle cx="36" cy="37" r="1.4" fill="#f3e6ca" />
          <circle cx="44" cy="37" r="1.4" fill="#f3e6ca" />
          {/* Wide woven bamboo sedge hat */}
          <path d="M8 34 L40 14 L72 34 Q40 30 8 34 Z" fill="#3a3025" stroke={ink} strokeWidth="1.2" />
          <path d="M18 32 L40 17 L62 32" stroke="#8f7854" strokeWidth="0.9" fill="none" opacity="0.55" />
          <path d="M26 32 Q40 36 54 32" stroke={ink} strokeWidth="1.5" fill="none" />
        </g>
      );

    case 'merchant':
      return (
        <g>
          <path d="M12 78 Q16 52 28 48 Q40 45 52 48 Q64 52 68 78 Z" fill="#634822" />
          <path d="M30 48 L40 61 L50 48" stroke={gold} strokeWidth="2.6" fill="none" />
          <path d="M35.5 43 L35.5 49 Q40 52 44.5 49 L44.5 43 Z" fill="#dfcda9" />
          <path d="M30 28 Q30 44 40 45.5 Q50 44 50 28 Z" fill={skin} stroke={ink} strokeWidth="1.3" />
          <path d="M33.5 32.2 Q36 31.4 38 32.4 M42 32.4 Q44 31.4 46.5 32.2" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M34.5 35 Q36 34.4 37.5 35 M42.5 35 Q44 34.4 45.5 35" stroke={ink} strokeWidth="1.2" fill="none" />
          <path d="M36 40.5 Q40 43.2 44 40.5" stroke={ink} strokeWidth="1.2" fill="none" />
          <path d="M27 25 Q40 12 53 25 L51 28 Q40 25 29 28 Z" fill="#8f6b32" stroke={ink} strokeWidth="1" />
          {/* Ancient square-hole coin */}
          <circle cx="56" cy="57" r="9.5" fill="#d9b468" stroke={ink} strokeWidth="1.3" />
          <circle cx="56" cy="57" r="7.5" fill="none" stroke="#8f6b32" strokeWidth="0.9" />
          <rect x="53.2" y="54.2" width="5.6" height="5.6" fill="#634822" stroke={ink} strokeWidth="0.8" />
        </g>
      );

    case 'doctor':
      return (
        <g>
          <path d="M13 78 Q17 53 28 49 Q40 46 52 49 Q63 53 67 78 Z" fill="#2e5248" />
          <path d="M30 48 L40 60 L50 48" stroke={robeLight} strokeWidth="2.6" fill="none" />
          <path d="M35.5 43 L35.5 49 Q40 52 44.5 49 L44.5 43 Z" fill="#dfcda9" />
          <path d="M30 28 Q30 44 40 45.5 Q50 44 50 28 Z" fill={skin} stroke={ink} strokeWidth="1.3" />
          <path d="M34 32.5 Q36 31.8 38 32.5 M42 32.5 Q44 31.8 46 32.5" stroke={ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M34.5 35 L37.5 35 M42.5 35 L45.5 35" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M38 42 Q40 48 42 42" fill="#e5d9c3" stroke={inkSoft} strokeWidth="0.8" />
          <path d="M28 24 Q40 12 52 24 L50 28 L30 28 Z" fill="#35594f" stroke={ink} strokeWidth="1" />
          {/* Medicine gourd tied with crimson string */}
          <circle cx="57" cy="50" r="4.8" fill="#d9b468" stroke={ink} strokeWidth="1.2" />
          <circle cx="57" cy="60" r="7" fill="#d9b468" stroke={ink} strokeWidth="1.2" />
          <path d="M53.5 54.5 L60.5 54.5" stroke={vermilion} strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'gentry':
      return (
        <g>
          <path d="M12 78 Q16 52 28 48 Q40 45 52 48 Q64 52 68 78 Z" fill="#463a2f" />
          <path d="M29 48 L40 61 L51 48" stroke={gold} strokeWidth="2.4" fill="none" />
          <path d="M35.5 43 L35.5 49 Q40 52 44.5 49 L44.5 43 Z" fill="#dfcda9" />
          <path d="M30 28 Q30 44 40 45.5 Q50 44 50 28 Z" fill={skin} stroke={ink} strokeWidth="1.3" />
          <path d="M33.5 32 Q36 31.2 38 32.2 M42 32.2 Q44 31.2 46.5 32" stroke={ink} strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <path d="M34.5 35 L37.5 35 M42.5 35 L45.5 35" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M36 41 Q40 40 44 41" stroke={ink} strokeWidth="1.2" fill="none" />
          <rect x="27" y="14" width="26" height="12" rx="2" fill="#3a2f26" stroke={ink} strokeWidth="1" />
          <line x1="19" y1="26" x2="61" y2="26" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          <rect x="38" y="21" width="4" height="5" rx="1" fill={gold} />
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
          <path d="M14 78 Q18 52 34 47 Q50 47 56 78 Z" fill={wash} />
          <path d="M28 48 L36 58 L44 48" stroke="#dfd2b8" strokeWidth="2" fill="none" />
          <circle cx="36" cy="34" r="9.5" fill={skin} stroke={ink} strokeWidth="1.2" />
          <path d="M27 32 Q36 22 45 32 L44 27 Q36 20 28 27 Z" fill={wash} />
          <path d="M32 34 L34.5 34 M38 34 L40.5 34" stroke={ink} strokeWidth="1.1" strokeLinecap="round" />
          {/* Companion child silhouette */}
          <path d="M46 78 Q48 59 57 57 Q66 59 68 78 Z" fill={inkSoft} />
          <circle cx="57" cy="49" r="5.5" fill={skin} stroke={ink} strokeWidth="1" />
          <path d="M51.5 47 Q57 42 62.5 47" stroke={ink} strokeWidth="2" fill="none" />
        </g>
      );
  }
}
