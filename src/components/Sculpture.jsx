import { useEffect, useRef } from 'react';

// Floating chrome thorn sculpture in plain WebGL. Full-power devices only; others get SVG linework instead.
const HALF = [[160,30],[140,28,128,8,100,14],[118,18,122,28,126,36],[98,24,70,38,20,24],[56,46,90,42,112,46],[92,52,80,68,56,66],[92,72,128,56,144,40],[150,46,154,54,160,58]];

function tube(out, pts, radius, sides = 7) {
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const rings = pts.map((p, i) => {
    const a = at(i - 1), b = at(i + 1);
    let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const len = Math.hypot(...t) || 1; t = t.map((v) => v / len);
    const flat = Math.hypot(t[0], t[1]) || 1;
    const n = [-t[1] / flat, t[0] / flat, 0];
    const m = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
    const r = radius * (0.15 + 0.85 * Math.sin(Math.PI * (i + 0.5) / pts.length));
    return Array.from({ length: sides + 1 }, (_, s) => {
      const q = (s / sides) * Math.PI * 2;
      const d = [0, 1, 2].map((k) => Math.cos(q) * n[k] + Math.sin(q) * m[k]);
      return [...p.map((v, k) => v + d[k] * r), ...d];
    });
  });
  for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < sides; s++) {
    const [a, b, c, d] = [rings[i][s], rings[i + 1][s], rings[i + 1][s + 1], rings[i][s + 1]];
    out.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
}

function buildMesh() {
  const out = [];
  for (const side of [1, -1]) {
    let [x0, y0] = HALF[0];
    for (const [x1, y1, x2, y2, x3, y3] of HALF.slice(1)) {
      const pts = Array.from({ length: 17 }, (_, i) => {
        const t = i / 16, u = 1 - t;
        const x = u*u*u*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x3;
        const y = u*u*u*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y3;
        const dx = side * (x - 160) / 150;
        return [dx, (38 - y) / 150, 0.22 * dx * dx];
      });
      tube(out, pts, 0.05);
      [x0, y0] = [x3, y3];
    }
  }
  return new Float32Array(out);
}

const VERT = `attribute vec3 p,n;uniform float ry,rx,A,bob;varying vec3 v;
void main(){float c=cos(ry),s=sin(ry),C=cos(rx),S=sin(rx);
mat3 m=mat3(c,0.,-s, s*S,C,c*S, s*C,-S,c*C);vec3 q=m*p*1.6;v=m*n;q.y+=bob;
gl_Position=vec4(q.x/A,q.y,-q.z*.3,(3.-q.z)/3.);}`;
const FRAG = `precision mediump float;varying vec3 v;
void main(){vec3 n=normalize(v);vec3 r=reflect(vec3(0.,0.,-1.),n);
float bands=smoothstep(-.2,.9,sin(r.y*7.+r.x*3.));
vec3 col=mix(vec3(.10,.09,.12),vec3(.93,.94,.97),bands);
col+=vec3(.85,.08,.35)*pow(max(dot(r,normalize(vec3(-.8,-.3,.5))),0.),3.);
col+=pow(max(dot(r,normalize(vec3(.4,.7,.6))),0.),24.);
gl_FragColor=vec4(col,1.);}`;

export default function Sculpture() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) { canvas.hidden = true; return; }
    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(program, sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.hidden = true; return; }
    gl.useProgram(program);
    const mesh = buildMesh(), buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    ['p', 'n'].forEach((name, i) => {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, i * 12);
    });
    gl.enable(gl.DEPTH_TEST);
    const [uRy, uRx, uA, uBob] = ['ry', 'rx', 'A', 'bob'].map((n) => gl.getUniformLocation(program, n));
    let frame = 0, last = 0, visible = true, mx = 0, my = 0;
    const draw = (t) => {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(uRy, t / 2600 + mx); gl.uniform1f(uRx, 0.25 + Math.sin(t / 3100) * 0.12 + my);
      gl.uniform1f(uA, canvas.width / canvas.height || 1); gl.uniform1f(uBob, Math.sin(t / 1400) * 0.06);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 6);
    };
    const loop = (t) => { frame = 0; if (!visible) return; frame = requestAnimationFrame(loop); if (t - last < 33) return; last = t; draw(t); };
    const resize = new ResizeObserver(() => {
      const r = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = canvas.clientWidth * r; canvas.height = canvas.clientHeight * r;
      gl.viewport(0, 0, canvas.width, canvas.height); draw(last);
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !frame) frame = requestAnimationFrame(loop); });
    seen.observe(canvas);
    const move = (e) => { if (e.pointerType === 'mouse') { mx = (e.clientX / innerWidth - 0.5) * 1.2; my = (e.clientY / innerHeight - 0.5) * 0.6; } };
    window.addEventListener('pointermove', move, { passive: true });
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); window.removeEventListener('pointermove', move); gl.deleteBuffer(buf); gl.deleteProgram(program); };
  }, []);
  return <canvas ref={ref} className="sculpture" role="img" aria-label="Floating chrome thorn ornament" />;
}
