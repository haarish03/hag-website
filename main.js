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
    ["profit", "What the order sold for, what it cost and the entries that make up the cost."],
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

  // Four ways in, one record out. The state says what works today; keep it in step with "What works, and what is still coming".
  const line = (cells, mark) => `<tr>${cells.map((c, i) => `<td>${mark?.includes(i) ? `<mark>${c}</mark>` : c}</td>`).join("")}</tr>`;
  const order = [["Customer", "Sample Industries"], ["Their order number", "PO 4711"], ["Item", "A-20"], ["Quantity", "500"], ["Wanted by", "1 February"], ["Price each", "₹3,150"]];
  const sources = [
    { name: "Type it on screen", text: "A form that checks each entry", state: "Works today", c: "#ff7a18", icon: "M3 5h18v11H3zM8 20h8M12 16v4M7 9h6M7 12h9", title: "New sales order", fields: order,
      raw: `<div class="r-form"><p>New order</p>${order.slice(0, 5).map(([k, v]) => `<label>${k}<span><mark>${v}</mark></span></label>`).join("")}</div>` },
    { name: "Excel file", text: "Your .xlsx lists of orders, items and stock", state: "Coming next", c: "#12c98a", icon: "M4 3h16v18H4zM4 9h16M4 15h16M10 3v18", title: "New sales order", fields: order,
      raw: `<div class="r-sheet"><p>Sample Industries, January.xlsx</p><table>${line(["", "A", "B", "C", "D", "E"])}${line([1, "PO", "Item", "Qty", "Date", "Rate"])}${line([2, "4709", "B-11", "80", "20/1", "940"])}${line([3, "4711", "A-20", "500", "1/2", "3150"], [1, 2, 3, 4, 5])}${line([4, "4715", "C-07", "45", "9/2", "1200"])}${line([5, "", "", "", "", ""])}</table></div>` },
    { name: "Tally", text: "Invoices go out, what customers owe comes back", state: "Coming next", c: "#2f7bff", icon: "M5 4h14v16H5zM8 8h8M8 12h3M13 12h3M8 16h3M13 16h3", title: "Customer credit", fields: [["Customer", "Sample Industries"], ["Owes today", "₹2,40,000"], ["Credit limit", "₹20,00,000"], ["This order", "₹15,75,000"], ["Within the limit", "Yes"]],
      raw: `<div class="r-ledger"><p>Outstanding receivables</p><table>${line(["Party", "Amount"])}${line(["Kaveri Tools", "85,000"])}${line(["Sample Industries", "2,40,000"], [0, 1])}${line(["Nila Fabrics", "1,12,500"])}${line(["<b>Total</b>", "<b>4,37,500</b>"])}</table></div>` },
    { name: "Scanned PO", text: "A PDF or photo of the customer’s purchase order", state: "Planned", c: "#ff2e93", icon: "M6 3h9l4 4v14H6zM3 12h18M9 8h4", title: "New sales order, please check", fields: order,
      raw: `<div class="r-scan"><p><b>PURCHASE ORDER</b><mark>4711</mark></p><p>From: <mark>Sample Industries</mark></p><hr><p>Item <mark>A-20</mark> as per drawing</p><p>Qty <mark>500</mark> nos @ <mark>3,150</mark></p><p>Delivery on or before <mark>1 Feb</mark></p><em>Approved</em></div>` },
  ];
  const slot = $("sources"), wires = $("wires");
  slot.innerHTML = sources.map((s, i) => `<button role="tab" id="src-${i}" aria-controls="record" style="--c:${s.c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.icon}"/></svg><span><b>${s.name}</b>${s.text}</span><em class="${s.state === "Works today" ? "ok" : ""}">${s.state}</em></button>`).join("");
  const keys = [...slot.children];
  let chosen = 0, turning = 0, touched = false;
  const feed = (i, focus) => {
    const s = sources[i]; chosen = i;
    keys.forEach((b, n) => { b.setAttribute("aria-selected", n === i); b.tabIndex = n === i ? 0 : -1; });
    $("raw").innerHTML = `<div class="in" style="--c:${s.c}">${s.raw}</div>`;
    wires.innerHTML = Array.from({ length: 5 }, (_, n) => { const d = `M0 ${90 + n * 60}C50 ${90 + n * 60} 70 ${120 + n * 45} 120 ${120 + n * 45}`; return `<path d="${d}" stroke="${s.c}"/><path class="run" d="${d}" stroke="${s.c}" style="animation-delay:${0.35 + n * 0.16}s"/>`; }).join("");
    $("record").setAttribute("aria-labelledby", `src-${i}`);
    $("record").innerHTML = `<div class="top"><img src="brand/hag-logo-on-light.svg" width="126" height="60" alt="HAG Solutions"><span class="state ${s.state === "Works today" ? "ok" : ""}">${s.state}</span></div><h3>${s.title}</h3><dl>${s.fields.map(([k, v], n) => `<div style="animation-delay:${0.7 + n * 0.16}s"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
    if (focus) keys[i].focus();
  };
  keys.forEach((b, i) => {
    b.onclick = () => { touched = true; feed(i); };
    b.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); touched = true; feed((i + d + 4) % 4, true); } };
  });
  feed(0);
  // Shows the next one by itself until somebody chooses
  const parade = new IntersectionObserver(([e]) => { clearInterval(turning); if (e.isIntersecting && !still.matches) turning = setInterval(() => { if (!touched && !slot.matches(":focus-within") && !document.hidden) feed((chosen + 1) % 4); }, 5200); }, { threshold: 0.4 }); parade.observe(slot);

  const chain = [["Order", "sets aside free stock", "confirm the order"], ["Plan", "works out what to buy and make, by date", "accept or change it"], ["Buy", "fills in the purchase order", "place it with the supplier"], ["Make", "lists materials and steps", "record good pieces and scrap"],
    ["Inspect", "holds the lot back", "pass it or fail it"], ["Dispatch", "offers only released lots", "send the goods"], ["Cost", "adds up every entry", "see what the order earned"]];
  $("chain").innerHTML = chain.map(([name, hag, you], i) => `<li style="--c:${shades[i]}"><b>${name}</b><p><span>HAG</span>${hag}</p><p><span>You</span>${you}</p></li>`).join("");

  // The savings are worked out from what the visitor enters, and from nothing else
  const sliders = ["orders", "times", "minutes", "rate"].map((k) => $(`c-${k}`)), whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
  const work = () => {
    const [orders, times, minutes, rate] = sliders.map((s) => +s.value);
    sliders.forEach((s, i) => { s.previousElementSibling.textContent = i === 3 ? `₹${whole.format(rate)}` : whole.format(+s.value); s.style.setProperty("--at", `${(s.value - s.min) / (s.max - s.min) * 100}%`); });
    const now = orders * times * minutes / 60, hag = orders * minutes / 60, show = (h) => h < 10 ? h.toLocaleString("en-IN", { maximumFractionDigits: 1 }) : whole.format(h);
    $("r-hours").textContent = show(now - hag); $("r-money").textContent = `₹${whole.format((now - hag) * rate * 12)}`;
    $("t-now").textContent = `${show(now)} h`; $("t-hag").textContent = `${show(hag)} h`; $("b-now").style.width = "100%"; $("b-hag").style.width = `${100 / times}%`;
  };
  $("calc").oninput = work; $("calc").onsubmit = (e) => e.preventDefault(); work();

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

  // The 500 items go through the factory. The 3D part is large, so it is only fetched when the reader comes near.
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
      const logo = new Image(); logo.src = "brand/hag-logo-on-light.svg";
      const [{ build }] = await Promise.all([import("./factory.js"), document.fonts.load("600 60px Archivo"), logo.decode()]);
      plant = build({ canvas: $("plant"), stage, still, onStep, logo }); plant.go(progress); stage.classList.add("ready");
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
