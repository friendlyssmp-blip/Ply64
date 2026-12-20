import type { BotAvatarId } from "@ply64/core";

/**
 * Original illustrated bot avatars. Every avatar is drawn with simple SVG
 * shapes; there are no external images or third-party artwork.
 */

type AvatarKind = "owl" | "fox" | "bunny" | "frog" | "cat" | "bear" | "penguin" | "wolf" | "dragon" | "robot";
type Accessory = "none" | "glasses" | "monocle" | "crown" | "cap" | "headphones" | "scarf" | "bowtie" | "bandana" | "antenna";

interface AvatarSpec {
  kind: AvatarKind;
  bg: [string, string];
  body: string;
  belly: string;
  accent: string;
  accessory: Accessory;
  accessoryColor: string;
}

const AVATARS: Record<BotAvatarId, AvatarSpec> = {
  pip: { kind: "owl", bg: ["#f6d98a", "#d99a3d"], body: "#b9782c", belly: "#f7e3b5", accent: "#f0a63a", accessory: "none", accessoryColor: "#e4572e" },
  milo: { kind: "fox", bg: ["#ffd0a1", "#e8712c"], body: "#e8712c", belly: "#fff3e2", accent: "#7a2e12", accessory: "bandana", accessoryColor: "#2f6f8f" },
  nibs: { kind: "bunny", bg: ["#f7f0e1", "#cdb99a"], body: "#f3e8d8", belly: "#fffaf2", accent: "#f29bb0", accessory: "glasses", accessoryColor: "#3a3430" },
  bean: { kind: "frog", bg: ["#c9e8a5", "#5d9c3f"], body: "#7cb85a", belly: "#e4f4c8", accent: "#3f7a2a", accessory: "cap", accessoryColor: "#2f6f8f" },
  rosa: { kind: "cat", bg: ["#ffc9d6", "#d9577c"], body: "#f08aa5", belly: "#fff0f4", accent: "#7a2340", accessory: "bowtie", accessoryColor: "#7a2340" },
  tavi: { kind: "bear", bg: ["#e2c9a8", "#9c6b3f"], body: "#a9744a", belly: "#f1d9b8", accent: "#6b4423", accessory: "headphones", accessoryColor: "#3b5f8a" },
  juno: { kind: "fox", bg: ["#d9c8f5", "#7a4fc0"], body: "#7f57c4", belly: "#efe6ff", accent: "#2e1b52", accessory: "monocle", accessoryColor: "#f2c14e" },
  bramble: { kind: "bear", bg: ["#cfe3b8", "#4f7a3a"], body: "#5d8a44", belly: "#e6f1d4", accent: "#2f4a22", accessory: "scarf", accessoryColor: "#c8553d" },
  kira: { kind: "frog", bg: ["#ffb3a7", "#c0392b"], body: "#d9534f", belly: "#ffd9cf", accent: "#7c1f1a", accessory: "bandana", accessoryColor: "#1f2a44" },
  orin: { kind: "owl", bg: ["#c9d7ec", "#4c6b9c"], body: "#5d7bb0", belly: "#e7eefb", accent: "#f0b24a", accessory: "glasses", accessoryColor: "#26324a" },
  sable: { kind: "penguin", bg: ["#b8c2d1", "#3c4759"], body: "#2f3a4a", belly: "#f2f5f9", accent: "#f2a33a", accessory: "scarf", accessoryColor: "#8a3b5c" },
  wren: { kind: "bunny", bg: ["#c7e6f5", "#4f8db8"], body: "#e9f4fb", belly: "#ffffff", accent: "#f29bb0", accessory: "bowtie", accessoryColor: "#2f6f8f" },
  dax: { kind: "dragon", bg: ["#ffc08a", "#bf4a2b"], body: "#d9552f", belly: "#ffd9b3", accent: "#f2c14e", accessory: "bandana", accessoryColor: "#3a2a1f" },
  mireille: { kind: "cat", bg: ["#e3d4f7", "#8a63c9"], body: "#a888dd", belly: "#f4ecff", accent: "#4b2f7a", accessory: "crown", accessoryColor: "#f2c14e" },
  corvus: { kind: "penguin", bg: ["#cbb8e8", "#3b2c5e"], body: "#2a2340", belly: "#e8e2f5", accent: "#c9a13a", accessory: "monocle", accessoryColor: "#f2c14e" },
  vesper: { kind: "robot", bg: ["#bfe5e0", "#3d8a84"], body: "#c9d4d8", belly: "#8fa3ab", accent: "#37d0c0", accessory: "headphones", accessoryColor: "#31424b" },
  aurelia: { kind: "dragon", bg: ["#ffe9a8", "#c99a2e"], body: "#d9b34a", belly: "#fff3cf", accent: "#7a5a17", accessory: "crown", accessoryColor: "#fff0b3" },
  kasimir: { kind: "wolf", bg: ["#d6d0c4", "#6b675f"], body: "#8a857b", belly: "#eeeae1", accent: "#4a463f", accessory: "bandana", accessoryColor: "#a63a2e" },
  zephyr: { kind: "robot", bg: ["#bfe9f7", "#2f86b8"], body: "#d6e6ee", belly: "#8fb4c4", accent: "#3ad0f0", accessory: "antenna", accessoryColor: "#ff7a59" },
  halcyon: { kind: "wolf", bg: ["#e6e9f2", "#5a6480"], body: "#7c86a3", belly: "#f2f4fa", accent: "#343c54", accessory: "glasses", accessoryColor: "#2a3045" },
};

