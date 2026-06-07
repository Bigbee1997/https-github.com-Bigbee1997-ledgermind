import { SVGProps } from 'react';

export default function LedgerMindLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Pixel Scatter Left (Navy Blue) */}
      <rect x="25" y="65" width="8" height="8" rx="1.5" fill="#002B6D" />
      <rect x="35" y="55" width="6" height="6" rx="1" fill="#002B6D" />
      <rect x="38" y="70" width="7" height="7" rx="1.5" fill="#002B6D" />
      <rect x="28" y="80" width="9" height="9" rx="1.5" fill="#002B6D" />
      <rect x="42" y="85" width="5" height="5" rx="1" fill="#002B6D" />
      <rect x="48" y="75" width="8" height="8" rx="1.5" fill="#002B6D" />
      <rect x="32" y="95" width="6" height="6" rx="1" fill="#002B6D" />
      <rect x="45" y="102" width="7" height="7" rx="1.5" fill="#002B6D" />
      
      {/* Circuit Nodes Right (Vibrant Green) */}
      {/* Top Node */}
      <path d="M 148 65 L 165 52 L 165 42" stroke="#009B54" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="165" cy="40" r="4.5" fill="#009B54" />

      {/* Middle Node */}
      <path d="M 152 80 L 172 78 L 182 84 L 190 84" stroke="#009B54" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="192" cy="84" r="4.5" fill="#009B54" />

      {/* Bottom Node */}
      <path d="M 148 95 L 165 102 L 180 102" stroke="#009B54" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="182" cy="102" r="4.5" fill="#009B54" />

      {/* Shield Outline Left Half (Deep Navy Blue) */}
      <path
        d="M 100 22 C 85 22, 60 30, 60 55 C 60 85, 80 105, 100 120"
        stroke="#002B6D"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Shield Outline Right Half (Vibrant Green) */}
      <path
        d="M 100 22 C 115 22, 140 30, 140 55 C 140 85, 120 105, 100 120"
        stroke="#009B54"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Scales of Justice in the center (Dark Charcoal Slate) */}
      {/* Support Beam */}
      <path d="M 76 56 Q 100 48 124 56" stroke="#001534" strokeWidth="3" strokeLinecap="round" fill="none" />
      
      {/* Center Pillar */}
      <path d="M 100 42 L 100 82" stroke="#001534" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M 92 82 L 108 82" stroke="#001534" strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="42" r="3" fill="#001534" />

      {/* Left Pan */}
      <path d="M 76 56 L 68 76 L 84 76 Z" stroke="#001534" strokeWidth="2" strokeLinejoin="round" fill="none" />
      <path d="M 64 76 Q 76 86 88 76" stroke="#001534" strokeWidth="2.5" strokeLinecap="round" fill="#001534" />
      
      {/* Right Pan */}
      <path d="M 124 56 L 116 76 L 132 76 Z" stroke="#001534" strokeWidth="2" strokeLinejoin="round" fill="none" />
      <path d="M 112 76 Q 124 86 136 76" stroke="#001534" strokeWidth="2.5" strokeLinecap="round" fill="#001534" />

      {/* Split Open Book at the bottom */}
      {/* Left Book Page (Deep Navy Blue background) */}
      <path
        d="M 100 115 C 80 105, 68 108, 68 112 L 68 142 C 68 138, 80 135, 100 145 Z"
        fill="#002B6D"
        stroke="#002B6D"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Left Page Writing Lines */}
      <line x1="76" y1="118" x2="92" y2="124" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="76" y1="126" x2="92" y2="132" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="78" y1="134" x2="92" y2="140" stroke="white" strokeWidth="2.5" strokeLinecap="round" />

      {/* Right Book Page (Vibrant Green background) */}
      <path
        d="M 100 115 C 120 105, 132 108, 132 112 L 132 142 C 132 138, 120 135, 100 145 Z"
        fill="#009B54"
        stroke="#009B54"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right Page Bar Charts */}
      {/* Bar 1 */}
      <rect x="110" y="124" width="4.5" height="12" fill="white" rx="0.5" />
      {/* Bar 2 */}
      <rect x="118" y="118" width="4.5" height="18" fill="white" rx="0.5" />
      {/* Bar 3 */}
      <rect x="126" y="128" width="4.5" height="8" fill="white" rx="0.5" />
    </svg>
  );
}
