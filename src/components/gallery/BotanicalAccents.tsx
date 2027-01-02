import React from 'react';

/** Finely shaded potted terracotta echeveria succulent seated on the left dais step */
export const TerracottaSucculentSVG: React.FC<{
  className?: string;
  style?: React.CSSProperties;
}> = ({ className = '', style }) => (
  <svg
    viewBox="0 0 120 126"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <defs>
      {/* Sunlit left-to-right terracotta clay gradient */}
      <linearGradient id="potBody" x1="20" y1="68" x2="96" y2="108" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#D78E6A" />
        <stop offset="42%" stopColor="#BE704C" />
        <stop offset="82%" stopColor="#9A5335" />
        <stop offset="100%" stopColor="#844329" />
      </linearGradient>
      <linearGradient id="potRim" x1="16" y1="58" x2="102" y2="72" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#DF9B78" />
        <stop offset="45%" stopColor="#C27450" />
        <stop offset="100%" stopColor="#8E4A2E" />
      </linearGradient>
      <linearGradient id="saucer" x1="24" y1="106" x2="98" y2="116" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#CA805B" />
        <stop offset="55%" stopColor="#A65D3D" />
        <stop offset="100%" stopColor="#7C4128" />
      </linearGradient>
      <radialGradient id="stepCast" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#5C4028" stopOpacity="0.34" />
        <stop offset="65%" stopColor="#5C4028" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#5C4028" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="leafLight" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#A2B38B" />
        <stop offset="100%" stopColor="#6D8058" />
      </linearGradient>
      <linearGradient id="leafMid" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8A9C74" />
        <stop offset="100%" stopColor="#596B47" />
      </linearGradient>
      <linearGradient id="leafDark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#71845C" />
        <stop offset="100%" stopColor="#465637" />
      </linearGradient>
    </defs>

    {/* Ground cast shadow sweeping right */}
    <ellipse cx="71" cy="117" rx="42" ry="7.5" fill="url(#stepCast)" />

    {/* Terracotta saucer */}
    <path
      d="M27 109 L93 109 L87 116.5 Q60 119.5 33 116.5 Z"
      fill="url(#saucer)"
    />
    <ellipse cx="60" cy="109" rx="33" ry="3.2" fill="#8C492E" opacity="0.55" />

    {/* Pot body */}
    <path
      d="M27 72 L93 72 L85.5 110.5 Q60 114 34.5 110.5 Z"
      fill="url(#potBody)"
    />
    {/* Soft ambient lip underside shadow */}
    <path
      d="M27.5 72 L92.5 72 L91.8 76 Q60 79.5 28.2 76 Z"
      fill="#662F1A"
      opacity="0.34"
    />

    {/* Pot rim */}
    <path
      d="M23.5 60 Q60 56 96.5 60 L95 72.5 Q60 76 25 72.5 Z"
      fill="url(#potRim)"
    />
    <ellipse cx="60" cy="60.5" rx="34.5" ry="5" fill="#4B3423" />

    {/* Outer rosette petals */}
    <path d="M60 58 C42 54 24 44 21 37 C34 36 49 43 60 53 Z" fill="url(#leafLight)" />
    <path d="M60 58 C78 54 96 44 99 37 C86 36 71 43 60 53 Z" fill="url(#leafDark)" />
    <path d="M58 58 C40 60 22 57 18 50 C31 46 47 49 58 55 Z" fill="url(#leafMid)" />
    <path d="M62 58 C80 60 98 57 102 50 C89 46 73 49 62 55 Z" fill="url(#leafDark)" />

    {/* Mid-layer rosette petals */}
    <path d="M60 54 C46 44 37 26 39 17 C49 23 56 36 60 50 Z" fill="url(#leafLight)" />
    <path d="M60 54 C74 44 83 26 81 17 C71 23 64 36 60 50 Z" fill="url(#leafMid)" />
    <path d="M58 56 C44 48 28 36 28 28 C39 30 50 40 58 52 Z" fill="url(#leafLight)" />
    <path d="M62 56 C76 48 92 36 92 28 C81 30 70 40 62 52 Z" fill="url(#leafDark)" />

    {/* Inner crown petals */}
    <path d="M60 52 C53 40 49 23 54 13 C60 22 61 36 60 50 Z" fill="url(#leafLight)" />
    <path d="M60 52 C67 40 71 23 66 13 C60 22 59 36 60 50 Z" fill="url(#leafMid)" />
    <path d="M60 54 C50 49 41 39 42 32 C50 35 56 43 60 52 Z" fill="#9BB083" />
    <path d="M60 54 C70 49 79 39 78 32 C70 35 64 43 60 52 Z" fill="#6F825A" />

    {/* Subtle upper-left specular tip accents */}
    <path d="M39 19 C43 24 46 31 48 37" stroke="#C5D2B2" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
    <path d="M23 39 C30 41 37 44 44 48" stroke="#C5D2B2" strokeWidth="1.1" strokeLinecap="round" opacity="0.45" />
  </svg>
);