const DARK = "#231f1c";

function EyePair({
  cy,
  dx,
  r,
  iris,
  dark = DARK,
}: {
  cy: number;
  dx: number;
  r: number;
  iris?: string;
  dark?: string;
}) {
  return (
    <>
      {[-1, 1].map((side) => {
        const cx = 50 + side * dx;
        return (
          <g key={side}>
            <circle cx={cx} cy={cy} r={r} fill="#ffffff" />
            {iris ? <circle cx={cx} cy={cy} r={r * 0.66} fill={iris} /> : null}
            <circle cx={cx + 0.8} cy={cy + 0.6} r={r * 0.42} fill={dark} />
            <circle cx={cx - r * 0.22} cy={cy - r * 0.26} r={r * 0.16} fill="#ffffff" />
          </g>
        );
      })}
    </>
  );
}

function renderFace(spec: AvatarSpec) {
  const { body, belly, accent } = spec;
  switch (spec.kind) {
    case "owl":
      return (
        <>
          <path d="M30 30 L22 10 L42 24 Z" fill={body} />
          <path d="M70 30 L78 10 L58 24 Z" fill={body} />
          <ellipse cx="50" cy="54" rx="32" ry="34" fill={body} />
          <ellipse cx="50" cy="68" rx="21" ry="17" fill={belly} opacity="0.85" />
          <circle cx="37" cy="46" r="13" fill={belly} />
          <circle cx="63" cy="46" r="13" fill={belly} />
          <EyePair cy={46} dx={13} r={7} iris={accent} />
          <path d="M50 54 L44 61 L56 61 Z" fill={accent} />
        </>
      );
    case "fox":
      return (
        <>
          <path d="M20 44 L26 14 L44 32 Z" fill={body} />
          <path d="M80 44 L74 14 L56 32 Z" fill={body} />
          <path d="M26 40 L28 24 L38 33 Z" fill={accent} opacity="0.55" />
          <path d="M74 40 L72 24 L62 33 Z" fill={accent} opacity="0.55" />
          <path d="M21 42 Q21 78 50 82 Q79 78 79 42 Q70 30 50 32 Q30 30 21 42 Z" fill={body} />
          <path d="M50 58 Q63 62 63 70 Q57 79 50 79 Q43 79 37 70 Q37 62 50 58 Z" fill={belly} />
          <EyePair cy={50} dx={14} r={5.6} />
          <circle cx="50" cy="64" r="3.4" fill={DARK} />
        </>
      );
    case "bunny":
      return (
        <>
          <ellipse cx="36" cy="18" rx="8" ry="20" fill={body} />
          <ellipse cx="64" cy="18" rx="8" ry="20" fill={body} />
          <ellipse cx="36" cy="19" rx="4" ry="15" fill={accent} opacity="0.5" />
          <ellipse cx="64" cy="19" rx="4" ry="15" fill={accent} opacity="0.5" />
          <ellipse cx="50" cy="58" rx="29" ry="27" fill={body} />
          <ellipse cx="50" cy="68" rx="16" ry="12" fill={belly} />
          <EyePair cy={53} dx={11} r={6} />
          <path d="M47 61 L53 61 L50 65 Z" fill={accent} />
        </>
      );
    case "frog":
      return (
        <>
          <ellipse cx="50" cy="58" rx="33" ry="25" fill={body} />
          <ellipse cx="50" cy="68" rx="22" ry="12" fill={belly} opacity="0.8" />
          <circle cx="33" cy="29" r="13" fill={body} />
          <circle cx="67" cy="29" r="13" fill={body} />
          <EyePair cy={29} dx={17} r={8} iris={accent} />
          <path d="M30 62 Q50 75 70 62" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <circle cx="27" cy="66" r="4.5" fill={accent} opacity="0.35" />
          <circle cx="73" cy="66" r="4.5" fill={accent} opacity="0.35" />
        </>
      );
    case "cat":
      return (
        <>
          <path d="M23 38 L26 11 L45 28 Z" fill={body} />
          <path d="M77 38 L74 11 L55 28 Z" fill={body} />
          <path d="M28 33 L29 20 L39 29 Z" fill={accent} opacity="0.45" />
          <path d="M72 33 L71 20 L61 29 Z" fill={accent} opacity="0.45" />
          <ellipse cx="50" cy="55" rx="30" ry="28" fill={body} />
          <ellipse cx="50" cy="68" rx="17" ry="12" fill={belly} />
          <EyePair cy={50} dx={12} r={7} iris={accent} />
          <path d="M47 61 L53 61 L50 65 Z" fill={accent} />
          <path d="M50 65 Q46 69 42 67 M50 65 Q54 69 58 67" fill="none" stroke={DARK} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M20 58 L30 60 M20 66 L30 65 M80 58 L70 60 M80 66 L70 65" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
        </>
      );
    case "bear":
      return (
        <>
          <circle cx="27" cy="24" r="12" fill={body} />
          <circle cx="73" cy="24" r="12" fill={body} />
          <circle cx="27" cy="24" r="6" fill={belly} />
          <circle cx="73" cy="24" r="6" fill={belly} />
          <ellipse cx="50" cy="55" rx="31" ry="29" fill={body} />
          <ellipse cx="50" cy="67" rx="16" ry="12" fill={belly} />
          <EyePair cy={47} dx={12} r={5.8} />
          <ellipse cx="50" cy="62" rx="4.8" ry="3.4" fill={DARK} />
        </>
      );
    case "penguin":
      return (
        <>
          <ellipse cx="50" cy="52" rx="31" ry="33" fill={body} />
          <path d="M50 21 Q74 26 71 54 Q68 79 50 82 Q32 79 29 54 Q26 26 50 21 Z" fill={belly} />
          <EyePair cy={48} dx={11} r={6} />
          <path d="M43 59 L57 59 L50 68 Z" fill={accent} />
          <circle cx="32" cy="62" r="4.5" fill={accent} opacity="0.3" />
          <circle cx="68" cy="62" r="4.5" fill={accent} opacity="0.3" />
        </>
      );
    case "wolf":
      return (
        <>
          <path d="M22 40 L25 11 L44 28 Z" fill={body} />
          <path d="M78 40 L75 11 L56 28 Z" fill={body} />
          <path d="M27 35 L28 20 L38 30 Z" fill={accent} opacity="0.55" />
          <path d="M73 35 L72 20 L62 30 Z" fill={accent} opacity="0.55" />
          <path d="M19 47 Q21 81 50 83 Q79 81 81 47 Q73 32 50 34 Q27 32 19 47 Z" fill={body} />
          <ellipse cx="50" cy="68" rx="15" ry="12" fill={belly} />
          <EyePair cy={50} dx={13} r={5.6} iris={accent} />
          <ellipse cx="50" cy="62" rx="4.6" ry="3.6" fill={DARK} />
          <path d="M50 66 L50 72 M44 71 Q47 75 50 72 Q53 75 56 71" fill="none" stroke={DARK} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        </>
      );
    case "dragon":
      return (
        <>
          <path d="M30 30 L21 9 L40 23 Z" fill={accent} />
          <path d="M70 30 L79 9 L60 23 Z" fill={accent} />
          <ellipse cx="50" cy="56" rx="30" ry="27" fill={body} />
          <ellipse cx="50" cy="69" rx="17" ry="12" fill={belly} />
          <path d="M38 34 L42 26 L46 33 L50 25 L54 33 L58 26 L62 34" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <EyePair cy={49} dx={12} r={6} iris={accent} />
          <circle cx="45" cy="65" r="1.6" fill={DARK} />
          <circle cx="55" cy="65" r="1.6" fill={DARK} />
          <path d="M41 74 Q50 79 59 74" fill="none" stroke={DARK} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </>
      );
    case "robot":
      return (
        <>
          <rect x="14" y="44" width="10" height="18" rx="4" fill={belly} />
          <rect x="76" y="44" width="10" height="18" rx="4" fill={belly} />
          <rect x="22" y="26" width="56" height="50" rx="15" fill={body} />
          <rect x="30" y="40" width="40" height="21" rx="10" fill={DARK} />
          <circle cx="41" cy="51" r="4.6" fill={accent} />
          <circle cx="59" cy="51" r="4.6" fill={accent} />
          <circle cx="42.4" cy="49.6" r="1.5" fill="#ffffff" />
          <circle cx="60.4" cy="49.6" r="1.5" fill="#ffffff" />
          <rect x="40" y="65" width="20" height="4.5" rx="2.2" fill={accent} opacity="0.75" />
        </>
      );
  }
}

