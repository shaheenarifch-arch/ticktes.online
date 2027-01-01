/* Tear-a-ticket hero. Drag the stub, or press "Tear it off". Torn stubs are kept in this browser only. */
{
  const C = [
    {id:"boston", n:"Boston", w:"Museums, family attractions, historic sites and tours", h:"#1b34d8", t:"#fff"},
    {id:"new-york", n:"New York", w:"Observation decks, major museums and city passes", h:"#ff7a2e", t:"#160f38"},
    {id:"orlando", n:"Orlando", w:"Theme parks and family attractions", h:"#a9c8f2", t:"#160f38"},
    {id:"chicago", n:"Chicago", w:"Museums, observation decks and aquariums", h:"#00796f", t:"#fff"},
    {id:"las-vegas", n:"Las Vegas", w:"Shows, viewing attractions and tours", h:"#b3128c", t:"#fff"},
    {id:"los-angeles", n:"Los Angeles", w:"Studio attractions, museums and sightseeing", h:"#ffa6c4", t:"#160f38"}
  ];
  const $ = s => document.querySelector(s), root = document.documentElement;
  const stage = $(".stage"), ticket = $(".ticket"), main = $(".half.main"), stub = $(".half.stub"), perf = $(".perf");
  const slots = [...document.querySelectorAll(".slot")], calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const pic = c => $(`.slot[data-city="${c.id}"]`).dataset.pic;
  let cur = 0, torn = false, busy = false, got = [], drag = null, W = 0, H = 0;
  try { got = JSON.parse(localStorage.getItem("ticktes-stubs") || "[]").filter(x => C.some(c => c.id === x)); } catch (e) {}

  // Cut both halves from one outline so the torn edges match tooth for tooth.
  const cut = () => {
    W = stage.clientWidth; H = ticket.clientHeight;
    const x = Math.round(W * (W < 700 ? .74 : .78)), r = W < 700 ? 11 : 17, pad = 10, sw = W - x + pad;
    const teeth = []; let y = r, k = 0;
    while (y < H - r) { teeth.push([x + (k % 2 ? 4 : -4) + Math.sin(k * 12.9) * 3, y]); y += 7 + Math.sin(k * 4.7) * 2; k++; }
    const L = (a, o) => a.map(p => `L${(p[0] - o).toFixed(1)} ${p[1].toFixed(1)}`).join("");
    main.style.clipPath = `path("M${r} 0L${x - r} 0A${r} ${r} 0 0 0 ${x} ${r}${L(teeth, 0)}L${x} ${H - r}A${r} ${r} 0 0 0 ${x - r} ${H}L${r} ${H}A${r} ${r} 0 0 0 0 ${H - r}L0 ${r}A${r} ${r} 0 0 0 ${r} 0Z")`;
    const o = x - pad;
    stub.style.left = o + "px"; stub.style.width = sw + "px";
    stub.style.clipPath = `path("M${pad + r} 0L${sw - r} 0A${r} ${r} 0 0 0 ${sw} ${r}L${sw} ${H - r}A${r} ${r} 0 0 0 ${sw - r} ${H}L${pad + r} ${H}A${r} ${r} 0 0 0 ${pad} ${H - r}${L([...teeth].reverse(), o)}L${pad} ${r}A${r} ${r} 0 0 0 ${pad + r} 0Z")`;
    main.firstElementChild.style.width = stub.firstElementChild.style.width = W + "px";
    stub.firstElementChild.style.left = -o + "px";
    perf.style.cssText = `left:${x - 1}px;top:${r + 4}px;height:${H - 2 * r - 8}px`;
    fit(x);
  };
  // Stretch the city's name to fill the ticket, using the font's width axis.
  const fit = x => {
    const n = $(".name"), room = x - 2 * parseFloat(getComputedStyle($(".main .print")).left);
    let size = Math.min(H * .46, W * .2), lo = 50, hi = 150;
    n.style.fontSize = size + "px"; n.style.fontStretch = "50%";
    if (n.offsetWidth > room) n.style.fontSize = size * room / n.offsetWidth + "px";
    else { for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; n.style.fontStretch = m + "%"; n.offsetWidth > room ? hi = m : lo = m; } n.style.fontStretch = lo + "%"; }
    $(".what").style.maxWidth = room + "px";
  };
  const book = () => slots.forEach((s, i) => {
    const g = got.includes(C[i].id);
    s.classList.toggle("got", g); s.setAttribute("aria-pressed", i === cur);
    s.setAttribute("aria-label", `Show the ${C[i].n} ticket${g ? ", stub collected" : ""}`);
    if (g) s.style.setProperty("--pic", `url("${new URL(s.dataset.pic, document.baseURI)}")`);
  });
  const show = (i, feed) => {
    cur = i; torn = busy = false; const c = C[i];
    stage.classList.remove("torn"); stub.className = "half stub"; stub.style.transform = ""; stub.style.opacity = ""; stub.style.visibility = "";
    root.style.setProperty("--hue", c.h); root.style.setProperty("--on", c.t);
    document.querySelectorAll(".sheet img").forEach(m => { m.src = pic(c); m.alt = $(`.slot[data-city="${c.id}"]`).dataset.alt; });
    $(".name").textContent = c.n; $(".stub .print b").textContent = c.n; $(".what").textContent = c.w;
    $(".gap strong").textContent = `${c.n} is yours.`; $(".gap a").href = c.id; $(".gap a").textContent = `Open the ${c.n} guide`;
    $(".do .act").textContent = "Tear it off";
    if (feed && !calm) { ticket.classList.remove("feed"); void ticket.offsetWidth; ticket.classList.add("feed"); }
    cut(); book();
  };
  const next = () => { let i = (cur + 1) % 6; for (let k = 0; k < 6 && got.includes(C[i].id); k++) i = (i + 1) % 6; if (i === cur) i = (cur + 1) % 6; show(i, true); };
  const rip = (dx = 60, dy = 0) => {
    if (torn) return; torn = true; stub.classList.remove("back"); stub.classList.add("fly");
    requestAnimationFrame(() => { stub.style.transform = `translate(${dx + 260}px,${dy + H * .9}px) rotate(48deg)`; stub.style.opacity = 0; });
    if (!got.includes(C[cur].id)) got.push(C[cur].id);
    try { localStorage.setItem("ticktes-stubs", JSON.stringify(got)); } catch (e) {}
    stage.classList.add("torn"); $(".do .act").textContent = "Next ticket"; book();
    $("#said").textContent = `${C[cur].n} stub torn off. The guide link is ready.`;
    setTimeout(() => { if (torn) stub.style.visibility = "hidden"; }, 620);
  };
  stub.addEventListener("pointerdown", e => { if (torn || e.button) return; drag = {x: e.clientX, y: e.clientY, dx: 0, dy: 0}; stub.setPointerCapture(e.pointerId); stub.classList.remove("back"); });
  stub.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = drag.dx = Math.max(0, e.clientX - drag.x), dy = drag.dy = e.clientY - drag.y, lim = Math.min(110, W * .17), p = Math.min(1, dx / lim);
    // Hinged at the bottom corner until the last tooth gives, then it follows the hand.
    const free = Math.max(0, dx - lim);
    stub.style.transform = `translate(${p * 7 + free}px,${free ? dy * .6 : 0}px) rotate(${p * 13}deg)`;
    drag.p = p; perf.style.opacity = 1 - p;
  });
  const drop = () => { if (!drag) return; const d = drag; drag = null; perf.style.opacity = ""; if (d.p > .62) rip(d.dx, d.dy); else { stub.classList.add("back"); stub.style.transform = ""; } };
  stub.addEventListener("pointerup", drop); stub.addEventListener("pointercancel", () => { if (drag) { drag.p = 0; drop(); } });
  $(".do .act").onclick = () => torn ? next() : rip();
  $(".gap button").onclick = next;
  slots.forEach((s, i) => s.onclick = () => show(i, true));

  // Foil and tilt follow the pointer.
  const tilt = (u, v) => { const s = ticket.style; s.setProperty("--rx", (0.5 - v) * 5 + "deg"); s.setProperty("--ry", (u - .5) * 6 + "deg"); s.setProperty("--fx", u * 100 + "%"); s.setProperty("--fy", v * 100 + "%"); s.setProperty("--gx", u * 100 + "%"); s.setProperty("--gy", v * 100 + "%"); };
  if (!calm) {
    stage.addEventListener("pointermove", e => { const b = stage.getBoundingClientRect(); tilt((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); });
    stage.addEventListener("pointerleave", () => tilt(.7, .15));
  }
  // Start on the first city not torn yet.
  const first = C.findIndex(c => !got.includes(c.id)); show(first < 0 ? 0 : first, false);
  new ResizeObserver(() => { if (stage.clientWidth !== W || ticket.clientHeight !== H) cut(); }).observe(stage);
  document.fonts?.ready.then(cut);

  // Search: a city or a category opens its page; anything else filters the ticket strip.
  $("#find").addEventListener("submit", e => {
    e.preventDefault();
    const q = $("#q").value.trim().toLowerCase(), cat = $("#cat").value, city = q && C.find(c => c.n.toLowerCase().includes(q) || q.includes(c.n.toLowerCase()));
    if (city || (cat && !q)) { const a = document.createElement("a"); a.href = city ? city.id : cat; a.click(); return; }
    let hits = 0; document.querySelectorAll(".strip a").forEach(a => { a.hidden = !!q && !a.textContent.toLowerCase().includes(q); if (!a.hidden) hits++; });
    $(".none").hidden = hits > 0; $("#discover").scrollIntoView();
  });
}