/** Minimal cream ceramic stoneware bud vase with delicate olive-sage sprig seated on the right dais step */
export const CeramicBudVaseSVG: React.FC<{
  className?: string;
  style?: React.CSSProperties;
}> = ({ className = '', style }) => (
  <svg
    viewBox="0 0 130 175"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="vaseBody" x1="34" y1="108" x2="90" y2="164" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5EEE4" />
        <stop offset="38%" stopColor="#E9DFCF" />
        <stop offset="78%" stopColor="#D3C4AF" />
        <stop offset="100%" stopColor="#BFAEA0" />
      </linearGradient>
      <radialGradient id="vaseShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#5C4028" stopOpacity="0.28" />
        <stop offset="70%" stopColor="#5C4028" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#5C4028" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="oliveLeaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8C9E76" />
        <stop offset="100%" stopColor="#5A6C48" />
      </linearGradient>
      <linearGradient id="oliveLeafSoft" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#A4B28E" />
        <stop offset="100%" stopColor="#72845E" />
      </linearGradient>
    </defs>

    {/* Subtle wall shadow cast rightward by the sprig */}
    <g opacity="0.16" transform="translate(22, 10)" fill="#6E5238">
      <path d="M58 110 C55 76 62 46 74 20" stroke="#6E5238" strokeWidth="1.5" fill="none" />
      <ellipse cx="47" cy="68" rx="9" ry="4" transform="rotate(-38 47 68)" />
      <ellipse cx="72" cy="56" rx="10" ry="4" transform="rotate(28 72 56)" />
      <ellipse cx="64" cy="36" rx="9" ry="3.8" transform="rotate(-24 64 36)" />
      <ellipse cx="83" cy="32" rx="8" ry="3.5" transform="rotate(34 83 32)" />
    </g>

    {/* Dais cast shadow */}
    <ellipse cx="72" cy="164" rx="34" ry="6.5" fill="url(#vaseShadow)" />

    {/* Olive-sage stems */}
    <path d="M58 110 C54 84 44 58 31 37" stroke="#5F6D4D" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M60 110 C60 76 65 44 76 16" stroke="#566544" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M63 110 C71 86 84 65 98 46" stroke="#677554" strokeWidth="1.6" strokeLinecap="round" />

    {/* Left sprig leaves */}
    <path d="M47 72 C35 68 25 60 22 52 C33 52 42 59 47 72 Z" fill="url(#oliveLeafSoft)" />
    <path d="M45 66 C48 54 45 43 39 36 C36 47 38 58 45 66 Z" fill="url(#oliveLeaf)" />
    <path d="M36 47 C24 44 16 37 14 29 C25 30 32 36 36 47 Z" fill="url(#oliveLeafSoft)" />
    <path d="M33 41 C37 31 36 22 30 16 C27 25 28 34 33 41 Z" fill="url(#oliveLeaf)" />
    <path d="M52 86 C40 82 32 76 30 70 C40 71 47 76 52 86 Z" fill="url(#oliveLeaf)" />

    {/* Center tall sprig leaves */}
    <path d="M62 84 C73 79 81 71 83 62 C72 64 65 71 62 84 Z" fill="url(#oliveLeaf)" />
    <path d="M63 64 C52 57 46 47 46 38 C56 42 61 52 63 64 Z" fill="url(#oliveLeafSoft)" />
    <path d="M66 56 C78 51 87 43 90 34 C78 36 70 44 66 56 Z" fill="url(#oliveLeaf)" />
    <path d="M70 38 C60 31 55 21 57 12 C65 18 69 27 70 38 Z" fill="url(#oliveLeafSoft)" />
    <path d="M72 30 C84 26 92 20 96 12 C84 14 76 20 72 30 Z" fill="url(#oliveLeaf)" />
    <path d="M75 18 C75 11 78 6 82 3 C83 9 80 15 75 18 Z" fill="url(#oliveLeafSoft)" />

    {/* Right sprig leaves */}
    <path d="M76 80 C88 78 97 73 102 66 C90 66 82 71 76 80 Z" fill="url(#oliveLeaf)" />
    <path d="M84 67 C89 55 95 47 104 42 C99 54 93 62 84 67 Z" fill="url(#oliveLeafSoft)" />
    <path d="M90 58 C101 56 109 50 113 43 C102 44 95 50 90 58 Z" fill="url(#oliveLeaf)" />

    {/* Minimal matte stoneware ceramic bud vase */}
    <path
      d="M52 104 L68 104 C68 112 71 118 76 124 C84 134 86 149 77 161 Q60 167 43 161 C34 149 36 134 44 124 C49 118 52 112 52 104 Z"
      fill="url(#vaseBody)"
    />
    {/* Rim mouth */}
    <ellipse cx="60" cy="104" rx="8.5" ry="2.2" fill="#E6DAC9" />
    <ellipse cx="60" cy="104.2" rx="6.2" ry="1.3" fill="#6E5A47" opacity="0.55" />
    {/* Subtle vertical sun highlight */}
    <path
      d="M46 130 C42 140 42 150 47 157"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinecap="round"
      opacity="0.42"
    />
  </svg>
);
