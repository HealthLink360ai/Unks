// Provisional scene illustrations (1600x900). Each scene is split into depth layers
// (`--d`) for parallax. Replace with commissioned renders or photography: keep the
// hotspot coordinates in lib/scenes.ts aligned with the new imagery.

import type { Scene } from "@/lib/scenes";

const C = {
  green: "#1B3A2D",
  greenDeep: "#10241B",
  greenMid: "#2A5140",
  ivory: "#F5F0E8",
  ivory2: "#EDE6D9",
  parch: "#C9B99A",
  gold: "#A8874A",
  goldLight: "#CDB27A",
  burgundy: "#6B1F2A",
  walnut: "#5A3E2B",
  walnutDark: "#3E2A1D",
  walnutLight: "#7A5A40",
  stone: "#DDD6C8",
  brick: "#8C3B2E",
  brickDark: "#6E2C22",
  glow: "#F3D9A4",
  ink: "#0A0A0A",
};

function Layer({ d, children }: { d: number; children: React.ReactNode }) {
  return (
    <g className="layer" style={{ ["--d" as string]: d }}>
      {children}
    </g>
  );
}

function Tin({ x, y, w = 64, h = 84, body, label = true }: { x: number; y: number; w?: number; h?: number; body: string; label?: boolean }) {
  return (
    <g>
      <rect x={x} y={y + 10} width={w} height={h - 10} rx="3" fill={body} />
      <rect x={x - 2} y={y} width={w + 4} height="14" rx="2" fill={C.gold} />
      <rect x={x - 2} y={y + 11} width={w + 4} height="2" fill={C.walnutDark} opacity="0.35" />
      {label && (
        <>
          <rect x={x + 8} y={y + 26} width={w - 16} height={h - 46} fill="none" stroke={C.goldLight} strokeWidth="1" />
          <text x={x + w / 2} y={y + 56} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={w / 4.2} fill={C.goldLight}>
            Unk&apos;s
          </text>
        </>
      )}
    </g>
  );
}

function Floor({ y, color, line }: { y: number; color: string; line: string }) {
  const planks = Array.from({ length: 14 }, (_, i) => i);
  return (
    <g>
      <rect x="0" y={y} width="1600" height={900 - y} fill={color} />
      {planks.map((i) => (
        <line key={i} x1={800 + (i - 7) * 70} y1={y} x2={800 + (i - 7) * 260} y2={900} stroke={line} strokeWidth="1.5" opacity="0.5" />
      ))}
    </g>
  );
}

