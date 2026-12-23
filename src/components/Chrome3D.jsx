import { useEffect, useRef, useState } from 'react';
import logo from '../assets/logo.webp';
import { has } from '../fx.js';

// Hand-written WebGL (no 3D library): the real RIOT logo, stacked in thin layers for thickness,
// swaying with a moving light sheen. Drag or move the mouse to turn it.
const LAYERS = 9, DEPTH = 0.07;
const VERT = `attribute vec2 p;uniform float ry,rx,A,s,ia,z;varying vec2 uv;
void main(){uv=p*.5+.5;float c=cos(ry),sn=sin(ry),C=cos(rx),S=sin(rx);
vec3 q=vec3(p.x*ia*s,p.y*s,z);
q=vec3(c*q.x+sn*q.z,q.y,-sn*q.x+c*q.z);q=vec3(q.x,C*q.y-S*q.z,S*q.y+C*q.z);
gl_Position=vec4(q.x/A,q.y,-q.z*.3,(3.-q.z)/3.);}`;
const FRAG = `precision mediump float;uniform sampler2D tex;uniform float t,tint;varying vec2 uv;
void main(){vec4 c=texture2D(tex,vec2(uv.x,1.-uv.y));if(c.a<.35)discard;
float band=smoothstep(.12,0.,abs(fract(uv.x*.7+uv.y*.35-t*.25)-.5)*2.-.8);
vec3 col=c.rgb*tint+vec3(.9,.8,.85)*band*.35*step(.99,tint);
gl_FragColor=vec4(col,1.);}`;

export default function Chrome3D() {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) { setFailed(true); return; }
    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(program, sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { setFailed(true); return; }
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    const u = (n) => gl.getUniformLocation(program, n);
    const [uRy, uRx, uA, uS, uIa, uZ, uT, uTint] = ['ry', 'rx', 'A', 's', 'ia', 'z', 't', 'tint'].map(u);

    const still = !has('logo3d');
    let frame = 0, last = 0, visible = true, ready = false, ia = 1.4, mx = 0, my = 0, drag = 0, downX = null, dead = false;
    const texture = gl.createTexture();
    const img = new Image();
    img.onload = () => {
      if (dead) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      ia = img.naturalWidth / img.naturalHeight; ready = true; draw(last);
    };
    img.onerror = () => setFailed(true);
    img.src = logo;

    function draw(time) {
      if (!ready) return;
      const A = canvas.width / canvas.height || 1;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(uRy, still ? 0.35 : Math.sin(time / 1700) * 0.6 + mx + drag);
      gl.uniform1f(uRx, 0.1 + my);
      gl.uniform1f(uA, A); gl.uniform1f(uIa, ia); gl.uniform1f(uS, Math.min(0.9, (0.9 * A) / ia));
      gl.uniform1f(uT, time / 1000);
      for (let i = 0; i < LAYERS; i++) { // back layers dark, front layer full colour with the sheen
        const front = i === LAYERS - 1;
        gl.uniform1f(uZ, (i / (LAYERS - 1) - 1) * DEPTH);
        gl.uniform1f(uTint, front ? 1 : 0.2 + 0.25 * (i / LAYERS));
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
    const loop = (time) => {
      frame = 0;
      if (!visible) return; // the loop stops while off-screen and restarts when visible again
      frame = requestAnimationFrame(loop);
      if (time - last < 33) return; // about 30fps, to spare the battery
      last = time; draw(time);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = canvas.clientWidth * ratio; canvas.height = canvas.clientHeight * ratio;
      gl.viewport(0, 0, canvas.width, canvas.height); draw(last);
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !frame && !still && !dead) frame = requestAnimationFrame(loop);
    });
    seen.observe(canvas);
    const move = (e) => {
      if (downX !== null) { drag += (e.clientX - downX) / 90; downX = e.clientX; }
      else if (e.pointerType === 'mouse') { mx = (e.clientX / window.innerWidth - 0.5) * 0.6; my = (e.clientY / window.innerHeight - 0.5) * 0.4; }
      if (still) draw(0);
    };
    const down = (e) => { downX = e.clientX; };
    const up = () => { downX = null; };
    canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    if (!still) frame = requestAnimationFrame(loop);
    return () => {
      dead = true; cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect();
      canvas.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      gl.deleteBuffer(buf); gl.deleteTexture(texture); gl.deleteProgram(program);
    };
  }, []);

  return failed ? <img className="logo-art" src={logo} alt="RIOT" /> : <canvas ref={ref} className="chrome3d" data-speed="-0.05" role="img" aria-label="RIOT logo, turning in 3D" />;
}
