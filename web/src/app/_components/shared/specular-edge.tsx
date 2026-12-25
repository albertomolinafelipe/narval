"use client";

import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle, Color } from "ogl";

/**
 * A specular highlight that traces the edge of whatever contains it, turning to
 * face the cursor and brightening as it approaches.
 *
 * Vendored from reactbits.dev (SpecularButton) and adapted to house style. The
 * big change is what it is: upstream ships a whole `<button>` with its own
 * stylesheet, padding scale and colours. Narval already has a button — a shadcn
 * variant that has to stay a real `<a>` so "Browse Startups" can be opened in a
 * new tab, middle-clicked and crawled. So only the shader survives, as a layer
 * to drop inside any rounded element; the host keeps its own tokens, sizing and
 * focus ring.
 *
 * Also changed: the loop stops once the highlight has faded out instead of
 * running for the life of the page, and it is skipped entirely where there is no
 * cursor to follow.
 *
 * The host must be `relative`. The layer is `pointer-events-none`, so it never
 * intercepts the click it sits on top of.
 */

/** The canvas overhangs the host so the glow can bleed past the edge. */
const PAD = 20;

const VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG = `#version 300 es
precision highp float;

uniform vec2 uCenter;
uniform vec2 uHalfSize;
uniform float uRadius;
uniform float uAngle;
uniform float uPx;
uniform vec3 uLineColor;
uniform vec3 uBaseColor;
uniform float uIntensity;
uniform float uShineSize;
uniform float uShineFade;
uniform float uThickness;
uniform float uBaseWidth;
uniform float uBaseStrength;

out vec4 fragColor;

float sdRoundedRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float gaussianLine(float d, float sigma) {
  float x = d / (sigma + 1e-6);
  float k = mix(1.0, 1.6, smoothstep(0.0, 1.5, x));
  return exp(-k * x * x);
}

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = sdRoundedRect(p, uHalfSize, uRadius);
  vec2 L = vec2(cos(uAngle), sin(uAngle));

  // A quiet stroke hugging the edge, so the rim reads as having thickness.
  float base = (1.0 - smoothstep(0.0, uBaseWidth, abs(d))) * uBaseStrength;

  // Symmetric specular: the edges facing toward and away from the light both
  // catch a streak. The angular window is measured with an elliptical normal so
  // it varies continuously along the straight edges.
  vec2 nEll = normalize(p / (uHalfSize * uHalfSize) + 1e-6);
  float phi = acos(clamp(abs(dot(nEll, L)), 0.0, 1.0));
  float rim = 1.0 - smoothstep(uShineSize - uShineFade, uShineSize + uShineFade + 1e-4, phi);
  float line = gaussianLine(d, uThickness);
  float edgeClamp = 1.0 - smoothstep(0.5 * uPx, 3.0 * uPx, abs(d));
  float hi = line * rim * edgeClamp * uIntensity;

  vec3 col = uBaseColor * base + uLineColor * hi;
  float a = clamp(base + hi, 0.0, 1.0);
  fragColor = vec4(col, a);
}
`;

export interface SpecularEdgeProps {
  /** Corner radius of the host, in pixels. Clamps to a pill automatically. */
  radius?: number;
  /** Colour of the moving highlight. */
  lineColor?: string;
  /** Colour of the static stroke under it. */
  baseColor?: string;
  /** Opacity of that static stroke, 0–1. */
  baseStrength?: number;
  /** Brightness of the highlight. */
  intensity?: number;
  /** Angular size of each streak, in degrees. */
  shineSize?: number;
  /** How gradually a streak fades at its ends, in degrees. */
  shineFade?: number;
  /** Width of the highlight line, in pixels. */
  thickness?: number;
  /** Rotation speed of the idle sweep. */
  speed?: number;
  /** Distance in pixels over which the highlight fades in. */
  proximity?: number;
  /** Keep the highlight on permanently, sweeping. */
  autoAnimate?: boolean;
}

