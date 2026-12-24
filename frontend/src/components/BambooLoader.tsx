import React, { useId } from 'react';

interface BambooLoaderProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BambooLoader: React.FC<BambooLoaderProps> = ({
  label = 'Đang ươm mầm tre...',
  size = 'md',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const culmGradId = `bmb-culm-${uid}`;
  const culmLightGradId = `bmb-culm-l-${uid}`;
  const nodeGradId = `bmb-node-${uid}`;
  const leafGradA = `bmb-leaf-a-${uid}`;
  const leafGradB = `bmb-leaf-b-${uid}`;
  const clipLeftId = `bmb-clip-l-${uid}`;
  const clipMidId = `bmb-clip-m-${uid}`;
  const clipRightId = `bmb-clip-r-${uid}`;

  const dimensions =
    size === 'sm'
      ? { svg: 'w-16 h-14', text: 'text-xs' }
      : size === 'lg'
        ? { svg: 'w-28 h-24 sm:w-32 sm:h-28', text: 'text-xs sm:text-sm' }
        : { svg: 'w-24 h-20', text: 'text-xs' };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-full flex flex-col items-center justify-center text-center gap-2 ${className}`}
    >
      <svg
        viewBox="0 0 180 155"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${dimensions.svg} shrink-0 overflow-visible`}
        aria-hidden="true"
      >
        <defs>
          {/* Classic glossy green bamboo culm shading */}
          <linearGradient id={culmGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B6314" />
            <stop offset="28%" stopColor="#588B1C" />
            <stop offset="68%" stopColor="#8CC631" />
            <stop offset="84%" stopColor="#BCE660" />
            <stop offset="100%" stopColor="#4F7E18" />
          </linearGradient>

          <linearGradient id={culmLightGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#467418" />
            <stop offset="30%" stopColor="#68A123" />
            <stop offset="72%" stopColor="#A2D942" />
            <stop offset="88%" stopColor="#CCF076" />
            <stop offset="100%" stopColor="#5A8E1E" />
          </linearGradient>

          {/* Golden-olive bamboo node ring */}
          <linearGradient id={nodeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7C7A22" />
            <stop offset="50%" stopColor="#D7CC62" />
            <stop offset="100%" stopColor="#6A6A1C" />
          </linearGradient>

          {/* Lush bamboo leaf gradients */}
          <linearGradient id={leafGradA} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3A6E14" />
            <stop offset="55%" stopColor="#64A822" />
            <stop offset="100%" stopColor="#9ED444" />
          </linearGradient>

          <linearGradient id={leafGradB} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7FC22E" />
            <stop offset="55%" stopColor="#4D8919" />
            <stop offset="100%" stopColor="#2F5A0F" />
          </linearGradient>

          {/* Native SVG ClipPaths: 100% consistent bottom-to-top growth on iOS Safari, Android & Desktop */}
          <clipPath id={clipLeftId}>
            <rect x="70" y="146" width="22" height="0">
              <animate
                attributeName="y"
                values="146;8;8;146"
                keyTimes="0;0.38;0.82;1"
                calcMode="spline"
                keySplines="0.22 1 0.36 1; 0 0 1 1; 0.4 0 0.2 1"
                dur="2.4s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="height"
                values="0;138;138;0"
                keyTimes="0;0.38;0.82;1"
                calcMode="spline"
                keySplines="0.22 1 0.36 1; 0 0 1 1; 0.4 0 0.2 1"
                dur="2.4s"
                repeatCount="indefinite"
              />
            </rect>
          </clipPath>

          <clipPath id={clipMidId}>
            <rect x="83" y="147" width="20" height="0">
              <animate
                attributeName="y"
                values="147;147;30;30;147"
                keyTimes="0;0.08;0.44;0.82;1"
                calcMode="spline"
                keySplines="0 0 1 1; 0.22 1 0.36 1; 0 0 1 1; 0.4 0 0.2 1"
                dur="2.4s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="height"
                values="0;0;117;117;0"
                keyTimes="0;0.08;0.44;0.82;1"
                calcMode="spline"
                keySplines="0 0 1 1; 0.22 1 0.36 1; 0 0 1 1; 0.4 0 0.2 1"
                dur="2.4s"
                repeatCount="indefinite"
              />
            </rect>
          </clipPath>

          <clipPath id={clipRightId}>
            <rect x="95" y="146" width="22" height="0">
              <animate
                attributeName="y"
                values="146;146;16;16;146"
                keyTimes="0;0.14;0.50;0.82;1"
                calcMode="spline"
                keySplines="0 0 1 1; 0.22 1 0.36 1; 0 0 1 1; 0.4 0 0.2 1"
                dur="2.4s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="height"
                values="0;0;130;130;0"
                keyTimes="0;0.14;0.50;0.82;1"
                calcMode="spline"
                keySplines="0 0 1 1; 0.22 1 0.36 1; 0 0 1 1; 0.4 0 0.2 1"
                dur="2.4s"
                repeatCount="indefinite"
              />
            </rect>
          </clipPath>
        </defs>

        {/* Subtle warm ground shadow */}
        <ellipse cx="92" cy="144.5" rx="28" ry="3.8" fill="#5A4A3E" fillOpacity="0.16" />

        {/* ==================== LEFT TALLEST CULM ==================== */}
        <g clipPath={`url(#${clipLeftId})`}>
          <path d="M75 143 Q75.8 131 75.3 119 L85.7 119 Q85.2 131 86 143 Q80.5 145 75 143 Z" fill={`url(#${culmGradId})`} />
          <path d="M82.6 141.5V121" stroke="#D9F592" strokeWidth="1.2" strokeOpacity="0.55" strokeLinecap="round" />
          <path d="M74.4 118.5 Q80.5 120.5 86.6 118.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M74.8 120.2 Q80.5 121.8 86.2 120.2" stroke="#2D4A0D" strokeWidth="0.9" strokeLinecap="round" />

          <path d="M75.3 118.5 Q76 105 75.4 92 L85.6 92 Q85 105 85.7 118.5 Z" fill={`url(#${culmGradId})`} />
          <path d="M82.6 116.5V94" stroke="#D9F592" strokeWidth="1.15" strokeOpacity="0.52" strokeLinecap="round" />
          <path d="M74.5 91.5 Q80.5 93.5 86.5 91.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M74.9 93.2 Q80.5 94.8 86.1 93.2" stroke="#2D4A0D" strokeWidth="0.9" strokeLinecap="round" />

          <path d="M75.4 91.5 Q76.1 77 75.5 62 L85.5 62 Q84.9 77 85.6 91.5 Z" fill={`url(#${culmGradId})`} />
          <path d="M82.5 89.5V64" stroke="#D9F592" strokeWidth="1.15" strokeOpacity="0.5" strokeLinecap="round" />
          <path d="M74.6 61.5 Q80.5 63.5 86.4 61.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.7" strokeLinecap="round" />
          <path d="M75 63.2 Q80.5 64.7 86 63.2" stroke="#2D4A0D" strokeWidth="0.9" strokeLinecap="round" />

          <path d="M75.6 61.5 Q76.2 48 75.7 35 L85.3 35 Q84.8 48 85.4 61.5 Z" fill={`url(#${culmGradId})`} />
          <path d="M82.4 59.5V37" stroke="#D9F592" strokeWidth="1.1" strokeOpacity="0.5" strokeLinecap="round" />
          <path d="M74.8 34.5 Q80.5 36.4 86.2 34.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M75.2 36.1 Q80.5 37.6 85.8 36.1" stroke="#2D4A0D" strokeWidth="0.85" strokeLinecap="round" />

          <path d="M75.8 34.5 Q76.3 23 75.9 12 L85.1 12 Q84.7 23 85.2 34.5 Z" fill={`url(#${culmGradId})`} />
          <path d="M82.3 32.5V14.5" stroke="#D9F592" strokeWidth="1.1" strokeOpacity="0.5" strokeLinecap="round" />
          <ellipse cx="80.5" cy="12" rx="4.7" ry="1.8" fill="#D5D26B" stroke="#4D6E16" strokeWidth="0.8" />
          <ellipse cx="80.5" cy="12" rx="3.1" ry="1.0" fill="#3B4913" />
        </g>

        {/* ==================== CENTER SHORTER CULM ==================== */}
        <g clipPath={`url(#${clipMidId})`}>
          <path d="M87.4 144.2 Q88.1 131 87.6 118 L97.4 118 Q96.9 131 97.6 144.2 Q92.5 146.2 87.4 144.2 Z" fill={`url(#${culmLightGradId})`} />
          <path d="M94.5 142.5V120" stroke="#E5FAAB" strokeWidth="1.2" strokeOpacity="0.55" strokeLinecap="round" />
          <path d="M86.8 117.5 Q92.5 119.5 98.2 117.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.7" strokeLinecap="round" />
          <path d="M87.2 119.2 Q92.5 120.7 97.8 119.2" stroke="#2D4A0D" strokeWidth="0.85" strokeLinecap="round" />

          <path d="M87.6 117.5 Q88.2 103 87.7 88 L97.3 88 Q96.8 103 97.4 117.5 Z" fill={`url(#${culmLightGradId})`} />
          <path d="M94.5 115.5V90" stroke="#E5FAAB" strokeWidth="1.15" strokeOpacity="0.52" strokeLinecap="round" />
          <path d="M86.9 87.5 Q92.5 89.4 98.1 87.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M87.3 89.1 Q92.5 90.6 97.7 89.1" stroke="#2D4A0D" strokeWidth="0.85" strokeLinecap="round" />

          <path d="M87.7 87.5 Q88.3 73 87.8 59 L97.2 59 Q96.7 73 97.3 87.5 Z" fill={`url(#${culmLightGradId})`} />
          <path d="M94.4 85.5V61" stroke="#E5FAAB" strokeWidth="1.1" strokeOpacity="0.5" strokeLinecap="round" />
          <path d="M87 58.5 Q92.5 60.4 98 58.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M87.4 60.1 Q92.5 61.5 97.6 60.1" stroke="#2D4A0D" strokeWidth="0.85" strokeLinecap="round" />

          <path d="M87.8 58.5 Q88.3 46 87.9 35 L97.1 35 Q96.7 46 97.2 58.5 Z" fill={`url(#${culmLightGradId})`} />
          <path d="M94.3 56.5V37.5" stroke="#E5FAAB" strokeWidth="1.1" strokeOpacity="0.5" strokeLinecap="round" />
          <ellipse cx="92.5" cy="35" rx="4.6" ry="1.7" fill="#D5D26B" stroke="#4D6E16" strokeWidth="0.8" />
          <ellipse cx="92.5" cy="35" rx="3.0" ry="0.95" fill="#3B4913" />
        </g>

        {/* ==================== RIGHT MEDIUM-TALL CULM ==================== */}
        <g clipPath={`url(#${clipRightId})`}>
          <path d="M99.3 143.2 Q100 132 99.6 121 L109.4 121 Q109 132 109.7 143.2 Q104.5 145.2 99.3 143.2 Z" fill={`url(#${culmGradId})`} />
          <path d="M106.5 141.5V123" stroke="#D9F592" strokeWidth="1.2" strokeOpacity="0.55" strokeLinecap="round" />
          <path d="M98.7 120.5 Q104.5 122.4 110.3 120.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.7" strokeLinecap="round" />
          <path d="M99.1 122.1 Q104.5 123.6 109.9 122.1" stroke="#2D4A0D" strokeWidth="0.85" strokeLinecap="round" />

          <path d="M99.6 120.5 Q100.3 107 99.8 94 L109.2 94 Q108.7 107 109.4 120.5 Z" fill={`url(#${culmGradId})`} />
          <path d="M106.4 118.5V96" stroke="#D9F592" strokeWidth="1.15" strokeOpacity="0.52" strokeLinecap="round" />
          <path d="M98.9 93.5 Q104.5 95.4 110.1 93.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M99.3 95.1 Q104.5 96.6 109.7 95.1" stroke="#2D4A0D" strokeWidth="0.85" strokeLinecap="round" />

          <path d="M99.8 93.5 Q100.4 80 100 66 L109 66 Q108.6 80 109.2 93.5 Z" fill={`url(#${culmGradId})`} />
          <path d="M106.3 91.5V68" stroke="#D9F592" strokeWidth="1.1" strokeOpacity="0.5" strokeLinecap="round" />
          <path d="M99.2 65.5 Q104.5 67.3 109.8 65.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M99.6 67.1 Q104.5 68.5 109.4 67.1" stroke="#2D4A0D" strokeWidth="0.85" strokeLinecap="round" />

          <path d="M100.1 65.5 Q100.6 52 100.2 39 L108.8 39 Q108.4 52 108.9 65.5 Z" fill={`url(#${culmGradId})`} />
          <path d="M106.1 63.5V41" stroke="#D9F592" strokeWidth="1.1" strokeOpacity="0.5" strokeLinecap="round" />
          <path d="M99.4 38.5 Q104.5 40.3 109.6 38.5" stroke={`url(#${nodeGradId})`} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M99.8 40.1 Q104.5 41.4 109.2 40.1" stroke="#2D4A0D" strokeWidth="0.85" strokeLinecap="round" />

          <path d="M100.3 38.5 Q100.7 28 100.4 20 L108.6 20 Q108.3 28 108.7 38.5 Z" fill={`url(#${culmGradId})`} />
          <path d="M106 36.5V22.5" stroke="#D9F592" strokeWidth="1.05" strokeOpacity="0.5" strokeLinecap="round" />
          <ellipse cx="104.5" cy="20" rx="4.2" ry="1.6" fill="#D5D26B" stroke="#4D6E16" strokeWidth="0.8" />
          <ellipse cx="104.5" cy="20" rx="2.7" ry="0.9" fill="#3B4913" />
        </g>

        {/* ==================== SWEEPING LEFT LEAFY BRANCH ==================== */}
        <g opacity="0">
          <animate
            attributeName="opacity"
            values="0;0;1;1;0"
            keyTimes="0;0.24;0.42;0.80;0.94"
            dur="2.4s"
            repeatCount="indefinite"
          />
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="-14 75 86; -14 75 86; 2 75 86; -2 75 86; 1 75 86; -10 75 86"
            keyTimes="0;0.24;0.44;0.60;0.78;1"
            calcMode="spline"
            keySplines="0 0 1 1; 0.22 1 0.36 1; 0.45 0 0.55 1; 0.45 0 0.55 1; 0.4 0 0.2 1"
            dur="2.4s"
            repeatCount="indefinite"
          />
          <path d="M75.5 86 Q65 65 56 42" stroke="#5E9420" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M62 50 C48 37 33 22 20 8 C37 16 52 29 64 46 Z" fill={`url(#${leafGradA})`} />
          <path d="M62 49 C47 35 34 22 23 11" stroke="#C8EB78" strokeWidth="0.7" strokeOpacity="0.75" />

          <path d="M60 47 C43 39 24 38 14 55 C26 46 43 44 59 50 Z" fill={`url(#${leafGradB})`} />
          <path d="M58 48 C42 42 26 42 17 52" stroke="#C8EB78" strokeWidth="0.7" strokeOpacity="0.7" />

          <path d="M65 55 C48 54 31 61 21 75 C35 67 51 62 66 59 Z" fill={`url(#${leafGradA})`} />
          <path d="M64 56 C48 57 34 63 24 72" stroke="#C8EB78" strokeWidth="0.65" strokeOpacity="0.7" />

          <path d="M69 68 C59 79 51 94 49 112 C56 97 64 82 72 71 Z" fill={`url(#${leafGradB})`} />
          <path d="M69 70 C61 81 54 95 51 108" stroke="#C8EB78" strokeWidth="0.65" strokeOpacity="0.65" />

          <path d="M71 65 C79 59 89 55 98 56 C89 60 80 64 72 68 Z" fill={`url(#${leafGradA})`} />
        </g>

        {/* ==================== SWEEPING RIGHT LEAFY BRANCH ==================== */}
        <g opacity="0">
          <animate
            attributeName="opacity"
            values="0;0;1;1;0"
            keyTimes="0;0.30;0.48;0.80;0.94"
            dur="2.4s"
            repeatCount="indefinite"
          />
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="14 108 82; 14 108 82; -2 108 82; 2 108 82; -1 108 82; 10 108 82"
            keyTimes="0;0.30;0.50;0.64;0.78;1"
            calcMode="spline"
            keySplines="0 0 1 1; 0.22 1 0.36 1; 0.45 0 0.55 1; 0.45 0 0.55 1; 0.4 0 0.2 1"
            dur="2.4s"
            repeatCount="indefinite"
          />
          <path d="M108 82 Q116 62 125 40" stroke="#5E9420" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M118 52 C117 36 120 21 124 8 C126 22 126 37 122 52 Z" fill={`url(#${leafGradA})`} />
          <path d="M120 50 C120 35 122 22 124 11" stroke="#C8EB78" strokeWidth="0.7" strokeOpacity="0.75" />

          <path d="M121 48 C135 34 152 25 168 38 C154 34 138 39 124 52 Z" fill={`url(#${leafGradB})`} />
          <path d="M123 49 C137 37 152 31 164 37" stroke="#C8EB78" strokeWidth="0.7" strokeOpacity="0.7" />

          <path d="M119 56 C135 55 151 57 166 63 C151 64 135 63 119 60 Z" fill={`url(#${leafGradA})`} />
          <path d="M121 58 C136 58 150 59 162 62" stroke="#C8EB78" strokeWidth="0.65" strokeOpacity="0.7" />

          <path d="M115 65 C128 69 139 76 148 86 C136 81 124 75 113 69 Z" fill={`url(#${leafGradB})`} />
          <path d="M116 67 C127 71 137 77 145 83" stroke="#C8EB78" strokeWidth="0.65" strokeOpacity="0.65" />

          <path d="M114 55 C106 41 101 27 98 14 C106 25 112 39 117 53 Z" fill={`url(#${leafGradA})`} />
        </g>
      </svg>

      {label && (
        <span className={`${dimensions.text} font-medium text-[#524236] tracking-wide`}>
          {label}
        </span>
      )}
    </div>
  );
};