function Arrival() {
  const upper = [380, 600, 900, 1120];
  return (
    <>
      <defs>
        <linearGradient id="arr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14261F" />
          <stop offset="1" stopColor="#3A4A3A" />
        </linearGradient>
        <pattern id="arr-brick" width="48" height="24" patternUnits="userSpaceOnUse">
          <rect width="48" height="24" fill={C.brick} />
          <path d="M0 12H48M0 24H48M24 0V12M0 12V24M48 12V24" stroke={C.brickDark} strokeWidth="1.5" />
        </pattern>
        <radialGradient id="arr-glow" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor={C.glow} />
          <stop offset="1" stopColor="#C99A55" />
        </radialGradient>
      </defs>
      <Layer d={2}>
        <rect width="1600" height="900" fill="url(#arr-sky)" />
        <rect x="0" y="180" width="560" height="680" fill="#2B2420" />
        {[60, 190, 320, 450].map((x) => (
          <rect key={x} x={x} y="260" width="70" height="120" fill="#3A2E25" />
        ))}
        <rect x="1540" y="140" width="60" height="720" fill="#2E2621" />
      </Layer>
      <Layer d={5}>
        <g transform="translate(260 0)">
        <rect x="300" y="90" width="1000" height="740" fill="url(#arr-brick)" />
        <rect x="280" y="60" width="1040" height="40" fill={C.walnutDark} />
        <rect x="292" y="100" width="1016" height="10" fill={C.walnut} />
        {upper.map((x, i) => (
          <g key={x}>
            <rect x={x - 6} y="150" width="112" height="188" fill={C.stone} />
            <rect x={x} y="156" width="100" height="176" fill={i % 3 === 0 ? C.glow : "#2E3B33"} />
            <path d={`M${x + 50} 156V332M${x} 244H${x + 100}`} stroke={C.stone} strokeWidth="5" />
            <rect x={x - 12} y="338" width="124" height="10" fill={C.stone} />
          </g>
        ))}
        <rect x="350" y="356" width="900" height="72" fill={C.green} />
        <rect x="358" y="364" width="884" height="56" fill="none" stroke={C.gold} strokeWidth="2" />
        <text x="800" y="408" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="44" fill={C.goldLight} letterSpacing="3">
          Unk&apos;s
        </text>
        <rect x="350" y="428" width="900" height="400" fill={C.green} />
        {/* left window: the Market */}
        <rect x="380" y="450" width="250" height="310" fill="url(#arr-glow)" />
        <rect x="380" y="450" width="250" height="310" fill="none" stroke={C.greenDeep} strokeWidth="6" />
        <rect x="396" y="690" width="218" height="8" fill={C.walnut} />
        <Tin x={420} y={604} w={52} h={86} body={C.green} label={false} />
        <Tin x={482} y={604} w={52} h={86} body={C.burgundy} label={false} />
        <Tin x={544} y={604} w={52} h={86} body={C.green} label={false} />
        <text x="505" y="736" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="20" fill={C.green}>
          The Morning Ritual
        </text>
        {/* right window: restoration */}
        <rect x="970" y="450" width="250" height="310" fill="#D9C39B" />
        <rect x="1000" y="490" width="150" height="110" fill={C.ivory} stroke={C.walnut} strokeWidth="4" />
        <path d="M1015 580h120M1015 560h80M1030 505v90M1080 505v70M1015 525h110" stroke={C.green} strokeWidth="2" opacity="0.6" />
        <path d="M1170 760l30-220M1200 760l20-220M1176 700h34M1182 640h30M1188 580h28" stroke={C.walnut} strokeWidth="5" />
        <text x="1080" y="736" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="20" fill={C.walnutDark}>
          Building Unk&apos;s
        </text>
        <rect x="970" y="450" width="250" height="310" fill="none" stroke={C.greenDeep} strokeWidth="6" />
        {/* door */}
        <path d="M700 520 Q800 440 900 520 V820 H700 Z" fill={C.glow} />
        <path d="M700 520 Q800 440 900 520" fill="none" stroke={C.gold} strokeWidth="4" />
        <rect x="706" y="522" width="80" height="298" fill={C.greenMid} transform="skewY(-4) translate(0 50)" opacity="0.95" />
        <rect x="814" y="522" width="80" height="298" fill={C.greenMid} transform="skewY(4) translate(0 -56)" opacity="0.95" />
        <circle cx="776" cy="690" r="5" fill={C.goldLight} />
        <circle cx="824" cy="690" r="5" fill={C.goldLight} />
        <rect x="680" y="820" width="240" height="14" fill={C.stone} />
        <rect x="660" y="834" width="280" height="14" fill="#C8C0B0" />
        </g>
      </Layer>
      <Layer d={8}>
        <rect x="0" y="846" width="1600" height="54" fill="#5A574F" />
        {[500, 1560].map((x) => (
          <g key={x}>
            <rect x={x - 5} y="520" width="10" height="330" fill={C.ink} />
            <path d={`M${x - 22} 520h44l-8-56h-28z`} fill={C.ink} />
            <rect x={x - 14} y="474" width="28" height="40" fill={C.glow} opacity="0.95" />
          </g>
        ))}
        <g transform="translate(260 0)">
          <path d="M640 834h50l-8-60h-34z" fill={C.walnut} />
          <circle cx="665" cy="760" r="34" fill={C.greenMid} />
          <path d="M910 834h50l-8-60h-34z" fill={C.walnut} />
          <circle cx="935" cy="760" r="34" fill={C.greenMid} />
        </g>
      </Layer>
    </>
  );
}

function ArchDoor({ cx, inside, sign }: { cx: number; inside: React.ReactNode; sign: string }) {
  const w = 190;
  const x = cx - w / 2;
  return (
    <g>
      <text x={cx} y="282" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="26" fill={C.green}>
        {sign}
      </text>
      <path d={`M${x} 640 V390 Q${cx} 300 ${x + w} 390 V640 Z`} fill={C.walnutDark} />
      <g clipPath={`url(#wh-clip-${cx})`}>{inside}</g>
      <clipPath id={`wh-clip-${cx}`}>
        <path d={`M${x + 10} 640 V394 Q${cx} 314 ${x + w - 10} 394 V640 Z`} />
      </clipPath>
      <path d={`M${x} 640 V390 Q${cx} 300 ${x + w} 390 V640`} fill="none" stroke={C.ivory} strokeWidth="10" />
    </g>
  );
}