function renderAccessory(spec: AvatarSpec) {
  const color = spec.accessoryColor;
  switch (spec.accessory) {
    case "none":
      return null;
    case "glasses":
      return (
        <>
          <circle cx="38" cy="49" r="11.5" fill="#ffffff" fillOpacity="0.12" stroke={color} strokeWidth="2.6" />
          <circle cx="62" cy="49" r="11.5" fill="#ffffff" fillOpacity="0.12" stroke={color} strokeWidth="2.6" />
          <path d="M49.5 49 L50.5 49 M26.5 47 L19 44 M73.5 47 L81 44" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </>
      );
    case "monocle":
      return (
        <>
          <circle cx="62" cy="49" r="12" fill="#ffffff" fillOpacity="0.14" stroke={color} strokeWidth="2.4" />
          <path d="M70 59 Q74 72 80 78" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
    case "crown":
      return (
        <>
          <path d="M32 24 L36 7 L44 15 L50 4 L56 15 L64 7 L68 24 Z" fill={color} stroke="#8a6a12" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="50" cy="18" r="2.4" fill="#e4572e" />
        </>
      );
    case "cap":
      return (
        <>
          <path d="M25 34 Q50 14 75 34 Z" fill={color} />
          <rect x="47" y="30" width="35" height="6" rx="3" fill={color} />
          <circle cx="50" cy="21" r="3" fill="#ffffff" opacity="0.7" />
        </>
      );
    case "headphones":
      return (
        <>
          <path d="M21 49 Q21 12 50 12 Q79 12 79 49" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
          <rect x="14" y="41" width="13" height="21" rx="6.5" fill={color} />
          <rect x="73" y="41" width="13" height="21" rx="6.5" fill={color} />
        </>
      );
    case "scarf":
      return (
        <>
          <path d="M27 77 Q50 89 73 77 L75 87 Q50 99 25 87 Z" fill={color} />
          <rect x="60" y="82" width="12" height="15" rx="4" fill={color} transform="rotate(-12 66 89)" />
        </>
      );
    case "bowtie":
      return (
        <>
          <path d="M46 86 L30 78 L30 94 Z" fill={color} />
          <path d="M54 86 L70 78 L70 94 Z" fill={color} />
          <circle cx="50" cy="86" r="4.2" fill={color} stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.2" />
        </>
      );
    case "bandana":
      return (
        <>
          <path d="M23 36 Q50 22 77 36 L74 44 Q50 32 26 44 Z" fill={color} />
          <path d="M74 36 L86 30 L84 46 Z" fill={color} />
          <circle cx="76" cy="38" r="2.6" fill={color} />
        </>
      );
    case "antenna":
      return (
        <>
          <path d="M50 27 L50 11" stroke={color} strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="9" r="5.5" fill={color} />
        </>
      );
  }
}

export interface BotAvatarProps {
  id: BotAvatarId;
  size?: number;
  className?: string;
  /** Accessible name. When empty the avatar is decorative. */
  label?: string;
}

export function BotAvatar({ id, size = 48, className, label }: BotAvatarProps) {
  const spec = AVATARS[id];
  const gradientId = `bot-avatar-bg-${id}`;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    >
      <defs>
        <radialGradient id={gradientId} cx="30%" cy="22%" r="95%">
          <stop offset="0%" stopColor={spec.bg[0]} />
          <stop offset="100%" stopColor={spec.bg[1]} />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill={`url(#${gradientId})`} />
      {renderFace(spec)}
      {renderAccessory(spec)}
    </svg>
  );
}
