import { useId } from "react";

interface StolosLogoProps {
  label: string;
  className?: string;
}

const ARCS = [
  "M300 78C230 86 160 140 140 215C125 275 155 330 225 356C180 322 160 275 168 222C180 150 235 104 304 94Z",
  "M82 188C70 270 100 350 180 392C230 415 300 412 352 396C295 398 235 390 185 360C130 325 108 260 108 190Z",
  "M440 284C445 360 400 430 310 458C265 470 220 462 180 442C230 455 295 448 350 415C392 380 412 330 414 284Z",
];

const SPHERES = [
  { cx: 316, cy: 66, r: 25 },
  { cx: 100, cy: 164, r: 22 },
  { cx: 420, cy: 258, r: 27 },
];

// Offset of the darker copy drawn underneath, which gives the arcs their thickness.
const DEPTH = { x: 4, y: 6 };

/**
 * PLACEHOLDER (plan ASSUME-9): vector redrawing of the 3D Stolos mark from the Figma frames
 * (three silver arcs ending in spheres), until the exported asset is available.
 */
export const StolosLogo = ({ label, className }: StolosLogoProps) => {
  const id = useId();
  const [body, edge, sphere, shadow] = ["body", "edge", "sphere", "shadow"].map((name) => `${id}-${name}`);

  return (
    <svg role="img" aria-label={label} viewBox="40 30 440 460" fill="none" className={className}>
      <defs>
        <linearGradient id={body} x1="80" y1="40" x2="440" y2="470" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#EBE8F8" />
          <stop offset="1" stopColor="#CDC8EA" />
        </linearGradient>
        <linearGradient id={edge} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#B3ACDB" />
          <stop offset="1" stopColor="#8A83BB" />
        </linearGradient>
        <radialGradient id={sphere} cx="0.4" cy="0.35" r="0.7">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.6" stopColor="#E8E5F6" />
          <stop offset="1" stopColor="#B2ACD8" />
        </radialGradient>
        <filter id={shadow} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0B0820" floodOpacity="0.4" />
        </filter>
      </defs>
      <g filter={`url(#${shadow})`}>
        <g fill={`url(#${edge})`} transform={`translate(${DEPTH.x} ${DEPTH.y})`}>
          {ARCS.map((d) => (
            <path key={d} d={d} />
          ))}
          {SPHERES.map(({ cx, cy, r }) => (
            <circle key={cx} cx={cx - 1} cy={cy - 1} r={r} />
          ))}
        </g>
        <g fill={`url(#${body})`}>
          {ARCS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g fill={`url(#${sphere})`}>
          {SPHERES.map(({ cx, cy, r }) => (
            <circle key={cx} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      </g>
    </svg>
  );
};