function Welcome() {
  return (
    <>
      <Layer d={2}>
        <rect width="1600" height="700" fill={C.ivory2} />
        <rect x="0" y="0" width="1600" height="40" fill={C.ivory} />
        <rect x="0" y="40" width="1600" height="8" fill={C.parch} />
        <rect x="0" y="540" width="1600" height="160" fill={C.green} />
        <rect x="0" y="536" width="1600" height="8" fill={C.walnut} />
        {[90, 400, 700, 900, 1200, 1510].map((x) => (
          <rect key={x} x={x - 60} y="566" width="120" height="110" fill="none" stroke={C.greenMid} strokeWidth="3" />
        ))}
        <ArchDoor cx={232} sign="Eat." inside={<><rect x="130" y="300" width="210" height="340" fill={C.glow} /><rect x="150" y="470" width="170" height="10" fill={C.walnut} /><rect x="170" y="440" width="28" height="30" fill={C.green} /><rect x="206" y="440" width="28" height="30" fill={C.burgundy} /></>} />
        <ArchDoor cx={560} sign="Heal." inside={<><rect x="460" y="300" width="210" height="340" fill="#DDE3C8" /><circle cx="520" cy="520" r="60" fill="#7E9A6E" /><circle cx="600" cy="560" r="50" fill="#5E7E55" /></>} />
        <ArchDoor cx={1040} sign="Play." inside={<><rect x="940" y="300" width="210" height="340" fill={C.walnut} /><rect x="960" y="380" width="170" height="160" fill={C.walnutLight} /><circle cx="1045" cy="600" r="18" fill={C.goldLight} /></>} />
        <ArchDoor cx={1368} sign="The Market" inside={<><rect x="1270" y="300" width="210" height="340" fill={C.ivory} />{[420, 500, 580].map((y) => <rect key={y} x="1290" y={y} width="160" height="6" fill={C.walnut} />)}<rect x="1300" y="388" width="24" height="32" fill={C.green} /><rect x="1330" y="388" width="24" height="32" fill={C.burgundy} /><rect x="1380" y="468" width="40" height="32" fill={C.green} /></>} />
        <rect x="690" y="168" width="220" height="150" fill={C.walnut} />
        <rect x="702" y="180" width="196" height="126" fill={C.ivory} />
        <path d="M720 290h160M720 270h90M760 196v94M830 196v70M720 220h140" stroke={C.green} strokeWidth="2" opacity="0.7" />
        <text x="800" y="160" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="20" fill={C.walnut}>
          Building Unk&apos;s
        </text>
      </Layer>
      <Layer d={5}>
        <Floor y={700} color={C.walnut} line={C.walnutDark} />
        <path d="M700 700 L900 700 L1060 900 L540 900 Z" fill={C.burgundy} opacity="0.85" />
        <path d="M716 708 L884 708 L1030 892 L570 892 Z" fill="none" stroke={C.goldLight} strokeWidth="2" opacity="0.6" />
      </Layer>
      <Layer d={9}>
        <rect x="630" y="588" width="340" height="18" fill={C.walnutDark} />
        <rect x="648" y="606" width="14" height="110" fill={C.walnutDark} />
        <rect x="938" y="606" width="14" height="110" fill={C.walnutDark} />
        <rect x="660" y="610" width="280" height="10" fill={C.walnut} />
        <path d="M700 588 l-8-70 h36 l-8 70 z" fill={C.ivory} stroke={C.parch} />
        {[[690, 500, "#B33A3A"], [720, 488, C.goldLight], [706, 470, C.ivory], [736, 506, "#B33A3A"], [676, 482, C.greenMid]].map(([x, y, f], i) => (
          <circle key={i} cx={x as number} cy={y as number} r="16" fill={f as string} />
        ))}
        <rect x="772" y="566" width="62" height="22" fill={C.ivory} transform="rotate(-6 800 577)" />
        <path d="M772 566 l31 12 31-12" fill="none" stroke={C.parch} transform="rotate(-6 800 577)" />
        <circle cx="803" cy="578" r="4" fill={C.burgundy} />
        <rect x="886" y="520" width="8" height="68" fill={C.gold} />
        <path d="M860 520 h60 l-12 -40 h-36 z" fill={C.ivory} />
      </Layer>
    </>
  );
}

