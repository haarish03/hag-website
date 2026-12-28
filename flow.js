// The hero: loose strands on the left climb and settle into ordered ones on the right, like the ribbon of the HAG logo, in its colours.
{
  const hero = document.getElementById("top"), canvas = document.getElementById("flow"), holder = document.getElementById("stations");
  const still = matchMedia("(prefers-reduced-motion:reduce)");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "low-power", preserveDrawingBuffer: false });
  const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // The middle of the stream in clip space. The shader has the same function; keep them equal.
  const path = (t, tall) => tall ? [-1.25 + 2.5 * t, -0.9 + 0.62 * smooth(0.3, 0.78, t)] : [-1.15 + 2.3 * t, -0.74 + 1.12 * smooth(0.36, 0.82, t)];

  const icons = {
    Order: "M6 3h9l4 4v14H6zM9 12h7M9 16h7", Plan: "M4 6h9M8 12h11M5 18h8", Buy: "M4 5h2l2 11h10l2-8H7M10 20h.01M16 20h.01",
    Make: "M4 20V10l5 3V10l5 3V5h5v15z", Inspect: "M5 12l4.5 4.5L19 7", Dispatch: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19h.01M17 19h.01",
  };
  const colours = ["#ff6db0", "#d48bff", "#a894ff", "#7fb0ff", "#58c8ff", "#3fe0ae"];
  const chips = Object.entries(icons).map(([name, d], i) => {
    const s = document.createElement("span");
    s.style.setProperty("--c", colours[i]);
    s.innerHTML = `<i><svg viewBox="0 0 24 24"><path d="${d}"/></svg></i><b>${name}</b>`;
    return holder.appendChild(s);
  });
  const place = (time) => {
    const w = hero.clientWidth, h = hero.clientHeight, tall = w < 960;
    chips.forEach((s, i) => {
      const [x, y] = path((tall ? 0.17 : 0.4) + i * (tall ? 0.125 : 0.088), tall);
      const lift = (i % 2 ? 1 : -1) * (tall ? 30 : 46) + Math.sin(time * 0.7 + i * 1.7) * 6;
      s.style.transform = `translate(${(x * 0.5 + 0.5) * w - 22}px,${(0.5 - y * 0.5) * h - 22 + lift}px)`;
    });
  };

  const common = `
    uniform float time, tall, calm;
    vec2 mid(float t){ return tall>.5 ? vec2(-1.25+2.5*t, -.9+.62*smoothstep(.3,.78,t)) : vec2(-1.15+2.3*t, -.74+1.12*smoothstep(.36,.82,t)); }
    float h(float n){ return fract(sin(n*127.1)*43758.5453); }
    vec3 heat(float t){ vec3 a=vec3(1.,.42,.06), b=vec3(1.,.16,.52), c=vec3(.52,.27,1.), d=vec3(.16,.50,1.), e=vec3(.06,.84,.60);
      return t<.3 ? mix(a,b,smoothstep(.04,.3,t)) : t<.52 ? mix(b,c,smoothstep(.3,.52,t)) : t<.72 ? mix(c,d,smoothstep(.52,.72,t)) : mix(d,e,smoothstep(.72,.93,t)); }
    // k: strand 0..1. Loose at the start, evenly spaced at the end.
    vec2 strand(float k, float t, out float depth){
      float s = h(k*91.7+3.), order = clamp(smoothstep(.28,.8,t)+calm,0.,1.), a = time*.16;
      float loose = sin(t*5.2+s*6.28+a*1.7)*.17 + sin(t*11.3-s*17.+a*2.3)*.075 + sin(t*2.1+s*31.+a)*.16;
      float neat = (k-.5)*.34 + sin(t*6.-a*3.+k*2.6)*.022;
      depth = mix(.5+.5*sin(t*6.+s*20.+a*2.), .55+.45*sin(k*9.+t*5.-a*4.), order);
      vec2 p = mid(t);
      float slope = tall>.5 ? .0 : smoothstep(.36,.59,t)*(1.-smoothstep(.59,.82,t));
      float off = mix(loose, neat, order)*(tall>.5 ? .62 : 1.);
      return p + vec2(-off*slope*.55, off*(1.-slope*.35));
    }`;
  const build = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, "#version 300 es\nprecision highp float;" + src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (const n of ["time", "tall", "calm", "count", "width", "dpr", "aspect"]) u[n] = gl.getUniformLocation(p, n);
    return { p, u };
  };

  const start = () => {
    const SEG = 180;
    // Strands are thin quads, so that their width does not depend on the screen. Vertex and strand come from the built-in ids.
    const lines = build(`${common} uniform float count,width,aspect; out vec3 col; out float edge; out float a;
      void main(){ float t=float(gl_VertexID/2)/${SEG}.; edge=float(gl_VertexID%2)*2.-1.; float k=(float(gl_InstanceID)+.5)/count, d,e;
        vec2 p=strand(k,t,d), q=strand(k,min(t+.004,1.004),e); vec2 dir=normalize((q-p)*vec2(aspect,1.)); vec2 n=vec2(-dir.y/aspect,dir.x);
        gl_Position=vec4(p+n*edge*width*(.5+d),0.,1.); col=heat(t); a=(.12+.88*d*d)*smoothstep(0.,.06,t); }`,
      `uniform float count; in vec3 col; in float edge; in float a; out vec4 o; uniform float dpr; void main(){ float f=1.-abs(edge); o=vec4(col*a*f*f*dpr,1.); }`);
    const sparks = build(`${common} uniform float count,dpr; out vec3 col; out float a;
      void main(){ float i=float(gl_InstanceID), r=h(i*1.31), t=fract(h(i*7.7)+time*(.010+.022*r)), d; float k=(floor(h(i*3.1)*110.)+.5)/110.;
        vec2 p=strand(k,t,d); gl_Position=vec4(p,0.,1.); gl_PointSize=(1.6+pow(h(i*5.3),9.)*13.)*dpr*(.6+d); col=mix(heat(t),vec3(1.),.35); a=(.35+.65*d)*smoothstep(0.,.05,t)*(1.-smoothstep(.95,1.,t)); }`,
      `in vec3 col; in float a; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.; float g=exp(-r*r*5.)-.0067; o=vec4(col*a*max(g,0.)*1.3,1.); }`);
    gl.bindVertexArray(gl.createVertexArray());
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    let calm = 0, seen = true, frame = 0;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.75); canvas.width = Math.round(hero.clientWidth * d); canvas.height = Math.round(hero.clientHeight * d); return d; };
    let dpr = size();
    const draw = (time) => {
      const w = canvas.width, h = canvas.height, tall = hero.clientWidth < 960 ? 1 : 0;
      gl.viewport(0, 0, w, h); gl.clearColor(0.039, 0.071, 0.125, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      const use = ({ p, u }, count, width, gain) => { gl.useProgram(p); gl.uniform1f(u.time, time); gl.uniform1f(u.tall, tall); gl.uniform1f(u.calm, calm); gl.uniform1f(u.count, count); gl.uniform1f(u.width, width); gl.uniform1f(u.dpr, gain); gl.uniform1f(u.aspect, w / h); };
      const px = 2 / hero.clientHeight;
      use(lines, 16, px * 46, 0.055); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2 + 2, 16);
      use(lines, 110, px * 1.5, 0.62); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2 + 2, 110);
      use(sparks, 700, 0, dpr); gl.drawArraysInstanced(gl.POINTS, 0, 1, 700);
      place(time);
    };
    const tick = (now) => { frame = 0; calm = Math.min(1, scrollY / innerHeight) * 0.9; draw(now / 1000 + 20); if (seen && !still.matches && !document.hidden) frame = requestAnimationFrame(tick); };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const sizes = new ResizeObserver(() => { dpr = size(); wake(); }); sizes.observe(hero);
    const sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); sight.observe(hero);
    document.addEventListener("visibilitychange", wake); still.addEventListener("change", wake);
    canvas.addEventListener("webglcontextlost", () => { canvas.hidden = true; hero.classList.add("still"); });
  };
  const fallback = () => { canvas.hidden = true; hero.classList.add("still"); place(0); addEventListener("resize", () => place(0)); };
  if (gl) { try { start(); } catch (error) { console.warn("Hero drawing is off:", error); fallback(); } } else fallback();
}
