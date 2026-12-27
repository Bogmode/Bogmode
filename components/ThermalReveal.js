"use client";
import { useEffect, useRef } from "react";
import { give } from "./deck/store";

// The drone's thermal camera over a game shot. The pointer stirs a small feedback buffer (the "liquid"); where it is wet,
// the thermal picture shows. Until someone touches it, a slow sweep shows what it does.
// Runs only on screen and in a visible tab; not at all with reduced motion or without WebGL (the photo stays).
const VS = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
const WET = `precision mediump float;varying vec2 v;uniform sampler2D m;uniform vec4 p;uniform vec2 d;uniform float t,k,asp;
void main(){vec2 q=v*vec2(asp,1.);vec2 flow=vec2(sin(q.y*9.+t*.9)+sin(q.y*17.-t*1.3)*.5,cos(q.x*8.-t*.8)+cos(q.x*15.+t*1.1)*.5)*.0011;
float w=texture2D(m,v-flow).r*k-.0022;vec2 a=p.xy*vec2(asp,1.),b=p.zw*vec2(asp,1.),ab=b-a;float h=clamp(dot(q-a,ab)/max(dot(ab,ab),1e-5),0.,1.);
float r=length(q-a-ab*h);w=max(w,smoothstep(d.x,d.x*.35,r)*d.y);gl_FragColor=vec4(max(w,0.));}`;
const OUT = `precision mediump float;varying vec2 v;uniform sampler2D m,img;uniform vec3 c;
void main(){float w=texture2D(m,v).r;float a=smoothstep(.26,.31,w);float rim=a*(1.-smoothstep(.3,.36,w));vec3 col=mix(texture2D(img,vec2(v.x,1.-v.y)).rgb,c,rim*.7);gl_FragColor=vec4(col*a,a);}`;

export default function ThermalReveal({ src, width, height }) {
  const ref = useRef(null);
  useEffect(() => { // a proper look around, not one accidental pass
    const host = ref.current.parentElement; let n = 0;
    const look = (e) => { n += e.type === "pointerdown" ? 12 : 1; if (n > 36) { give("warm"); off(); } };
    const off = () => { host.removeEventListener("pointermove", look); host.removeEventListener("pointerdown", look); };
    host.addEventListener("pointermove", look); host.addEventListener("pointerdown", look);
    return off;
  }, []);
  useEffect(() => {
    const cv = ref.current, host = cv.parentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = cv.getContext("webgl", { alpha: true, antialias: false });
    if (!gl) return;
    const small = matchMedia("(max-width: 820px)").matches, asp = width / height, MW = 320, MH = Math.round(MW / asp);
    const prog = (fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); return p; };
    const wet = prog(WET), out = prog(OUT), U = (p, n) => gl.getUniformLocation(p, n);
    const u = { p: U(wet, "p"), d: U(wet, "d"), t: U(wet, "t"), k: U(wet, "k"), asp: U(wet, "asp"), c: U(out, "c"), img: U(out, "img") };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t; };
    let buf = [0, 1].map(() => { const t = tex(MW, MH), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; });
    const pic = tex(1, 1); let ready = false, gone = false;
    const im = new Image(); im.onload = () => { if (gone) return; gl.bindTexture(gl.TEXTURE_2D, pic); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); ready = true; sync(); }; im.src = src;

    let x = .3, y = .4, ox = x, oy = y, touched = false, press = 0, raf = 0, seen = false, last = 0, start = 0;
    const at = (e) => { // pointer to picture coordinates: the canvas is laid out with object-fit: cover
      const r = cv.getBoundingClientRect(), s = Math.max(r.width / width, r.height / height);
      const nx = (e.clientX - r.left - r.width / 2) / (width * s) + .5, ny = .5 - (e.clientY - r.top - r.height / 2) / (height * s);
      if (!touched) { ox = nx; oy = ny; } touched = true; x = nx; y = ny; press = 1;
    };
    const frame = (ms) => {
      raf = requestAnimationFrame(frame);
      if (small && ms - last < 30) return;
      const f = Math.min(3, (ms - last) / 16.7 || 1); last = ms; start ||= ms;
      const t = (ms - start) / 1000;
      if (!touched) { x = .47 + Math.sin(t * .62 - 1.1) * .27; y = .4 + Math.sin(t * 1.05) * .07; press = Math.min(1, t); if (t < .1) { ox = x; oy = y; } }
      gl.viewport(0, 0, MW, MH); gl.useProgram(wet); gl.bindFramebuffer(gl.FRAMEBUFFER, buf[1].f); gl.bindTexture(gl.TEXTURE_2D, buf[0].t);
      gl.uniform4f(u.p, ox, oy, x, y); gl.uniform2f(u.d, small ? .3 : .23, press); gl.uniform1f(u.t, t); gl.uniform1f(u.k, Math.pow(.982, f)); gl.uniform1f(u.asp, asp);
      gl.drawArrays(gl.TRIANGLES, 0, 3); buf.reverse(); ox = x; oy = y; if (touched) press *= Math.pow(.9, f);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(out);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pic); gl.uniform1i(u.img, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, buf[0].t);
      gl.uniform3f(u.c, .21, .77, .42); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const sync = () => { cancelAnimationFrame(raf); raf = 0; if (seen && ready && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }); io.observe(host);
    document.addEventListener("visibilitychange", sync); host.addEventListener("pointermove", at); host.addEventListener("pointerdown", at);
    return () => { gone = true; cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", sync); host.removeEventListener("pointermove", at); host.removeEventListener("pointerdown", at); };
  }, [src, width, height]);
  return <canvas ref={ref} width={width} height={height} data-parallax="-0.05" aria-hidden="true" />;
}