function Eat() {
  return (
    <>
      <defs>
        <pattern id="eat-tile" width="40" height="20" patternUnits="userSpaceOnUse">
          <rect width="40" height="20" fill={C.ivory} />
          <path d="M0 20H40M20 0V10M0 10H40M0 10V20" stroke={C.parch} strokeWidth="1" />
        </pattern>
      </defs>
      <Layer d={2}>
        <rect width="860" height="700" fill="url(#eat-tile)" />
        <rect x="860" width="740" height="700" fill={C.green} />
        <rect x="860" y="460" width="740" height="240" fill={C.greenDeep} />
        <rect x="852" y="0" width="16" height="700" fill={C.walnut} />
        <rect x="200" y="238" width="340" height="12" fill={C.walnut} />
        {[230, 280, 330, 440, 490].map((x, i) => (
          <path key={x} d={`M${x} 238 q20 -46 40 0z`} fill={i % 2 ? C.stone : C.ivory2} stroke={C.parch} />
        ))}
        <rect x="200" y="395" width="340" height="12" fill={C.walnut} />
        <rect x="1038" y="180" width="260" height="180" fill={C.walnut} />
        <rect x="1050" y="192" width="236" height="156" fill="#1F2621" />
        <text x="1168" y="232" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="24" fill={C.ivory}>
          This Week
        </text>
        {[262, 288, 314].map((y, i) => (
          <line key={y} x1="1080" x2={i === 1 ? 1220 : 1256} y1={y} y2={y} stroke={C.ivory} strokeWidth="2" opacity="0.5" />
        ))}
        {[1060, 1280].map((x) => (
          <g key={x}>
            <line x1={x + 50} y1="0" x2={x + 50} y2="440" stroke={C.ink} strokeWidth="2" />
            <path d={`M${x + 20} 470 h60 l-10 -30 h-40 z`} fill={C.goldLight} />
          </g>
        ))}
      </Layer>
      <Layer d={5}>
        <Floor y={700} color={C.walnutLight} line={C.walnut} />
        <Tin x={293} y={311} w={70} h={84} body={C.green} />
        <Tin x={397} y={311} w={70} h={84} body={C.burgundy} />
        <path d="M640 318 a16 16 0 1 1 32 0" fill="none" stroke={C.gold} strokeWidth="4" />
        <path d="M628 334 h56 l14 70 l-10 160 h-64 l-10 -160 z" fill={C.green} />
        <path d="M640 334 q16 -24 32 0" fill="none" stroke={C.green} strokeWidth="6" />
        <rect x="636" y="420" width="40" height="34" fill="none" stroke={C.goldLight} strokeWidth="1.5" />
        <rect x="0" y="582" width="580" height="18" fill={C.stone} />
        <rect x="0" y="600" width="580" height="200" fill={C.green} />
        {[30, 220, 410].map((x) => (
          <rect key={x} x={x} y="620" width="160" height="160" fill="none" stroke={C.greenMid} strokeWidth="3" />
        ))}
        <rect x="200" y="550" width="96" height="16" fill={C.burgundy} />
        <rect x="206" y="534" width="86" height="16" fill={C.green} />
        <rect x="210" y="518" width="80" height="16" fill={C.walnut} />
        <rect x="432" y="540" width="80" height="42" rx="6" fill={C.ivory} />
        <rect x="428" y="530" width="88" height="14" rx="4" fill={C.gold} />
      </Layer>
      <Layer d={9}>
        <rect x="900" y="620" width="540" height="26" fill={C.walnutDark} />
        <rect x="930" y="646" width="16" height="160" fill={C.walnutDark} />
        <rect x="1394" y="646" width="16" height="160" fill={C.walnutDark} />
        {[990, 1110, 1230, 1350].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="618" rx="38" ry="8" fill={C.ivory} />
            <ellipse cx={x} cy="618" rx="24" ry="4" fill="none" stroke={C.gold} />
          </g>
        ))}
        {[1050, 1290].map((x) => (
          <g key={x}>
            <rect x={x - 4} y="560" width="8" height="54" fill={C.ivory} />
            <ellipse cx={x} cy="552" rx="5" ry="9" fill={C.glow} />
          </g>
        ))}
        {[880, 1460].map((x) => (
          <path key={x} d={`M${x - 30} 860 V560 q30 -40 60 0 V860`} fill="none" stroke={C.walnut} strokeWidth="10" />
        ))}
      </Layer>
    </>
  );
}

