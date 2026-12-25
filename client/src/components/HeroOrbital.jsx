import { useEffect, useRef } from "react";

const C = 240;
const SEGMENTS = 120;

// Each ring is a circle in 3D: radius, lean (x-axis), heading (y-axis), roll (z-axis)
const RINGS = [
  { id: "blue", color: "#1e46c6", r: 184, lean: 72, heading: 0, roll: -26, speed: 0.85 },
  { id: "navy", color: "#173698", r: 172, lean: 74, heading: 60, roll: 30, speed: -0.7 },
  { id: "amber", color: "#d98e2b", r: 194, lean: 8, heading: 100, roll: 4, speed: 0.95 },
];

// [ring index, angle on ring, text, superscript, text after]
const FORMULAS = [
  [0, 0.2, "PV = nRT"],
  [0, 2.3, "E = mc", "2"],
  [0, 4.4, "\u0394x\u00b7\u0394p \u2265 \u210f/2"],
  [1, 1.1, "pH = \u2212log[H", "+", "]"],
  [1, 3.2, "F = GMm/r", "2"],
  [1, 5.3, "\u0394G = \u0394H \u2212 T\u0394S"],
  [2, 4.71, "e", "i\u03c0", " + 1 = 0"],
  [2, 1.57, "\u222b f(x) dx"],
  [2, 3.5, "\u03bb = h/p"],
];

const rad = (deg) => (deg * Math.PI) / 180;

// Place a point of a ring in space, spin the whole atom, then add perspective
function project(ring, angle, spin) {
  let x = ring.r * Math.cos(angle);
  let y = ring.r * Math.sin(angle);
  let z = 0;
  const turn = (a, b, by) => [a * Math.cos(by) - b * Math.sin(by), a * Math.sin(by) + b * Math.cos(by)];
  [y, z] = turn(y, z, rad(ring.lean));
  [z, x] = turn(z, x, rad(ring.heading));
  [x, y] = turn(x, y, rad(ring.roll));
  [z, x] = turn(z, x, spin);
  [y, z] = turn(y, z, rad(-10));
  const scale = 700 / (700 - z);
  return { x: C + x * scale, y: C + y * scale, z, scale };
}

function HeroOrbital() {
  const svgRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    const $ = (name) => svg.querySelector(`[data-n="${name}"]`);
    const back = $("back");
    const front = $("front");

    const place = (node, p, opacity) => {
      const layer = p.z >= 0 ? front : back;
      if (node.parentNode !== layer) layer.appendChild(node);
      node.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${p.scale})`);
      node.setAttribute("opacity", opacity);
    };

    const draw = (t) => {
      const spin = t * 0.28;

      RINGS.forEach((ring, i) => {
        let far = "";
        let near = "";
        let prev = project(ring, 0, spin);
        for (let s = 1; s <= SEGMENTS; s++) {
          const next = project(ring, (s / SEGMENTS) * Math.PI * 2, spin);
          const seg = `M${prev.x.toFixed(1)} ${prev.y.toFixed(1)}L${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
          if (next.z >= 0) near += seg;
          else far += seg;
          prev = next;
        }
        $(`far-${ring.id}`).setAttribute("d", far);
        $(`near-${ring.id}`).setAttribute("d", near);

        const p = project(ring, t * ring.speed + i * 2.2, spin);
        place($(`electron-${ring.id}`), p, p.z >= 0 ? 1 : 0.55);
      });

      FORMULAS.forEach(([i, angle], k) => {
        const p = project(RINGS[i], angle, spin);
        const depth = Math.max(0, Math.min(1, (p.z + 180) / 360));
        place($(`formula-${k}`), p, 0.3 + depth * 0.7);
      });
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(2);
      return undefined;
    }

    let frame;
    const tick = (ms) => {
      draw(ms / 1000);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[31rem]" role="img" aria-label="Rotating atom with physics, chemistry and maths formulas">
      <svg ref={svgRef} viewBox="0 0 480 480" className="h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id="ho-aura">
            <stop offset="0%" stopColor="#1e46c6" stopOpacity="0.24" />
            <stop offset="55%" stopColor="#4f74e8" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#4f74e8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ho-core">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#8fabff" />
            <stop offset="60%" stopColor="#1e46c6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#1e46c6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ho-glass" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="35%" stopColor="#8fabff" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#1e46c6" stopOpacity="0.35" />
          </radialGradient>
          {RINGS.map(({ id, color }) => (
            <radialGradient key={id} id={`ho-halo-${id}`}>
              <stop offset="0%" stopColor={color} stopOpacity="0.7" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        <circle cx={C} cy={C} r="230" fill="url(#ho-aura)" />

        {RINGS.map(({ id, color }) => (
          <path key={id} data-n={`far-${id}`} fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.28" />
        ))}
        <g data-n="back" />

        <circle cx={C} cy={C} r="62" fill="url(#ho-core)" opacity="0.8" />
        <g fill="none" stroke="#1e46c6" strokeOpacity="0.35">
          <circle cx={C} cy={C} r="42" fill="url(#ho-glass)" strokeOpacity="0.55" strokeWidth="1.5" />
          <ellipse cx={C} cy={C} rx="42" ry="13" />
          <ellipse cx={C} cy={C} rx="17" ry="42" />
        </g>
        <circle cx={C} cy={C} r="15" fill="url(#ho-core)" />

        {RINGS.map(({ id, color }) => (
          <path key={id} data-n={`near-${id}`} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        ))}

        <g data-n="front">
          {RINGS.map(({ id, color }) => (
            <g key={id} data-n={`electron-${id}`} opacity="0">
              <circle r="17" fill={`url(#ho-halo-${id})`} />
              <circle r="6" fill={color} />
              <circle r="2.6" fill="#ffffff" />
            </g>
          ))}
          {FORMULAS.map(([ring, , text, sup, after], k) => (
            <g key={k} data-n={`formula-${k}`} opacity="0">
              <text y="-13" textAnchor="middle" dominantBaseline="middle" fontSize="13" fontWeight="700" className="select-none font-mono" fill={ring === 2 ? "#a65f0a" : RINGS[ring].color}>
                {text}
                {sup && (
                  <tspan dy="-5" fontSize="9">
                    {sup}
                  </tspan>
                )}
                {after && <tspan dy="5">{after}</tspan>}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

export default HeroOrbital;