export function SpecularEdge({
  radius = 8,
  lineColor = "#ffffff",
  baseColor = "#ffffff",
  baseStrength = 0.12,
  intensity = 1,
  shineSize = 35,
  shineFade = 45,
  thickness = 1,
  speed = 0.35,
  proximity = 250,
  autoAnimate = false,
}: SpecularEdgeProps) {
  const hostRef = useRef<HTMLSpanElement>(null);
  const propsRef = useRef({
    radius,
    lineColor,
    baseColor,
    baseStrength,
    intensity,
    shineSize,
    shineFade,
    thickness,
    speed,
    proximity,
    autoAnimate,
  });

  // Written in an effect, never during render: a ref read or written while
  // rendering is what react-hooks/refs forbids.
  useEffect(() => {
    propsRef.current = {
      radius,
      lineColor,
      baseColor,
      baseStrength,
      intensity,
      shineSize,
      shineFade,
      thickness,
      speed,
      proximity,
      autoAnimate,
    };
  }, [
    radius,
    lineColor,
    baseColor,
    baseStrength,
    intensity,
    shineSize,
    shineFade,
    thickness,
    speed,
    proximity,
    autoAnimate,
  ]);

  useEffect(() => {
    const fx = hostRef.current;
    const target = fx?.parentElement;
    if (!fx || !target) return;

    // Nothing to follow without a cursor, so a touch screen gets no canvas and
    // no animation frames at all.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Decoration must never take the page down with it.
    const dpr = window.devicePixelRatio || 1;
    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        dpr,
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const geometry = new Triangle(gl);
    delete geometry.attributes.uv;

    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uCenter: { value: [0, 0] },
        uHalfSize: { value: [1, 1] },
        uRadius: { value: 0 },
        uAngle: { value: 2.4 },
        uPx: { value: dpr },
        uLineColor: { value: [1, 1, 1] },
        uBaseColor: { value: [1, 1, 1] },
        uIntensity: { value: 1 },
        uShineSize: { value: 0.17 },
        uShineFade: { value: 0.7 },
        uThickness: { value: dpr },
        uBaseWidth: { value: dpr },
        uBaseStrength: { value: 0.12 },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    fx.appendChild(canvas);

    const box = { w: 1, h: 1 };
    const resize = () => {
      // Fractional size and an explicit centre keep the distance field pinned to
      // the exact CSS border instead of drifting by up to a pixel.
      const rect = target.getBoundingClientRect();
      box.w = rect.width;
      box.h = rect.height;
      renderer.setSize(box.w + PAD * 2, box.h + PAD * 2);
      program.uniforms.uCenter.value = [
        (PAD + box.w / 2) * dpr,
        (PAD + box.h / 2) * dpr,
      ];
      program.uniforms.uHalfSize.value = [(box.w / 2) * dpr, (box.h / 2) * dpr];
    };
    const ro = new ResizeObserver(resize);
    ro.observe(target);
    resize();

    let pointerAngle: number | null = null;
    let proximityT = 0;
    let angle = 2.4;
    let idleAngle = 2.4;
    let bright = 0;
    let last = performance.now();
    let raf = 0;
    let onScreen = true;
    let pageVisible = !document.hidden;

    const lineC = new Color();
    const baseC = new Color();

    const draw = () => {
      const p = propsRef.current;
      lineC.set(p.lineColor);
      baseC.set(p.baseColor);
      program.uniforms.uAngle.value = angle;
      program.uniforms.uRadius.value =
        Math.min(p.radius, Math.min(box.w, box.h) / 2) * dpr;
      program.uniforms.uLineColor.value = [lineC.r, lineC.g, lineC.b];
      program.uniforms.uBaseColor.value = [baseC.r, baseC.g, baseC.b];
      program.uniforms.uIntensity.value = p.intensity * bright;
      program.uniforms.uShineSize.value = (p.shineSize * Math.PI) / 180;
      program.uniforms.uShineFade.value = (p.shineFade * Math.PI) / 180;
      program.uniforms.uThickness.value = p.thickness * dpr;
      program.uniforms.uBaseStrength.value = p.baseStrength;
      renderer.render({ scene: mesh });
    };

    const update = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = propsRef.current;

      idleAngle += p.speed * dt;
      const steer =
        pointerAngle !== null && (!p.autoAnimate || proximityT > 0)
          ? pointerAngle
          : idleAngle;
      const diff = ((steer - angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      angle += diff * (1 - Math.exp(-dt * 7));

      const brightTarget = p.autoAnimate ? 1 : proximityT;
      bright += (brightTarget - bright) * (1 - Math.exp(-dt * 8));

      draw();

      // Once the highlight has faded out there is nothing left to animate, so
      // the loop stops until the pointer comes back into range.
      if (!p.autoAnimate && brightTarget === 0 && bright < 0.002) {
        bright = 0;
        draw();
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(update);
    };

    const start = () => {
      if (still || raf !== 0 || !onScreen || !pageVisible) return;
      last = performance.now();
      raf = requestAnimationFrame(update);
    };
    const stop = () => {
      if (raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = target.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
      const dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
      const dist = Math.hypot(dx, dy);

      if (dist === 0) {
        // Over the element itself the light settles on the diagonal, framing the
        // corners, and sways a little with where the cursor sits inside it.
        const nx = (e.clientX - cx) / (rect.width / 2);
        const ny = (cy - e.clientY) / (rect.height / 2);
        pointerAngle =
          Math.atan2(2 / rect.height, -2 / rect.width) + nx * 0.3 + ny * 0.15;
      } else {
        pointerAngle = Math.atan2(cy - e.clientY, e.clientX - cx);
      }

      const t = Math.max(0, 1 - dist / Math.max(propsRef.current.proximity, 1));
      proximityT = t * t * (3 - 2 * t);
      start();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(target);

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Reduced motion keeps the highlight, fixed on the diagonal, and never
    // animates it.
    if (still) {
      angle = Math.atan2(2 / box.h, -2 / box.w);
      bright = 1;
    }
    draw();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <span
      ref={hostRef}
      aria-hidden
      className="pointer-events-none absolute -inset-5"
    />
  );
}