function Play() {
  return (
    <>
      <Layer d={2}>
        <rect width="1600" height="720" fill={C.walnut} />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={40 + i * 200} y="80" width="160" height="380" fill="none" stroke={C.walnutDark} strokeWidth="4" />
        ))}
        <rect x="0" y="480" width="1600" height="10" fill={C.walnutDark} />
        <rect x="690" y="170" width="220" height="190" fill={C.gold} />
        <rect x="702" y="182" width="196" height="166" fill={C.green} />
        <circle cx="770" cy="250" r="44" fill={C.burgundy} />
        <rect x="790" y="230" width="80" height="90" fill={C.goldLight} opacity="0.8" />
        <path d="M720 330 Q800 270 880 330" stroke={C.ivory} strokeWidth="4" fill="none" />
        <rect x="1240" y="140" width="270" height="620" fill={C.walnutDark} />
        {[180, 300, 420, 540, 660].map((y, r) => (
          <g key={y}>
            <rect x="1250" y={y + 96} width="250" height="10" fill={C.walnut} />
            {Array.from({ length: 9 }, (_, i) => (
              <rect key={i} x={1258 + i * 26} y={y + 20 + ((i + r) % 3) * 8} width="20" height={76 - ((i + r) % 3) * 8} fill={[C.green, C.burgundy, C.ivory2, C.gold, C.greenMid][(i + r) % 5]} />
            ))}
          </g>
        ))}
      </Layer>
      <Layer d={5}>
        <Floor y={720} color={C.walnutDark} line="#2A1C13" />
        <ellipse cx="800" cy="800" rx="520" ry="80" fill={C.burgundy} opacity="0.8" />
        <rect x="170" y="560" width="250" height="200" fill={C.walnutLight} />
        <rect x="186" y="580" width="104" height="160" fill="none" stroke={C.walnutDark} strokeWidth="3" />
        <rect x="300" y="580" width="104" height="160" fill="none" stroke={C.walnutDark} strokeWidth="3" />
        <rect x="200" y="530" width="200" height="30" fill={C.walnutDark} />
        <circle cx="296" cy="542" r="40" fill={C.ink} transform="scale(1 0.3) translate(0 1265)" />
        <ellipse cx="296" cy="528" rx="48" ry="12" fill={C.ink} />
        <ellipse cx="296" cy="528" rx="12" ry="3" fill={C.burgundy} />
        <path d="M360 512 l-30 18" stroke={C.goldLight} strokeWidth="4" />
        <rect x="1052" y="250" width="8" height="540" fill={C.walnutDark} />
        <path d="M1020 790 h72" stroke={C.walnutDark} strokeWidth="8" />
        <path d="M1056 300 l-80 30 l-10 170 h40 l10 -120 l10 160 h60 l10 -160 l10 120 h40 l-10 -170 z" fill={C.green} />
        <path d="M986 330 l-20 170 h40 l10 -120z M1126 330 l20 170 h-40 l-10 -120z" fill={C.ivory} />
        <text x="1032" y="420" fontFamily="Georgia, serif" fontStyle="italic" fontSize="34" fill={C.goldLight}>U</text>
      </Layer>
      <Layer d={9}>
        <ellipse cx="576" cy="594" rx="70" ry="12" fill={C.walnutDark} />
        <rect x="570" y="594" width="12" height="190" fill={C.walnutDark} />
        <rect x="550" y="556" width="56" height="34" fill={C.ivory} transform="rotate(8 578 573)" />
        <circle cx="578" cy="574" r="6" fill={C.burgundy} />
        <rect x="690" y="680" width="220" height="16" fill={C.walnutDark} />
        <rect x="720" y="696" width="12" height="110" fill={C.walnutDark} />
        <rect x="868" y="696" width="12" height="110" fill={C.walnutDark} />
        <g transform="translate(730 646) scale(1 0.35)">
          {Array.from({ length: 64 }, (_, i) => (
            <rect key={i} x={(i % 8) * 18} y={Math.floor(i / 8) * 18} width="18" height="18" fill={(i + Math.floor(i / 8)) % 2 ? C.walnutDark : C.ivory2} />
          ))}
        </g>
        <path d="M770 650 v-24 h10 v24z M840 648 v-30 h10 v30z" fill={C.ivory} />
        <path d="M800 652 v-28 h10 v28z" fill={C.ink} />
        {[560, 1040].map((x) => (
          <path key={x} d={`M${x} 860 v-150 q0 -60 60 -60 h40 q60 0 60 60 v150`} fill={C.green} opacity="0.95" />
        ))}
      </Layer>
    </>
  );
}

