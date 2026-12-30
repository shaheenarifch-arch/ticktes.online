/* City guides: torn ticket edge, and attractions to punch. Punches stay in this browser only. */
{
  const $ = s => document.querySelector(s), box = $(".torn-ticket"), half = $(".torn-ticket .half"), name = $(".hero .name");
  const cut = () => {
    const x = half.clientWidth, H = half.clientHeight, r = innerWidth < 700 ? 11 : 17, edge = x - 9; let d = "", y = r, k = 0;
    while (y < H - r) { d += `L${(edge + (k % 2 ? 4 : -4) + Math.sin(k * 12.9) * 3).toFixed(1)} ${y.toFixed(1)}`; y += 7 + Math.sin(k * 4.7) * 2; k++; }
    half.style.clipPath = `path("M${r} 0L${edge - r} 0A${r} ${r} 0 0 0 ${edge} ${r}${d}L${edge} ${H - r}A${r} ${r} 0 0 0 ${edge - r} ${H}L${r} ${H}A${r} ${r} 0 0 0 0 ${H - r}L0 ${r}A${r} ${r} 0 0 0 ${r} 0Z")`;
    const room = edge - 2 * parseFloat(getComputedStyle($(".hero h1")).left), size = Math.min(H * .44, x * .27); let lo = 50, hi = 150;
    name.style.fontSize = size + "px"; name.style.fontStretch = "50%";
    if (name.offsetWidth > room) name.style.fontSize = size * room / name.offsetWidth + "px";
    else { for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; name.style.fontStretch = m + "%"; name.offsetWidth > room ? hi = m : lo = m; } name.style.fontStretch = lo + "%"; }
  };
  new ResizeObserver(cut).observe(half); document.fonts?.ready.then(cut);
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) box.addEventListener("pointermove", e => { const b = box.getBoundingClientRect(), u = (e.clientX - b.left) / b.width * 100, v = (e.clientY - b.top) / b.height * 100, s = $(".foil").style; s.setProperty("--fx", u + "%"); s.setProperty("--fy", v + "%"); s.setProperty("--gx", u + "%"); s.setProperty("--gy", v + "%"); });

  const list = $(".attr-list"), items = [...list.children], key = "ticktes-plan-" + document.body.dataset.city, title = li => li.querySelector("strong").textContent;
  let plan = []; try { plan = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) {}
  const bar = document.createElement("div"); bar.className = "count"; list.before(bar);
  bar.innerHTML = '<span role="status"><b></b> <span></span></span><a href="#city-pass">Is a city pass worth it?</a>';
  const draw = () => {
    items.forEach(li => { const on = plan.includes(title(li)), b = li.querySelector(".punch"); li.classList.toggle("on", on); b.textContent = on ? "Punched" : "Punch it"; b.setAttribute("aria-pressed", on); });
    const on = items.filter(li => li.classList.contains("on")), free = on.filter(li => "free" in li.dataset).length, paid = on.length - free;
    bar.querySelector("b").textContent = on.length ? `${paid} paid${free ? `, ${free} free` : ""}` : "Punch the places you want to see";
    bar.querySelector("span span").textContent = !on.length ? "We count the paid ones for you." : paid >= 3 ? "Three or more paid places is when a pass can pay off. Compare prices first." : "With one or two paid places, single tickets are often cheaper.";
  };
  items.forEach(li => {
    if ("free" in li.dataset) { const f = document.createElement("span"); f.className = "free"; f.textContent = "Free to visit"; li.append(f); }
    const g = document.createElement("i"); g.className = "gapfill"; const b = document.createElement("button"); b.type = "button"; b.className = "punch"; b.setAttribute("aria-describedby", li.id = "a" + items.indexOf(li)); li.append(g, b);
    b.onclick = () => { const t = title(li); plan = plan.includes(t) ? plan.filter(x => x !== t) : [...plan, t]; try { localStorage.setItem(key, JSON.stringify(plan)); } catch (e) {} draw(); };
  });
  draw();
}
