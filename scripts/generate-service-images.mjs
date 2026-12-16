import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "public", "images", "services-source");
const OUT_DIR = path.join(ROOT, "public", "images", "services");

function wrapSvg(width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="${width}" y2="${height}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#EAF0FB"/>
      <stop offset="65%" stop-color="#F2F6FD"/>
      <stop offset="100%" stop-color="#F6F8FD"/>
    </linearGradient>
    <radialGradient id="glow-blue" cx="55%" cy="38%" r="42%">
      <stop offset="0%" stop-color="#C7D7F6" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#EAF0FB" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="grad-blue" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4A84D6"/>
      <stop offset="100%" stop-color="#2F66B0"/>
    </linearGradient>
    <linearGradient id="grad-lavender" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D8DCF8"/>
      <stop offset="100%" stop-color="#A8B4EC"/>
    </linearGradient>
    <linearGradient id="grad-periwinkle" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E7EEFC"/>
      <stop offset="100%" stop-color="#C2D2F4"/>
    </linearGradient>
    <linearGradient id="grad-navy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1D2A4A"/>
      <stop offset="100%" stop-color="#0F1629"/>
    </linearGradient>
    <linearGradient id="grad-white" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#F4F7FC"/>
    </linearGradient>
    <filter id="soft-shadow" x="-15%" y="-15%" width="130%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#0F1629" flood-opacity="0.09"/>
    </filter>
    <filter id="light-shadow" x="-15%" y="-15%" width="130%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#2F66B0" flood-opacity="0.10"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect width="${width}" height="${height}" fill="url(#glow-blue)"/>
  ${body}
  <!-- Calm fade across bottom 28% so overlapping white text cards stay clean -->
  <linearGradient id="bottom-calm" x1="0" y1="${Math.round(height * 0.68)}" x2="0" y2="${height}" gradientUnits="userSpaceOnUse">
    <stop offset="0%" stop-color="#F6F8FD" stop-opacity="0"/>
    <stop offset="100%" stop-color="#F6F8FD" stop-opacity="0.92"/>
  </linearGradient>
  <rect x="0" y="${Math.round(height * 0.68)}" width="${width}" height="${Math.round(height * 0.32)}" fill="url(#bottom-calm)"/>
</svg>`;
}

const ILLUSTRATIONS = {
  // 1. website-development: three overlapping rounded rectangles stacked in layers + < / > brackets + 1 coral dot
  "website-development": wrapSvg(
    1600,
    1200,
    `
    <!-- Back lavender window -->
    <g filter="url(#light-shadow)">
      <rect x="420" y="160" width="600" height="410" rx="28" fill="url(#grad-lavender)"/>
      <rect x="420" y="160" width="600" height="54" rx="28" fill="#B5C0F0" opacity="0.6"/>
    </g>
    <!-- Middle blue window -->
    <g filter="url(#soft-shadow)">
      <rect x="490" y="235" width="620" height="430" rx="28" fill="url(#grad-blue)"/>
      <rect x="490" y="235" width="620" height="56" rx="28" fill="#235396" opacity="0.45"/>
      <rect x="536" y="330" width="320" height="110" rx="18" fill="#FFFFFF" opacity="0.22"/>
      <rect x="536" y="466" width="160" height="120" rx="16" fill="#FFFFFF" opacity="0.16"/>
      <rect x="716" y="466" width="160" height="120" rx="16" fill="#FFFFFF" opacity="0.16"/>
    </g>
    <!-- Front white window -->
    <g filter="url(#soft-shadow)">
      <rect x="560" y="310" width="630" height="440" rx="28" fill="url(#grad-white)" stroke="#DCE5F5" stroke-width="2"/>
      <!-- Top bar -->
      <path d="M560 338C560 322.536 572.536 310 588 310H1162C1177.46 310 1190 322.536 1190 338V368H560V338Z" fill="#EDF2FB"/>
      <!-- Three dots on front bar: one coral dot, two periwinkle -->
      <circle cx="604" cy="339" r="9" fill="#E8694A"/>
      <circle cx="634" cy="339" r="9" fill="#C4D3F0"/>
      <circle cx="664" cy="339" r="9" fill="#C4D3F0"/>
      <!-- Abstract layout blocks -->
      <rect x="606" y="408" width="538" height="136" rx="20" fill="url(#grad-periwinkle)"/>
      <rect x="638" y="446" width="240" height="22" rx="11" fill="#2F66B0" opacity="0.85"/>
      <rect x="638" y="484" width="160" height="16" rx="8" fill="#2F66B0" opacity="0.35"/>
      <rect x="606" y="572" width="166" height="130" rx="18" fill="#F1F5FC" stroke="#E1E9F7" stroke-width="2"/>
      <rect x="792" y="572" width="166" height="130" rx="18" fill="#F1F5FC" stroke="#E1E9F7" stroke-width="2"/>
      <rect x="978" y="572" width="166" height="130" rx="18" fill="#F1F5FC" stroke="#E1E9F7" stroke-width="2"/>
    </g>
    <!-- Soft angle bracket shapes < / > in navy on the right -->
    <g stroke="#0F1629" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" filter="url(#light-shadow)">
      <path d="M1260 400 L1215 445 L1260 490"/>
      <path d="M1308 388 L1284 502"/>
      <path d="M1334 400 L1379 445 L1334 490"/>
    </g>
    `
  ),

  // 2. mobile-app-development: two tall rounded phone silhouettes + 3 floating app tiles (1 coral)
  "mobile-app-development": wrapSvg(
    1600,
    1200,
    `
    <!-- Back lavender phone silhouette tilted -->
    <g transform="rotate(-11 690 470)" filter="url(#light-shadow)">
      <rect x="520" y="170" width="330" height="600" rx="44" fill="url(#grad-lavender)"/>
      <rect x="556" y="230" width="258" height="72" rx="18" fill="#FFFFFF" opacity="0.45"/>
      <circle cx="620" cy="368" r="34" fill="#FFFFFF" opacity="0.55"/>
      <rect x="674" y="346" width="130" height="16" rx="8" fill="#FFFFFF" opacity="0.55"/>
      <rect x="674" y="374" width="90" height="14" rx="7" fill="#FFFFFF" opacity="0.4"/>
      <rect x="556" y="446" width="258" height="20" rx="10" fill="#FFFFFF" opacity="0.4"/>
      <rect x="556" y="486" width="200" height="20" rx="10" fill="#FFFFFF" opacity="0.35"/>
    </g>
    <!-- Front brand blue phone silhouette -->
    <g transform="rotate(6 860 480)" filter="url(#soft-shadow)">
      <rect x="700" y="180" width="340" height="620" rx="46" fill="url(#grad-blue)" stroke="#6EA1E5" stroke-width="2"/>
      <rect x="815" y="208" width="110" height="14" rx="7" fill="#0F1629" opacity="0.35"/>
      <rect x="738" y="254" width="264" height="92" rx="22" fill="#FFFFFF" opacity="0.92"/>
      <circle cx="792" cy="300" r="24" fill="url(#grad-periwinkle)"/>
      <rect x="832" y="284" width="136" height="14" rx="7" fill="#2F66B0"/>
      <rect x="832" y="308" width="96" height="12" rx="6" fill="#A8B4EC"/>
      <rect x="738" y="374" width="264" height="140" rx="22" fill="#FFFFFF" opacity="0.22"/>
      <circle cx="870" cy="444" r="42" fill="#FFFFFF" opacity="0.35"/>
      <rect x="738" y="542" width="264" height="24" rx="12" fill="#FFFFFF" opacity="0.82"/>
      <rect x="738" y="584" width="190" height="20" rx="10" fill="#FFFFFF" opacity="0.5"/>
    </g>
    <!-- Three small rounded-square app tiles floating at upper right; 1 coral -->
    <g filter="url(#light-shadow)">
      <rect x="1095" y="210" width="84" height="84" rx="22" fill="url(#grad-white)" stroke="#DCE5F5" stroke-width="2"/>
      <circle cx="1137" cy="252" r="18" fill="#2F66B0"/>
      <rect x="1196" y="264" width="76" height="76" rx="20" fill="#E8694A"/>
      <circle cx="1234" cy="302" r="14" fill="#FFFFFF" opacity="0.9"/>
      <rect x="1116" y="328" width="78" height="78" rx="20" fill="url(#grad-navy)"/>
      <rect x="1138" y="350" width="34" height="34" rx="9" fill="#A8B4EC"/>
    </g>
    `
  ),

  // 3. custom-software: 4 rounded cubes connected by thin lines + soft gear outline + 1 coral connector dot
  "custom-software": wrapSvg(
    1600,
    1200,
    `
    <!-- Soft gear outline behind grid -->
    <g transform="translate(820 440)" stroke="#B8C7E8" stroke-width="18" opacity="0.55">
      <circle cx="0" cy="0" r="185"/>
      <circle cx="0" cy="0" r="110"/>
      <path d="M0 -225 V-185 M0 185 V225 M-225 0 H-185 M185 0 H225 M-159 -159 L-131 -131 M131 131 L159 159 M159 -159 L131 -131 M-131 131 L-159 159" stroke-linecap="round"/>
    </g>
    <!-- Connecting lines -->
    <g stroke="#2F66B0" stroke-width="5" stroke-linecap="round" opacity="0.5">
      <line x1="650" y1="310" x2="970" y2="310"/>
      <line x1="650" y1="590" x2="970" y2="590"/>
      <line x1="650" y1="310" x2="650" y2="590"/>
      <line x1="970" y1="310" x2="970" y2="590"/>
    </g>
    <!-- 4 rounded cubes: brand blue, navy, white, lavender -->
    <g filter="url(#soft-shadow)">
      <rect x="540" y="200" width="220" height="220" rx="36" fill="url(#grad-blue)"/>
      <rect x="585" y="255" width="130" height="24" rx="12" fill="#FFFFFF" opacity="0.85"/>
      <rect x="585" y="298" width="90" height="18" rx="9" fill="#FFFFFF" opacity="0.45"/>

      <rect x="860" y="200" width="220" height="220" rx="36" fill="url(#grad-white)" stroke="#DCE5F5" stroke-width="2"/>
      <circle cx="970" cy="310" r="46" fill="url(#grad-periwinkle)"/>

      <rect x="540" y="480" width="220" height="220" rx="36" fill="url(#grad-lavender)"/>
      <rect x="590" y="540" width="120" height="100" rx="20" fill="#FFFFFF" opacity="0.6"/>

      <rect x="860" y="480" width="220" height="220" rx="36" fill="url(#grad-navy)"/>
      <rect x="910" y="535" width="120" height="24" rx="12" fill="#4A84D6"/>
      <rect x="910" y="578" width="84" height="18" rx="9" fill="#FFFFFF" opacity="0.4"/>
    </g>
    <!-- ONE coral connector dot -->
    <circle cx="810" cy="450" r="20" fill="#E8694A" filter="url(#light-shadow)"/>
    <circle cx="810" cy="450" r="7" fill="#FFFFFF"/>
    `
  ),

  // 4. ui-ux-design: smooth bezier curve with anchor points over layered wireframe rectangles + 3 circles + 1 coral end circle
  "ui-ux-design": wrapSvg(
    1600,
    1200,
    `
    <!-- Layered wireframe rectangles in light blue -->
    <g filter="url(#light-shadow)">
      <rect x="420" y="200" width="540" height="440" rx="32" fill="url(#grad-periwinkle)"/>
      <rect x="540" y="255" width="590" height="450" rx="32" fill="url(#grad-white)" stroke="#DCE5F5" stroke-width="2"/>
      <rect x="586" y="305" width="150" height="350" rx="18" fill="#EEF3FC"/>
      <rect x="762" y="305" width="320" height="160" rx="20" fill="url(#grad-lavender)" opacity="0.65"/>
      <rect x="762" y="488" width="150" height="167" rx="20" fill="#EEF3FC"/>
      <rect x="932" y="488" width="150" height="167" rx="20" fill="#EEF3FC"/>
    </g>
    <!-- Smooth bezier curve with anchor points and handles in navy -->
    <path d="M470 590 C 620 260, 880 650, 1145 290" stroke="#0F1629" stroke-width="10" stroke-linecap="round"/>
    <line x1="470" y1="590" x2="635" y2="330" stroke="#2F66B0" stroke-width="4" stroke-dasharray="10 10"/>
    <line x1="940" y1="520" x2="1145" y2="290" stroke="#2F66B0" stroke-width="4" stroke-dasharray="10 10"/>
    <rect x="454" y="574" width="32" height="32" rx="8" fill="#0F1629"/>
    <circle cx="635" cy="330" r="14" fill="#FFFFFF" stroke="#0F1629" stroke-width="6"/>
    <circle cx="940" cy="520" r="14" fill="#FFFFFF" stroke="#0F1629" stroke-width="6"/>
    <!-- One small coral circle at the end of the curve -->
    <circle cx="1145" cy="290" r="20" fill="#E8694A" filter="url(#light-shadow)"/>
    <!-- Row of three colour circles (navy, blue, lavender) -->
    <g filter="url(#light-shadow)">
      <circle cx="1090" cy="640" r="30" fill="#0F1629"/>
      <circle cx="1170" cy="640" r="30" fill="#2F66B0"/>
      <circle cx="1250" cy="640" r="30" fill="url(#grad-lavender)"/>
    </g>
    `
  ),

  // 5. seo-growth: 5 rising rounded bars + upward ribbon arrow with coral tip + circle-ring magnifier upper left
  "seo-growth": wrapSvg(
    1600,
    1200,
    `
    <!-- Magnifier ring at upper left -->
    <g filter="url(#light-shadow)">
      <circle cx="465" cy="310" r="88" fill="#FFFFFF" fill-opacity="0.65" stroke="#0F1629" stroke-width="18"/>
      <line x1="528" y1="373" x2="600" y2="445" stroke="#0F1629" stroke-width="20" stroke-linecap="round"/>
    </g>
    <!-- 5 rising rounded bars in blue gradients -->
    <g filter="url(#soft-shadow)">
      <rect x="450" y="570" width="110" height="190" rx="24" fill="url(#grad-lavender)"/>
      <rect x="590" y="505" width="110" height="255" rx="24" fill="url(#grad-periwinkle)"/>
      <rect x="730" y="420" width="110" height="340" rx="24" fill="#6BA0E5"/>
      <rect x="870" y="330" width="110" height="430" rx="24" fill="url(#grad-blue)"/>
      <rect x="1010" y="235" width="110" height="525" rx="24" fill="url(#grad-navy)"/>
    </g>
    <!-- Smooth upward ribbon arrow with coral tip -->
    <path d="M470 490 Q 740 420 1165 185" stroke="#2F66B0" stroke-width="16" stroke-linecap="round" fill="none" filter="url(#light-shadow)"/>
    <path d="M1110 175 L1182 176 L1145 238 Z" fill="#E8694A"/>
    `
  ),

  // 6. shopify-ecommerce: rounded shopping bag in blue with lavender handle + 2 stacked package boxes + curved path + coral price-tag circle
  "shopify-ecommerce": wrapSvg(
    1600,
    1200,
    `
    <!-- Thin curved checkout route in navy leading into bag -->
    <path d="M360 660 C 460 560, 520 690, 650 560" stroke="#0F1629" stroke-width="8" stroke-linecap="round" stroke-dasharray="14 14"/>
    <!-- Stacked package boxes beside bag -->
    <g filter="url(#light-shadow)">
      <rect x="430" y="520" width="180" height="175" rx="26" fill="url(#grad-white)" stroke="#DCE5F5" stroke-width="2"/>
      <rect x="498" y="520" width="44" height="72" rx="8" fill="url(#grad-periwinkle)"/>
      <rect x="470" y="385" width="135" height="135" rx="24" fill="url(#grad-lavender)"/>
      <rect x="520" y="385" width="35" height="54" rx="6" fill="#FFFFFF" opacity="0.65"/>
    </g>
    <!-- Rounded shopping bag in brand blue with lavender handle -->
    <path d="M780 310 C 780 190, 1020 190, 1020 310" stroke="url(#grad-lavender)" stroke-width="26" stroke-linecap="round" fill="none"/>
    <g filter="url(#soft-shadow)">
      <rect x="670" y="295" width="460" height="450" rx="48" fill="url(#grad-blue)"/>
      <rect x="670" y="295" width="460" height="110" rx="48" fill="#4A84D6" opacity="0.5"/>
      <circle cx="780" cy="365" r="14" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="1020" cy="365" r="14" fill="#FFFFFF" opacity="0.85"/>
      <rect x="755" y="485" width="290" height="36" rx="18" fill="#FFFFFF" opacity="0.22"/>
      <rect x="755" y="545" width="190" height="28" rx="14" fill="#FFFFFF" opacity="0.16"/>
    </g>
    <!-- One coral price-tag circle on the bag -->
    <circle cx="1045" cy="490" r="36" fill="#E8694A" filter="url(#light-shadow)"/>
    <circle cx="1045" cy="490" r="11" fill="#FFFFFF"/>
    `
  ),

  // 7. ai-automation: soft rounded-square chip in center + ring of nodes + curved lines to 3 circles + gear outline + 1 coral spark at chip centre
  "ai-automation": wrapSvg(
    1600,
    1200,
    `
    <!-- Gentle gear outline behind -->
    <g transform="translate(800 445)" stroke="#C2D2F4" stroke-width="16" opacity="0.6">
      <circle cx="0" cy="0" r="220"/>
      <path d="M0 -255 V-220 M0 220 V255 M-255 0 H-220 M220 0 H255 M-180 -180 L-156 -156 M156 156 L180 180 M180 -180 L156 -156 M-156 156 L-180 180" stroke-linecap="round"/>
    </g>
    <!-- Curved connector lines to 3 outer circles -->
    <g stroke="#2F66B0" stroke-width="6" stroke-linecap="round" opacity="0.65">
      <path d="M680 390 Q 520 350 450 265"/>
      <path d="M920 390 Q 1080 340 1165 270"/>
      <path d="M915 530 Q 1080 575 1175 630"/>
    </g>
    <g filter="url(#light-shadow)">
      <circle cx="450" cy="265" r="46" fill="url(#grad-lavender)"/>
      <circle cx="1165" cy="270" r="42" fill="url(#grad-white)" stroke="#DCE5F5" stroke-width="2"/>
      <circle cx="1175" cy="630" r="50" fill="url(#grad-periwinkle)"/>
    </g>
    <!-- Center AI chip in blue and navy -->
    <g filter="url(#soft-shadow)">
      <rect x="655" y="300" width="290" height="290" rx="54" fill="url(#grad-navy)"/>
      <rect x="695" y="340" width="210" height="210" rx="38" fill="url(#grad-blue)"/>
    </g>
    <!-- One coral spark at chip centre -->
    <path d="M800 392 L814 431 L853 445 L814 459 L800 498 L786 459 L747 445 L786 431 Z" fill="#E8694A"/>
    `
  ),

  // 8. crm-chatbots: two overlapping rounded chat-bubble shapes + funnel pipeline of 3 stacked bars beneath + 1 coral notification badge dot
  "crm-chatbots": wrapSvg(
    1600,
    1200,
    `
    <!-- Funnel pipeline of 3 stacked rounded bars beneath -->
    <g filter="url(#light-shadow)">
      <rect x="570" y="545" width="460" height="58" rx="29" fill="url(#grad-periwinkle)"/>
      <rect x="630" y="618" width="340" height="54" rx="27" fill="url(#grad-blue)" opacity="0.85"/>
      <rect x="690" y="688" width="220" height="50" rx="25" fill="url(#grad-navy)"/>
    </g>
    <!-- Back lavender chat bubble -->
    <g filter="url(#light-shadow)">
      <rect x="480" y="190" width="410" height="240" rx="48" fill="url(#grad-lavender)"/>
      <path d="M540 420 L515 475 L600 430 Z" fill="#A8B4EC"/>
    </g>
    <!-- Front blue chat bubble with 3 dots -->
    <g filter="url(#soft-shadow)">
      <rect x="680" y="250" width="440" height="255" rx="52" fill="url(#grad-blue)"/>
      <path d="M1040 495 L1085 550 L985 505 Z" fill="#2F66B0"/>
      <circle cx="835" cy="378" r="18" fill="#FFFFFF" opacity="0.92"/>
      <circle cx="900" cy="378" r="18" fill="#FFFFFF" opacity="0.92"/>
      <circle cx="965" cy="378" r="18" fill="#FFFFFF" opacity="0.92"/>
    </g>
    <!-- One coral notification badge dot on front bubble -->
    <circle cx="1100" cy="270" r="32" fill="#E8694A" filter="url(#light-shadow)"/>
    `
  ),

  // 9. cloud-services: smooth layered cloud in blue & white + 3 thin lines flowing down to 2 server blocks & 1 cylinder + 1 coral dot on line
  "cloud-services": wrapSvg(
    1600,
    1200,
    `
    <!-- Three thin data lines -->
    <g stroke="#2F66B0" stroke-width="6" stroke-linecap="round" opacity="0.65">
      <line x1="650" y1="440" x2="650" y2="575"/>
      <line x1="800" y1="440" x2="800" y2="555"/>
      <line x1="965" y1="440" x2="965" y2="575"/>
    </g>
    <!-- One coral dot on middle line -->
    <circle cx="800" cy="500" r="16" fill="#E8694A" filter="url(#light-shadow)"/>
    <!-- Smooth layered cloud in blue and white -->
    <g filter="url(#soft-shadow)">
      <path d="M540 445 H1075 C1155 445 1215 390 1215 318 C1215 252 1165 200 1100 194 C1075 112 998 62 905 62 C805 62 722 126 702 214 C690 210 676 208 662 208 C578 208 510 272 508 352 C466 368 440 404 440 445 Z" fill="url(#grad-blue)" transform="translate(0 70) scale(0.92)" transform-origin="800 300"/>
      <path d="M565 445 H1045 C1115 445 1168 396 1168 332 C1168 274 1125 228 1068 222 C1045 152 978 108 898 108 C812 108 742 164 724 240 C650 240 592 296 592 368 C550 380 526 410 526 445 Z" fill="url(#grad-white)" opacity="0.92" transform="translate(20 65) scale(0.88)" transform-origin="800 320"/>
    </g>
    <!-- Bottom stack: 2 rounded server blocks and 1 database cylinder -->
    <g filter="url(#light-shadow)">
      <!-- Database cylinder left -->
      <rect x="540" y="575" width="180" height="145" rx="32" fill="url(#grad-lavender)"/>
      <ellipse cx="630" cy="595" rx="90" ry="26" fill="#D8DCF8"/>
      <!-- Two server blocks right -->
      <rect x="755" y="555" width="315" height="78" rx="22" fill="url(#grad-navy)"/>
      <circle cx="805" cy="594" r="10" fill="#4A84D6"/>
      <rect x="755" y="648" width="315" height="78" rx="22" fill="url(#grad-blue)"/>
      <circle cx="805" cy="687" r="10" fill="#FFFFFF" opacity="0.85"/>
    </g>
    `
  ),

  // 10. services-overview: Wide 16:9, soft flowing ribbons sweeping left->right, 8 rounded tiles in gentle arc, left 35% calm & empty, 1 coral dot
  "services-overview": wrapSvg(
    1920,
    1080,
    `
    <!-- Soft flowing ribbons sweeping from left-center to right -->
    <path d="M560 760 C 820 520, 1180 680, 1980 260 L 1980 540 C 1340 820, 960 660, 560 880 Z" fill="url(#grad-periwinkle)" opacity="0.65"/>
    <path d="M680 640 C 980 390, 1340 580, 1980 180 L 1980 390 C 1360 680, 1020 500, 680 730 Z" fill="url(#grad-lavender)" opacity="0.55"/>
    <path d="M780 560 C 1100 330, 1460 470, 1980 140" stroke="url(#grad-blue)" stroke-width="14" stroke-linecap="round" opacity="0.45"/>

    <!-- 8 rounded abstract tiles following a gentle arc on the right 65% -->
    <g filter="url(#soft-shadow)">
      <!-- 1. Browser tile -->
      <rect x="770" y="470" width="128" height="128" rx="28" fill="url(#grad-white)"/>
      <rect x="798" y="502" width="72" height="64" rx="12" fill="url(#grad-periwinkle)"/>
      <rect x="798" y="502" width="72" height="18" rx="8" fill="#2F66B0"/>

      <!-- 2. Phone tile -->
      <rect x="920" y="340" width="128" height="128" rx="28" fill="url(#grad-blue)"/>
      <rect x="962" y="366" width="44" height="76" rx="10" fill="#FFFFFF" opacity="0.9"/>

      <!-- 3. Cloud tile -->
      <rect x="1080" y="455" width="128" height="128" rx="28" fill="url(#grad-white)"/>
      <circle cx="1132" cy="522" r="22" fill="#A8B4EC"/>
      <circle cx="1158" cy="516" r="26" fill="#2F66B0"/>

      <!-- 4. Chart tile -->
      <rect x="1235" y="295" width="128" height="128" rx="28" fill="url(#grad-navy)"/>
      <rect x="1268" y="355" width="16" height="34" rx="6" fill="#A8B4EC"/>
      <rect x="1292" y="338" width="16" height="51" rx="6" fill="#4A84D6"/>
      <rect x="1316" y="320" width="16" height="69" rx="6" fill="#FFFFFF"/>

      <!-- 5. Chip tile -->
      <rect x="1395" y="415" width="128" height="128" rx="28" fill="url(#grad-lavender)"/>
      <rect x="1433" y="453" width="52" height="52" rx="14" fill="#0F1629"/>

      <!-- 6. Chat bubble tile -->
      <rect x="1555" y="265" width="128" height="128" rx="28" fill="url(#grad-white)"/>
      <rect x="1587" y="303" width="64" height="46" rx="16" fill="#2F66B0"/>

      <!-- 7. Cart/Bag tile -->
      <rect x="1690" y="415" width="128" height="128" rx="28" fill="url(#grad-blue)"/>
      <rect x="1728" y="458" width="52" height="48" rx="12" fill="#FFFFFF" opacity="0.9"/>

      <!-- 8. Curve tile -->
      <rect x="1535" y="545" width="128" height="128" rx="28" fill="url(#grad-white)"/>
      <path d="M1566 632 C 1588 575, 1612 635, 1634 580" stroke="#0F1629" stroke-width="8" stroke-linecap="round"/>
    </g>

    <!-- One coral accent dot -->
    <circle cx="1352" cy="298" r="20" fill="#E8694A" filter="url(#light-shadow)"/>
    `
  ),
};

async function run() {
  fs.mkdirSync(SRC_DIR, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const [slug, svg] of Object.entries(ILLUSTRATIONS)) {
    const isOverview = slug === "services-overview";
    const width = isOverview ? 1920 : 1600;
    const height = isOverview ? 1080 : 1200;

    const svgPath = path.join(SRC_DIR, `${slug}.svg`);
    const webpPath = path.join(OUT_DIR, `${slug}.webp`);

    fs.writeFileSync(svgPath, svg, "utf8");
    await sharp(Buffer.from(svg))
      .resize(width, height)
      .webp({ quality: 88 })
      .toFile(webpPath);

    const kb = (fs.statSync(webpPath).size / 1024).toFixed(1);
    console.log(`Generated ${slug}.webp -> ${width}x${height} (${kb} KB)`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
