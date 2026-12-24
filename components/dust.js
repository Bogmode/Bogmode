// Soft round points on the GPU for the hero swarm. Raw WebGL, so the homepage doesn't load three.js.
// Each point: x, y (CSS px), size (CSS px), opacity. Returns null when WebGL is off.
const VERT = `
attribute vec4 aP; attribute float aHot; uniform vec2 uRes; uniform float uDpr; varying float vA; varying float vHot;
void main(){
  gl_Position = vec4(aP.x / uRes.x * 2.0 - 1.0, 1.0 - aP.y / uRes.y * 2.0, 0.0, 1.0);
  float s = aP.z * uDpr, shown = max(s, 2.5); // below ~2.5 device px a disc turns into a square: draw it bigger and fainter
  gl_PointSize = shown; vA = aP.w * (s / shown); vHot = aHot;
}`;
const FRAG = `
precision mediump float; uniform vec3 uCool; uniform vec3 uHot; varying float vA; varying float vHot;
void main(){
  float a = vA * smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(mix(uCool, uHot, vHot) * a, a);
}`;

export function createDust(canvas, hot) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  let u, buf, ready = false, tint = [1, 0.35, 0.12];

  function init() {
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    const attr = (name, size, data, usage) => {
      const b = gl.createBuffer(), loc = gl.getAttribLocation(prog, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      return b;
    };
    attr("aHot", 1, hot, gl.STATIC_DRAW);
    buf = attr("aP", 4, new Float32Array(hot.length * 4), gl.DYNAMIC_DRAW);
    u = Object.fromEntries(["uRes", "uDpr", "uCool", "uHot"].map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.uniform3f(u.uCool, 0.914, 0.922, 0.933);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); // the stage is always dark: overlapping points glow
    ready = true;
    return true;
  }
  if (!init()) return null;
  const lost = (e) => { e.preventDefault(); ready = false; };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", init);

  return {
    color(css) {
      const c = document.createElement("canvas"); c.width = c.height = 1;
      const g = c.getContext("2d"); g.fillStyle = css; g.fillRect(0, 0, 1, 1);
      tint = [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
    },
    draw(data, W, H, dpr) {
      if (!ready) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uDpr, dpr); gl.uniform3fv(u.uHot, tint);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.drawArrays(gl.POINTS, 0, hot.length);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", init);
    },
  };
}