function Heal() {
  return (
    <>
      <defs>
        <linearGradient id="heal-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9EEDC" />
          <stop offset="1" stopColor="#C8D6B4" />
        </linearGradient>
      </defs>
      <Layer d={2}>
        <rect width="1600" height="720" fill={C.ivory} />
        <rect x="120" y="80" width="560" height="560" fill="url(#heal-sky)" />
        <circle cx="260" cy="520" r="140" fill="#7E9A6E" />
        <circle cx="470" cy="560" r="160" fill="#5E7E55" />
        <circle cx="620" cy="480" r="110" fill="#8BA67A" />
        <rect x="120" y="80" width="560" height="560" fill="none" stroke={C.ivory} strokeWidth="18" />
        <path d="M400 80 V640 M120 360 H680 M260 80 V640 M540 80 V640" stroke={C.ivory} strokeWidth="8" />
        <rect x="100" y="640" width="600" height="20" fill={C.stone} />
        <rect x="1070" y="220" width="148" height="118" fill={C.walnut} />
        <rect x="1080" y="230" width="128" height="98" fill={C.ivory2} />
        <path d="M1144 320 V258 M1144 290 q-26 -6 -30 -30 q26 4 30 30 M1144 276 q22 -4 26 -26 q-24 2 -26 26" stroke={C.green} strokeWidth="3" fill="none" />
      </Layer>
      <Layer d={5}>
        <Floor y={720} color={C.stone} line={C.parch} />
        <path d="M120 720 L680 720 L980 900 L60 900 Z" fill={C.glow} opacity="0.35" />
        <path d="M1150 470 q0 -60 60 -60 h80 q60 0 60 60 v90 h30 v130 h-260 v-130 h30 z" fill={C.green} />
        <rect x="1150" y="560" width="230" height="60" fill={C.greenMid} />
        <rect x="1160" y="690" width="12" height="50" fill={C.walnutDark} />
        <rect x="1358" y="690" width="12" height="50" fill={C.walnutDark} />
        <rect x="1240" y="582" width="60" height="10" fill={C.ivory} transform="rotate(-10 1270 587)" />
        <path d="M1450 760 h80 l-12 -110 h-56 z" fill={C.walnutLight} />
        {[-50, -20, 10, 40].map((dx, i) => (
          <path key={i} d={`M1490 650 q${dx} -${120 + i * 20} ${dx * 1.6} -${200 + i * 10}`} stroke="#5E7E55" strokeWidth="14" fill="none" strokeLinecap="round" />
        ))}
      </Layer>
      <Layer d={9}>
        <ellipse cx="900" cy="666" rx="170" ry="22" fill={C.walnut} />
        <rect x="770" y="676" width="14" height="120" fill={C.walnut} />
        <rect x="1016" y="676" width="14" height="120" fill={C.walnut} />
        <ellipse cx="900" cy="652" rx="120" ry="12" fill={C.gold} opacity="0.85" />
        <path d="M860 650 q-4 -50 36 -54 q40 4 36 54 z" fill={C.ivory} stroke={C.parch} />
        <path d="M932 620 q30 -6 34 -26" stroke={C.ivory} strokeWidth="6" fill="none" />
        <rect x="886" y="586" width="20" height="10" rx="3" fill={C.ivory} />
        {[812, 980].map((x) => (
          <g key={x}>
            <path d={`M${x - 16} 630 h32 l-4 18 h-24 z`} fill={C.ivory} stroke={C.parch} />
            <ellipse cx={x} cy="631" rx="14" ry="3" fill={C.burgundy} />
          </g>
        ))}
      </Layer>
    </>
  );
}

