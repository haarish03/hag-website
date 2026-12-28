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
  const shades = ["#ff9a4d", "#ff8f9c", "#ff86be", "#c79bff", "#9db1ff", "#7fc4ff", "#5fdcdc", "#5fe3b0"];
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

  // Scattered facts fly into one list. Each has a place around the text, in shares of the area, and a row in the list.
  const mess = $("mess"), area = mess.querySelector(".mess-area"), panel = $("panel"), rows = [...panel.querySelectorAll("li")], bits = [...mess.querySelectorAll(".bit")];
  const places = { wide: [[-0.365, -0.12, -7], [-0.185, 0.2, 5], [0.02, -0.06, -4], [0.21, 0.2, 7], [0.375, -0.13, -6]], tall: [[-0.2, -0.32, -7], [0.24, -0.2, 6], [-0.23, 0.08, -4], [0.25, 0.22, 7], [-0.14, 0.42, 5]] };
  const flow = (x) => x * x * (3 - 2 * x);
  const gather = () => {
    const box = mess.getBoundingClientRect(), p = still.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.12 - box.top) / (box.height - innerHeight)));
    const w = area.clientWidth, h = area.clientHeight, small = innerWidth < 960, spots = small ? places.tall : places.wide;
    bits.forEach((bit, i) => {
      const k = flow(Math.min(1, Math.max(0, (p - 0.24 - i * 0.065) / 0.3))), [x, y, turn] = spots[i], row = rows[i].offsetTop + rows[i].offsetHeight / 2 - panel.offsetHeight / 2;
      bit.style.transform = `translate(-50%,-50%) translate(${x * w * (1 - k)}px,${y * h * (1 - k) + row * k - Math.sin(k * Math.PI) * 60}px) rotate(${turn * (1 - k) + k * 6}deg) scale(${(small ? 0.74 : Math.min(1.5, w / 1080, h / 330)) * (1 - k * 0.8)})`;
      bit.style.opacity = Math.min(1, (1 - k) * 5); rows[i].classList.toggle("on", k > 0.93);
    });
    const open = Math.min(1, Math.max(0, (p - 0.32) / 0.14)); panel.style.opacity = open; panel.style.transform = `translate(-50%,-50%) scale(${0.86 + 0.14 * flow(open)})`;
    mess.classList.toggle("tidy", p > 0.56);
  };

  // The 500 pumps walk through the factory. The 3D part is large, so it is only fetched when the reader comes near.
  const steps = [...$("steps").children], stage = $("stage"), hud = $("hud");
  const ramp = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const counters = [["Ordered", () => 500, ""], ["In stock", (p) => 120 * ramp(0.5, 1, p)], ["Made", (p) => 380 * ramp(1.4, 1.95, p)], ["Passed", (p) => 380 * ramp(2.4, 2.95, p)],
    ["Dispatched", (p) => 500 * ramp(3.4, 3.95, p)], ["Margin", (p) => 38 * ramp(4.75, 4.95, p), "%"]];
  hud.innerHTML = counters.map(([name]) => `<li><b>0</b><span>${name}</span></li>`).join("");
  const cells = [...hud.querySelectorAll("b")];
  const onStep = (p) => {
    counters.forEach(([, value, unit = ""], i) => { const text = Math.round(value(p)) + unit; if (cells[i].textContent !== text) cells[i].textContent = text; hud.children[i].classList.toggle("on", i === Math.round(p)); });
    steps.forEach((li, i) => li.classList.toggle("on", i === Math.round(p)));
  };
  let plant = null, progress = 0;
  onStep(0);
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    try {
      const [{ build }] = await Promise.all([import("./factory.js"), document.fonts.load("600 60px Archivo")]);
      plant = build({ canvas: $("plant"), stage, still, onStep }); plant.go(progress); stage.classList.add("ready");
    } catch (error) { console.warn("The 3D factory is off:", error); stage.classList.add("flat"); }
  }, { rootMargin: "120% 0px" }); near.observe($("factory"));

  // One scroll reader for everything
  let queued = 0;
  const scrolled = () => {
    queued = 0;
    nav.classList.toggle("solid", scrollY > innerHeight * 0.6);
    gather();
    const walk = $("steps").getBoundingClientRect(), each = walk.height / steps.length;
    progress = Math.min(5, Math.max(0, (innerHeight / 2 - walk.top) / each - 0.5));
    if (plant) plant.go(progress); else onStep(progress);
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
