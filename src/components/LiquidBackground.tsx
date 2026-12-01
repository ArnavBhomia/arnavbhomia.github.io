"use client";

import { useEffect, useRef } from "react";

// Slow organic liquid shader, plain WebGL (no three.js). No pointer reaction:
// it just drifts. Blends colours on theme change and renders at half resolution.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision mediump float;
uniform vec2 u_res; uniform float u_time;
uniform vec3 u_c1; uniform vec3 u_c2; uniform vec3 u_c3;
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv * 3.0;
  float t = u_time * 0.07;
  for (float i = 1.0; i < 5.0; i++) {
    p.x += 0.4 / i * cos(i * 2.5 * p.y + t);
    p.y += 0.4 / i * cos(i * 1.5 * p.x + t);
  }
  float f = cos(p.x + p.y + t);
  float g = sin(p.x + p.y + t);
  vec3 col = mix(u_c1, u_c2, smoothstep(-1.0, 1.0, f));
  col = mix(col, u_c3, smoothstep(-1.0, 1.0, g));
  gl_FragColor = vec4(col, 1.0);
}`;

const PALETTE = {
  dark: ["#010202", "#030809", "#061314"],
  light: ["#ffffff", "#eef4f3", "#e1ecea"],
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export default function LiquidBackground({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef(isDark ? PALETTE.dark : PALETTE.light);

  useEffect(() => {
    target.current = isDark ? PALETTE.dark : PALETTE.light;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("u_res"), uTime = u("u_time");
    const uC = [u("u_c1"), u("u_c2"), u("u_c3")];

    const cur = target.current.map(hex);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scale = 0.5; // smooth gradient: half resolution is invisible, saves battery

    const resize = () => {
      const w = Math.max(1, Math.floor(window.innerWidth * scale));
      const h = Math.max(1, Math.floor(window.innerHeight * scale));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const tgt = target.current.map(hex);
      for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) cur[i][k] += (tgt[i][k] - cur[i][k]) * 0.06;
      gl.uniform1f(uTime, reduce ? 12 : (now - start) / 1000 + 12);
      uC.forEach((loc, i) => gl.uniform3f(loc, cur[i][0], cur[i][1], cur[i][2]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="fixed inset-0 z-0 h-full w-full pointer-events-none" />;
}