function Building() {
  return (
    <>
      <defs>
        <pattern id="bld-brick" width="56" height="26" patternUnits="userSpaceOnUse">
          <rect width="56" height="26" fill="#9A4A36" />
          <path d="M0 13H56M0 26H56M28 0V13M0 13V26M56 13V26" stroke="#C9B99A" strokeWidth="2" opacity="0.6" />
        </pattern>
      </defs>
      <Layer d={2}>
        <rect width="1600" height="720" fill="url(#bld-brick)" />
        <rect x="880" y="160" width="420" height="290" fill={C.walnutLight} />
        <rect x="892" y="172" width="396" height="266" fill="#B8956A" />
        {[[910, 190, -3], [1040, 200, 2], [1170, 186, -2], [930, 320, 3], [1070, 316, -1], [1180, 322, 2]].map(([x, y, r], i) => (
          <g key={i} transform={`rotate(${r} ${x + 50} ${y + 50})`}>
            <rect x={x} y={y} width="100" height="96" fill={C.ivory} />
            <rect x={x + 8} y={y + 8} width="84" height="64" fill={i < 3 ? "#8A8172" : "#6E7F6A"} />
            <circle cx={x + 50} cy={y + 4} r="4" fill={C.burgundy} />
          </g>
        ))}
        <text x="1090" y="146" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="24" fill={C.ivory}>
          Before / During / After
        </text>
        <path d="M60 760 L180 120 M140 760 L260 120 M90 600 h120 M110 480 h120 M130 360 h120 M150 240 h120" stroke={C.walnutLight} strokeWidth="10" />
      </Layer>
      <Layer d={5}>
        <rect x="0" y="720" width="1600" height="180" fill="#A9A293" />
        <path d="M300 520 L660 480 L660 600 L300 640 Z" fill={C.ivory} stroke={C.walnut} strokeWidth="6" />
        <path d="M340 600 L620 568 M360 540 L520 522 M420 515 L430 610 M520 505 L530 598" stroke={C.green} strokeWidth="3" opacity="0.7" />
        <rect x="470" y="630" width="16" height="200" fill={C.walnutDark} transform="rotate(-12 478 730)" />
        <rect x="480" y="630" width="16" height="200" fill={C.walnutDark} transform="rotate(12 488 730)" />
        <path d="M700 420 l40 -60 l30 20" stroke={C.ink} strokeWidth="5" fill="none" />
        <path d="M760 370 l30 30 l-40 20 z" fill={C.goldLight} />
      </Layer>
      <Layer d={9}>
        <rect x="740" y="660" width="220" height="14" fill={C.walnut} />
        <path d="M760 674 l-20 150 M940 674 l20 150 M780 674 l20 150 M920 674 l-20 150" stroke={C.walnut} strokeWidth="8" />
        <path d="M790 656 q60 -26 60 0 q0 -26 60 0 v-6 q-60 -20 -60 2 q0 -22 -60 -2 z" fill={C.ivory} stroke={C.parch} />
        <line x1="850" y1="634" x2="850" y2="656" stroke={C.parch} />
        {[0, 1, 2].map((r) =>
          [0, 1].map((c) => <rect key={`${r}${c}`} x={1300 + c * 66 + (r % 2) * 30} y={660 - r * 28} width="62" height="26" fill={C.brick} stroke={C.brickDark} />),
        )}
        <rect x="1300" y="690" width="160" height="16" fill={C.walnutLight} />
        <rect x="1300" y="706" width="160" height="16" fill={C.walnut} />
        <rect x="1440" y="610" width="70" height="70" fill={C.green} />
        <rect x="1450" y="620" width="50" height="50" fill="none" stroke={C.goldLight} />
      </Layer>
    </>
  );
}

const ART: Record<Scene["slug"], () => React.ReactElement> = {
  arrival: Arrival,
  welcome: Welcome,
  eat: Eat,
  play: Play,
  heal: Heal,
  building: Building,
};

export function SceneArt({ slug }: { slug: Scene["slug"] }) {
  const Art = ART[slug];
  return (
    <svg className="scene-art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}
