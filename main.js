{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion:reduce)");

  // Navigation
  const nav = $("nav"), burger = $("burger");
  const menu = (open) => { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); };
  burger.onclick = () => menu(!nav.classList.contains("open"));
  $("menu").onclick = () => menu(false);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { menu(false); burger.focus(); } });

  // Modules
  const modules = [
    ["Sales", "Customers, orders, reservations and dispatch, with the delivery date the plan can keep."],
    ["Planning", "Works out what to buy and make for every open order, then fits it to the hours your machines really have."],
    ["Purchasing", "Suppliers, purchase orders and part deliveries, with proposals for what your open orders still need."],
    ["Inventory", "Every lot, every movement and what it cost. Corrections need a reason and leave a trace."],
    ["Production", "Issue material, run each step, record good pieces and scrap. If a lot fails, make only what is missing."],
    ["Quality", "A final inspection releases a lot or blocks it. A blocked lot cannot be dispatched."],
    ["Costing", "Actual material, labour and machine cost, adding up to the margin of each order."],
  ];
  const shades = ["#ff8a55", "#ffa477", "#ffbe9b", "#ffd9c2", "#cdeee1", "#8fe3c6", "#5ad9b2", "#2fd0a0"];
  $("rows").innerHTML = modules.map(([name, text], i) => `<li style="--c1:${shades[i]};--c2:${shades[i + 1]}"><h3>${name}</h3><p>${text}</p></li>`).join("");

  // Product screens
  const screens = [
    ["overview", "Late orders, shortages, overloaded machines and failed lots. Each number opens the records it counts."],
    ["outlook", "Every order that will miss its date, how late it will be and what it is waiting for."],
    ["schedule", "What runs on each machine and when. No machine is booked for two jobs at once."],
    ["profit", "What the pump order sold for, what it cost and the entries that make up the cost."],
  ];
  const tabs = [...document.querySelectorAll("[role=tab]")], shot = $("shot");
  const show = (i, focus) => {
    tabs.forEach((t, n) => { t.setAttribute("aria-selected", n === i); t.tabIndex = n === i ? 0 : -1; });
    $("screen").setAttribute("aria-labelledby", tabs[i].id);
    shot.src = `images/${screens[i][0]}.webp`; shot.alt = `HAG screen: ${tabs[i].textContent}. ${screens[i][1]}`;
    $("caption").textContent = screens[i][1];
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.onclick = () => show(i);
    t.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show((i + d + tabs.length) % tabs.length, true); } };
  });
  show(0);

  // The strands inside the factory drawing
  $("threads").innerHTML = Array.from({ length: 17 }, (_, i) => {
    const k = i - 8, y = 360 + k * 9, wild = Math.sin(i * 2.4) * 44;
    return `<path opacity="${(0.45 + 0.5 * Math.abs(Math.sin(i * 1.7))).toFixed(2)}" d="M20 ${420 + wild + k * 3}C70 ${420 - wild} 90 ${y} 135 ${y}H255C300 ${y} 320 ${330 + k * 7} 419 ${330 + k * 7}"/>`;
  }).join("");

  // The sentence that darkens as it is read
  const say = $("say");
  say.innerHTML = say.textContent.split(" ").map((w) => `<span>${w}</span>`).join(" ");
  const words = [...say.children];

  // 500 pumps
  const N = 500, STOCK = 120, canvas = $("dots"), ctx = canvas.getContext("2d"), steps = [...$("steps").children];
  const C = { plain: [198, 209, 226], hot: [255, 106, 43], mint: [47, 208, 160], dim: [74, 98, 140] };
  const block = (i, cols, x, y, g) => [x + (i % cols) * g, y + Math.floor(i / cols) * g];
  let W = 0, H = 0, step = 0, since = 0, frame = 0, seen = false;
  // For each step: where dot i goes and its colour, and the labels.
  const layout = (s) => {
    const g = Math.min((W - 8) / 26.5, (H - 90) / 21), x0 = (W - g * 24) / 2, y0 = (H - g * 19) / 2 + 16;
    const wide = 25, label = (text, x, y, c = "#fff", big) => ({ text, x, y, c, big });
    const left = x0, right = x0 + g * 24;
    if (s === 0) return { r: g * 0.3, at: (i) => [...block(i, wide, x0, y0, g), C.plain], labels: [label("500 ordered", left, y0 - g * 1.5, "#fff", 1)] };
    if (s === 1) {
      const gap = g * 3.2, top = (H - g * 19 - gap) / 2 + 20, q = Math.min(g, (H - 130) / 22);
      return { r: q * 0.3, at: (i) => i < STOCK ? [...block(i, wide, x0, top + q, q === g ? g : q), C.mint] : [...block(i - STOCK, wide, x0, top + q * 5 + gap, q === g ? g : q), C.dim],
        labels: [label("120 in stock", left, top - q * 0.4, "#2fd0a0", 1), label("380 to make", left, top + q * 5 + gap - q * 1.4, "#fff", 1)] };
    }
    if (s === 2 || s === 3) {
      // The 380 stand in two groups at the two operations, then pass the gate. The 120 wait at the bottom.
      const q = g * 0.86, cols = 10, xa = left, xb = right - q * (cols - 1), top = H * 0.5 - q * 12.2, base = top + q * 22.6;
      const stock = (i) => [...block(i, 30, left, base, Math.min(q, (right - left) / 29)), C.mint];
      if (s === 2) return { r: q * 0.31, at: (i) => { if (i < STOCK) return stock(i); const n = i - STOCK; return n < 190 ? [...block(n, cols, xa, top + q * 1, q), C.hot] : [...block(n - 190, cols, xb, top + q * 1, q), [255, 178, 128]]; }, flow: [xa + q * cols, xb - q, top + q * 10],
        labels: [label("Assemble", xa, top - q * 0.7, "#ff8a55", 1), label("Pressure test", xb, top - q * 0.7, "#ffb280", 1), label("120 reserved", left, base - q * 1.2, "#2fd0a0")] };
      const gate = W / 2;
      return { r: q * 0.31, at: (i) => { if (i < STOCK) return stock(i); const n = i - STOCK; return n < 130 ? [...block(n, 7, xa, top + q * 1, q), [255, 178, 128]] : [...block(n - 130, 13, right - q * 12, top + q * 1, q), C.mint]; }, gate: [gate - q * 2.2, top, top + q * 20],
        labels: [label("Waiting", xa, top - q * 0.7, "#ffb280", 1), label("Passed", right - q * 12, top - q * 0.7, "#2fd0a0", 1), label("120 reserved", left, base - q * 1.2, "#2fd0a0")] };
    }
    if (s === 4) {
      // Five pallets of 100
      const q = Math.min(g * 0.74, (H - 150) / 25), size = q * 9, gx = (right - left - size * 3) / 2, top = H / 2 - q * 11.5;
      return { r: q * 0.36, at: (i) => { const p = Math.floor(i / 100), row = p < 3 ? 0 : 1, col = row ? p - 3 + 0.5 : p; return [...block(i % 100, 10, left + col * (size + gx), top + row * (size + q * 3.4) + q, q), C.mint]; },
        labels: [label("500 dispatched", left, top - q * 1.1, "#2fd0a0", 1)] };
    }
    const cost = 310; // 62 % of 500
    const q = Math.min(g, (H - 170) / 21), top = (H - q * 21) / 2 + 26;
    return { r: q * 0.32, at: (i) => { const m = i >= cost, n = m ? i - cost : i, y = m ? top + q * 15.6 : top; return [...block(n, wide, x0, y, q), m ? C.mint : C.dim]; },
      labels: [label("₹9,76,600 cost", left, top - q * 1.2, "#c6d1e2", 1), label("₹5,98,400 margin", left, top + q * 14.2, "#2fd0a0", 1)] };
  };
  const dots = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, c: [...C.plain], fx: 0, fy: 0, fc: [...C.plain], wait: ((i * 7919) % 500) / 500 * 420 }));
  let plan = null;
  const go = (s, jump) => {
    step = s; plan = layout(s); since = jump ? -1e6 : performance.now();
    dots.forEach((d) => { d.fx = d.x; d.fy = d.y; d.fc = [...d.c]; });
    steps.forEach((li, i) => li.classList.toggle("on", i === s));
    wake();
  };
  const ease = (x) => x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const paint = (now) => {
    frame = 0;
    if (!W || !plan) return;
    const t = now - since; ctx.clearRect(0, 0, W, H);
    const fade = still.matches ? 1 : Math.min(1, Math.max(0, (t - 500) / 500));
    if (plan.gate) { const [x, a, b] = plan.gate; ctx.globalAlpha = fade; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, a); ctx.lineTo(x, b); ctx.stroke(); }
    if (plan.flow) { const [a, b, y] = plan.flow; ctx.globalAlpha = fade; ctx.strokeStyle = "#ff8a55"; ctx.lineWidth = 2; ctx.setLineDash([2, 9]); ctx.lineCap = "round"; ctx.lineDashOffset = still.matches ? 0 : -now / 45; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.stroke(); ctx.setLineDash([]); }
    ctx.globalAlpha = 1;
    dots.forEach((d, i) => {
      const [x, y, c] = plan.at(i), k = still.matches ? 1 : ease(Math.min(1, Math.max(0, (t - d.wait) / 900)));
      d.x = d.fx + (x - d.fx) * k; d.y = d.fy + (y - d.fy) * k + Math.sin(k * Math.PI) * -18; d.c = c.map((v, n) => d.fc[n] + (v - d.fc[n]) * k);
      ctx.fillStyle = `rgb(${d.c.map(Math.round).join()})`; ctx.beginPath(); ctx.arc(d.x, d.y, plan.r, 0, 6.283); ctx.fill();
    });
    ctx.globalAlpha = fade;
    plan.labels.forEach((l) => { ctx.fillStyle = l.c; ctx.font = l.big ? `600 ${Math.max(18, Math.min(30, W / 22))}px Archivo, sans-serif` : `600 16px "Hanken Grotesk", sans-serif`; ctx.fillText(l.text, l.x - plan.r, l.y); });
    ctx.globalAlpha = 1;
    if (seen && !still.matches && (t < 1500 || plan.flow)) wake();
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(paint); };
  const fit = new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); go(step, true);
  }); fit.observe(canvas);
  const sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); sight.observe(canvas);
  document.fonts.ready.then(wake);

  // One scroll reader for everything
  let queued = 0;
  const scrolled = () => {
    queued = 0;
    nav.classList.toggle("solid", scrollY > innerHeight * 0.6);
    const box = say.getBoundingClientRect(), read = still.matches ? 1 : (innerHeight * 0.82 - box.top) / (box.height + innerHeight * 0.25);
    words.forEach((w, i) => w.classList.toggle("on", i / words.length < read));
    const line = innerHeight * (innerWidth < 960 ? 0.78 : 0.6);
    let now = 0; steps.forEach((li, i) => { if (li.getBoundingClientRect().top < line) now = i; });
    if (now !== step) go(now);
  };
  addEventListener("scroll", () => { queued ||= requestAnimationFrame(scrolled); }, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // The form writes a message in the visitor's own email or WhatsApp. Nothing is sent or stored by this page.
  const { email = "", whatsapp = "" } = window.HAG || {}, form = $("form"), status = $("status");
  if (!email && whatsapp) $("send").textContent = "Write on WhatsApp";
  form.onsubmit = (e) => {
    e.preventDefault();
    const fields = [...form.querySelectorAll("input,textarea")];
    fields.forEach((f) => f.setAttribute("aria-invalid", !f.value.trim()));
    const empty = fields.find((f) => !f.value.trim());
    if (empty) { status.textContent = "Please fill in the marked fields."; empty.focus(); return; }
    const v = Object.fromEntries(new FormData(form)), text = `${v.make}\n\n${v.name}, ${v.company}`;
    if (email) { location.href = `mailto:${email}?subject=${encodeURIComponent(`HAG demo for ${v.company}`)}&body=${encodeURIComponent(text)}`; status.textContent = "Your email program should open with the message ready to send."; }
    else if (whatsapp) { open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener"); status.textContent = "WhatsApp should open with the message ready to send."; }
    else status.textContent = "This preview has no contact address yet, so nothing was sent.";
  };
}
