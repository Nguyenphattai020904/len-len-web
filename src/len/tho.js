// Thợ vẽ len: dựng sợi len xoắn bằng WebGL2. Một khung vẽ ẩn dùng chung cho cả trang, vẽ xong chép qua nơi cần.
// Ba lượt: sợi, bóng của sợi này đổ lên sợi nằm dưới, rồi lông tơ.
import { COT } from "./mui.mjs";

const VAO = `#version 300 es
precision highp float;
layout(location=0) in vec2 goc;   // x: 0 đầu này, 1 đầu kia; y: -1..1 bề ngang sợi
layout(location=1) in vec3 p0; layout(location=2) in vec3 t0; layout(location=3) in vec4 k0; // chiều dài, mũi, cuộn, bán kính
layout(location=4) in vec3 p1; layout(location=5) in vec3 t1; layout(location=6) in vec4 k1;
uniform mat4 nhin; uniform vec4 khung; uniform vec4 mauMoi[4]; uniform vec4 mauCu[4]; uniform vec4 quet; uniform float net; uniform highp int luot;
out float v; out float u; out vec2 h; out vec3 mau; out float mo; out float do_;
float bam(float x){ return fract(sin(x*12.9898)*43758.5453); }
void main(){
  int nhom = int(k0.z + .01);
  if (k0.z < -.5) { gl_Position = vec4(2.,2.,2.,1.); return; }
  mau = k0.y < quet[nhom] ? mauMoi[nhom].rgb : mauCu[nhom].rgb;
  mau *= mix(vec3(.36,.27,.36), vec3(1.), clamp(fract(k0.z)*2.5, 0., 1.)); // trong kẽ thì tối
  vec3 p = mix(p0,p1,goc.x), t = normalize(mix(t0,t1,goc.x));
  float r = mix(k0.w,k1.w,goc.x);
  vec3 c = (nhin*vec4(p,1.)).xyz, d = mat3(nhin)*t;
  float ty = length(vec3(nhin[0][0],nhin[1][0],nhin[2][0]));
  d = normalize(d); r *= ty;
  float L = length(d.xy);
  vec2 n = L > 1e-3 ? vec2(-d.y,d.x)/L : vec2(1.,0.);
  v = goc.y; u = mix(k0.x,k1.x,goc.x); h = vec2(n); mo = 1.; do_ = d.z;
  if (luot == 0) {
    c.xy += n*v*r; c.z += sqrt(max(0.,1.-v*v))*r;
  } else if (luot == 1) {
    c.xy += n*v*r*2.5 + vec2(.32,-.42)*r; c.z -= r*.55;
  } else if (luot == 3) {
    c.xy += n*v*r*1.5; c.z -= r*.1;
  } else {
    // một sợi lông tơ mọc ra từ thân, cong theo số ngẫu nhiên của chính nó
    float s = bam(k0.x*7.13+k0.y), s2 = bam(k0.x*3.71+1.7), s3 = bam(k0.y*5.3+k0.x);
    float a = (s-.5)*3.0, q = goc.x;
    vec2 ra = n*sin(a), doc = d.xy*(s2-.5)*1.6;
    float lm = r*(.4+1.5*s3*s3*s3);
    vec2 cong = vec2(-ra.y,ra.x)*(s2-.5)*1.5;
    c = (nhin*vec4(p0,1.)).xyz;
    c.xy += n*sin(a)*r*.93 + (ra+doc)*lm*q + cong*lm*q*q;
    c.z += cos(a)*r + r*.1;
    vec2 huong = normalize(ra+doc+cong*2.*q+1e-4);
    float be = max(r*.045, net*.55);
    c.xy += vec2(-huong.y,huong.x)*goc.y*be;
    mo = (1.-q*.75)*min(1., r*.045/be*1.6)*.7;
  }
  gl_Position = vec4(c.xy*khung.xy+khung.zw, -c.z*.02, 1.);
}`;
const RA = `#version 300 es
precision highp float;
in float v; in float u; in vec2 h; in vec3 mau; in float mo; in float do_;
uniform highp int luot; uniform float bk;
out vec4 ra;
float bam(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float nhieu(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(bam(i),bam(i+vec2(1,0)),f.x),mix(bam(i+vec2(0,1)),bam(i+vec2(1,1)),f.x),f.y); }
void main(){
  if (luot == 1) { float a = 1.-abs(v); a = a*a*(3.-2.*a)*.5; ra = vec4(vec3(.16,.05,.2)*a*.55, a); return; }
  if (luot == 3) {
    float m = abs(v)*1.5, q = clamp((1.5-m)/.5,0.,1.);
    float x = nhieu(vec2(u*26.+m*5.*sign(v), m*3.+sign(v)*9.))*.6 + nhieu(vec2(u*55.-m*9., m*5.))*.4;
    float b = smoothstep(1.-q*.75, 1.25-q*.75, x+.1)*q*.6;
    ra = vec4(sqrt(mau*.82+.03)*b, b); return; }
  float sang = dot(mau, vec3(.3,.59,.11));
  if (luot == 2) { vec3 c = sqrt(mau*.9+.1+.06*(1.-sang)); ra = vec4(c*mo, mo); return; }
  float nz = sqrt(max(0.,1.-v*v));
  float a = asin(clamp(v,-1.,1.));
  // ba tao xoắn vào nhau: ranh giữa hai tao chạy chéo qua thân sợi
  float ph = u*2.9 + a*.56;
  float ro = 1.-smoothstep(.3,.75,fwidth(ph));
  float f = fract(ph)*2.-1.; float ds = u*.56/(bk*bk) - a*2.9/bk; // ds: chạy dọc theo tao
  vec2 g = normalize(vec2(2.9, .56/max(nz,.3)/bk));
  vec2 doc = vec2(h.y,-h.x);
  vec3 N = vec3(h*v, nz);
  N.xy += (doc*g.x + h*g.y)*f*.62*ro;
  float mn = 1.-smoothstep(.25,.9,fwidth(ph*5.));                // nhỏ quá thì bỏ thớ, khỏi lấm tấm
  float so = (nhieu(vec2(f*5.5+floor(ph)*9., ds*.05)) - .5)*mn;    // thớ len chạy dọc theo tao
  float to = (nhieu(vec2(f*11.+floor(ph)*17., ds*.11)) - .5)*mn;
  N.xy += (doc*g.x + h*g.y)*(so*1.1+to*.9);
  N = normalize(N);
  float d = dot(N, normalize(vec3(-.42,.62,.66)))*.5+.5;
  float khe = smoothstep(1.,.62,abs(f));
  d *= mix(1., .52+.48*khe, ro);
  d *= .5+.5*smoothstep(0.,.55,nz);
  d = clamp(d*1.12+.02+(so*.16+to*.2),0.,1.15);
  vec3 b = mau;
  vec3 toi = b*vec3(.30,.17,.27)+vec3(.012,.004,.02);
  vec3 c = d < .62 ? mix(toi, b*.86, smoothstep(.12,.62,d)) : mix(b*.86, b*1.05+.05*(1.-b), (d-.62)/.5);
  c += (1.-sang)*(1.-sang)*.075*pow(d,3.);              // len tối vẫn thấy mũi
  ra = vec4(sqrt(clamp(c,0.,1.)),1.);
}`;

