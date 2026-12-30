// Lo que comparten las seis piezas: un solo lienzo fijo detrás de la página. Cada pieza dibuja en su rectángulo y solo si está a la vista.
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mz = (a, b, k) => a + (b - a) * k, suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, ROJO = [1, .204, .094], CREMA = [.961, .945, .91];
const CABEZA = `#version 300 es
precision highp float;precision highp sampler2DArray;uniform vec4 uZ;uniform float uD,uT;out vec4 o;
vec2 px(){vec2 f=gl_FragCoord.xy-uZ.xy;return vec2(f.x,uZ.w-f.y)/uD;}
float az(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
`;
export class Lienzo {
  constructor(c) {
    this.c = c; const g = this.gl = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) return; this.vao = g.createVertexArray(); g.bindVertexArray(this.vao); this.an = g.getExtension('EXT_texture_filter_anisotropic'); this.mide();
  }
  mide() { const w = document.documentElement.clientWidth, h = this.c.clientHeight, d = Math.min(devicePixelRatio, w < 700 ? 2 : 1.5); if (w === this.w && h === this.h && d === this.d) return; this.w = w; this.h = h; this.d = d; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); }
  /** Un programa de pantalla completa: solo se escribe el color de cada punto. */
  programa(fs, vs) {
    const g = this.gl, arma = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); return q; };
    const v = arma(g.VERTEX_SHADER, vs ?? '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}'), f = arma(g.FRAGMENT_SHADER, CABEZA + fs), p = g.createProgram(); g.attachShader(p, v); g.attachShader(p, f); g.linkProgram(p);
    return { p, u: {}, v, f };
  }
  /** Los programas se arman por detrás: hasta que uno esté listo, su pieza no se dibuja y la página no se traba. */
  lista(q) {
    if (q.ok) return true; const g = this.gl, e = this.par ??= g.getExtension('KHR_parallel_shader_compile') ?? 1; if (e !== 1 && !g.getProgramParameter(q.p, e.COMPLETION_STATUS_KHR)) return false;
    if (!g.getProgramParameter(q.p, g.LINK_STATUS)) throw Error(g.getShaderInfoLog(q.v) + g.getShaderInfoLog(q.f) + g.getProgramInfoLog(q.p)); for (let i = g.getProgramParameter(q.p, g.ACTIVE_UNIFORMS); i--;) { const n = g.getActiveUniform(q.p, i).name; q.u[n.replace('[0]', '')] = g.getUniformLocation(q.p, n); } return q.ok = true;
  }
  /** Prepara el rectángulo r (en px de la página, desde arriba a la izquierda). k: cuánto se descubre, de izquierda a derecha. Devuelve falso si no se ve. */
  zona(q, r, t = 0, k = 1) {
    if (!this.lista(q)) return false;
    const g = this.gl, d = this.d, H = this.c.height, x0 = Math.round(r.x * d), y0 = Math.round(H - (r.y + r.h) * d), w = Math.round(r.w * d), h = Math.round(r.h * d), a = Math.max(0, x0), b = Math.max(0, y0), c = Math.min(this.c.width, x0 + Math.round(w * k)), e = Math.min(H, y0 + h); if (c <= a || e <= b) return false;
    g.useProgram(q.p); g.enable(g.SCISSOR_TEST); g.scissor(a, b, c - a, e - b); g.viewport(0, 0, this.c.width, H); g.uniform4f(q.u.uZ, x0, y0, w, h); g.uniform1f(q.u.uD, d); if (q.u.uT) g.uniform1f(q.u.uT, t); return true;
  }
  limpia() { const g = this.gl; g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); }
  cubre() { this.gl.drawArrays(this.gl.TRIANGLES, 0, 3); }
}