const HANG = [-1, -0.7, 0, 0.7, 1];
export const mauLen = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2);

export function taoTho() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const P = gl.createProgram();
  for (const [loai, ma] of [[gl.VERTEX_SHADER, VAO], [gl.FRAGMENT_SHADER, RA]]) {
    const s = gl.createShader(loai);
    gl.shaderSource(s, ma);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(P, s);
  }
  gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return console.warn(gl.getProgramInfoLog(P)), null;
  gl.useProgram(P);
  const U = Object.fromEntries(["nhin", "khung", "mauMoi", "mauCu", "quet", "net", "luot", "bk"].map((x) => [x, gl.getUniformLocation(P, x)]));

  const goc = gl.createBuffer();
  const chi = gl.createBuffer();
  const manh = [0, 1].flatMap((x) => HANG.map((y) => [x, y])).flat();
  const cs = HANG.slice(1).flatMap((_, i) => [i, i + 5, i + 1, i + 1, i + 5, i + 6]);
  // lông tơ: một dải bốn đốt
  const long = [0, 0.33, 0.67, 1].flatMap((x) => [[x, -1], [x, 1]]).flat();
  const cl = [0, 1, 2].flatMap((i) => [0, 2, 1, 1, 2, 3].map((k) => 10 + i * 2 + k));
  gl.bindBuffer(gl.ARRAY_BUFFER, goc);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...manh, ...long]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, chi);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array([...cs, ...cl]), gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const buoc = COT * 4;
  function vao(buf, nhay) {
    const o = gl.createVertexArray();
    gl.bindVertexArray(o);
    gl.bindBuffer(gl.ARRAY_BUFFER, goc);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, chi);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (const [i, cot] of [[0, 0], [1, 1]]) {
      for (const [j, so, lech] of [[1, 3, 0], [2, 3, 3], [3, 4, 6]]) {
        const l = j + i * 3;
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, so, gl.FLOAT, false, buoc * nhay, (cot * COT + lech) * 4);
        gl.vertexAttribDivisor(l, 1);
      }
    }
    return o;
  }
  const NHAY = 1; // mỗi mẫu mọc một sợi lông tơ
  let [W, H] = [1, 1]; // phần khung đang dùng, tính từ góc trên trái. Khung chỉ nới ra chứ không thu lại
  return {
    canvas,
    gl,
    /** Đưa hình lên bộ nhớ của card đồ họa. */
    nap(mau) {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, mau instanceof Float32Array ? mau : new Float32Array(mau), gl.STATIC_DRAW);
      return { so: mau.length / COT, day: vao(buf, 1), long: vao(buf, NHAY), buf };
    },
    bo(h) {
      gl.deleteBuffer(h.buf);
      gl.deleteVertexArray(h.day);
      gl.deleteVertexArray(h.long);
    },
    /** Dọn một mảng w x h để vẽ. */
    co(w, h) {
      [W, H] = [w, h];
      if (canvas.width < w || canvas.height < h) [canvas.width, canvas.height] = [Math.max(canvas.width, w), Math.max(canvas.height, h)];
      gl.viewport(0, canvas.height - h, w, h);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, canvas.height - h, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    },
    /** Món vẽ sau nằm hẳn lên trên món vẽ trước. */
    lenTren: () => gl.clear(gl.DEPTH_BUFFER_BIT),
    /** Chép mảng vừa vẽ qua một canvas trên trang. */
    chep(c) {
      if (c.width !== W || c.height !== H) [c.width, c.height] = [W, H];
      const x = c.getContext("2d");
      x.clearRect(0, 0, W, H);
      x.drawImage(canvas, 0, 0, W, H, 0, 0, W, H);
    },
    /**
     * Vẽ một hình lên khung đang có. o: { nhin: ma trận 4x4, tl: bao nhiêu điểm ảnh một đơn vị, x, y: gốc hình nằm ở đâu (điểm ảnh, từ góc trên trái),
     * mau, mauCu: bốn màu, quet: mỗi cuộn đã đổi màu tới mũi nào, toi: vẽ tới mẫu thứ mấy, long: có vẽ lông tơ không }
     */
    ve(h, o) {
      const toi = Math.min(h.so - 1, Math.floor(o.toi ?? h.so));
      if (toi < 1) return;
      gl.uniformMatrix4fv(U.nhin, false, o.nhin);
      gl.uniform4f(U.khung, (2 * o.tl) / W, (2 * o.tl) / H, (2 * o.x) / W - 1, 1 - (2 * o.y) / H);
      gl.uniform4fv(U.mauMoi, o.mau.flatMap((c) => [...c, 1]));
      gl.uniform4fv(U.mauCu, (o.mauCu ?? o.mau).flatMap((c) => [...c, 1]));
      gl.uniform4fv(U.quet, o.quet ?? [1e9, 1e9, 1e9, 1e9]);
      gl.uniform1f(U.net, 1 / o.tl);
      gl.uniform1f(U.bk, o.bk ?? 0.185);
      gl.bindVertexArray(h.day);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.uniform1i(U.luot, 0);
      gl.disable(gl.BLEND);
      gl.drawElementsInstanced(gl.TRIANGLES, 24, gl.UNSIGNED_BYTE, 0, toi);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.uniform1i(U.luot, 1);
      gl.drawElementsInstanced(gl.TRIANGLES, 24, gl.UNSIGNED_BYTE, 0, toi);
      if (o.long !== false && o.tl > 14) {
        gl.uniform1i(U.luot, 3);
        gl.drawElementsInstanced(gl.TRIANGLES, 24, gl.UNSIGNED_BYTE, 0, toi);
        gl.bindVertexArray(h.long);
        gl.uniform1i(U.luot, 2);
        gl.drawElementsInstanced(gl.TRIANGLES, 18, gl.UNSIGNED_BYTE, 24, Math.floor((toi - 1) / NHAY));
      }
      gl.depthMask(true);
    },
  };
}

/** Ma trận xoay: nghiêng quanh trục ngang, xoay quanh trục dọc, rồi quay trong mặt phẳng. */
export function xoay(nghieng = 0, ngang = 0, quay = 0) {
  const [a, b, c] = [nghieng, ngang, quay];
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  // Rz(c) * Rx(a) * Ry(b), xếp theo cột
  return new Float32Array([
    cc * cb - sc * sa * sb, sc * cb + cc * sa * sb, -ca * sb, 0,
    -sc * ca, cc * ca, sa, 0,
    cc * sb + sc * sa * cb, sc * sb - cc * sa * cb, ca * cb, 0,
    0, 0, 0, 1,
  ]);
}
