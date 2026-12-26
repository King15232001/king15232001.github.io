const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const nav = one("#nav"),
  menu = one("#menu");
function openMenu(value) {
  nav.classList.toggle("open", value);
  menu.setAttribute("aria-expanded", String(value));
}
menu.onclick = () => openMenu(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) openMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    openMenu(false);
    menu.focus();
  }
});
const sections = all("main section");
function highlight() {
  const active = sections
    .filter((e) => e.getBoundingClientRect().top <= window.innerHeight * 0.32)
    .pop();
  for (const link of all("nav a")) {
    const match = !!active && link.hash === "#" + active.id;
    link.classList.toggle("active", match);
    if (match) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", highlight, { passive: true });
highlight();
const tabs = all("[data-filter]");
tabs.forEach(
  (button) =>
    (button.onclick = () => {
      tabs.forEach((el) =>
        el.setAttribute("aria-pressed", String(el === button)),
      );
      const filter = button.dataset.filter;
      for (const el of all("[data-type]"))
        el.hidden = filter !== "all" && el.dataset.type !== filter;
    }),
);
const study = one("#study");
for (const button of all("[data-study]")) {
  button.onclick = () => {
    const card = button.closest("article");
    one("#studyTitle").textContent = card.querySelector("h3").textContent;
    study
      .querySelector(".body")
      .replaceChildren(card.querySelector("template").content.cloneNode(true));
    study.showModal();
    study.scrollTop = 0;
  };
}
one("#close").onclick = () => study.close();
study.addEventListener("click", (e) => {
  const r = study.getBoundingClientRect();
  if (
    e.target === study &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    study.close();
});
let notice;
one(".email button").onclick = async () => {
  const a = one(".email a");
  try {
    await navigator.clipboard.writeText(a.textContent);
    one("#feedback").textContent = "Email copied";
  } catch {
    window.getSelection().selectAllChildren(a);
    one("#feedback").textContent = "Email selected for copying";
  }
  clearTimeout(notice);
  notice = setTimeout(() => (one("#feedback").textContent = ""), 2800);
};
// Plot two families of contour lines at the edges of the profile.
const canvas = one("#sky"),
  ctx = canvas.getContext("2d");
function renderSky() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    dpr = Math.min(devicePixelRatio, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  let seed = 137;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < (w * h) / 4400; i++) {
    const x = rand() * w,
      y = rand() * h;
    if (Math.abs(x - w / 2) < w * 0.23 && y > h * 0.1 && y < h * 0.82) continue;
    ctx.fillStyle = "rgba(185,214,255," + (0.08 + rand() * 0.48) + ")";
    ctx.beginPath();
    ctx.arc(x, y, rand() * 1.2 + 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let side = 0; side < 2; side++) {
    ctx.save();
    if (side) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    const small = w < 780,
      span = w * (small ? 0.54 : 0.47),
      ink = side ? "171,127,255" : "73,205,249";
    let stroke = ctx.createLinearGradient(0, 0, span, 0);
    [
      [0, 0.48],
      [0.23, 0.63],
      [0.58, 0.27],
      [1, 0],
    ].forEach(([x, a]) =>
      stroke.addColorStop(x, "rgba(" + ink + "," + a + ")"),
    );
    ctx.strokeStyle = stroke;
    ctx.lineWidth = small ? 0.58 : 0.78;
    for (let j = 0; j < 45; j++) {
      const t = j / 44;
      ctx.beginPath();
      for (let i = 0; i <= 150; i++) {
        const u = i / 150,
          x = u * span;
        const offset = small ? 0.68 : side ? 0.51 : 0.55;
        const y =
          h *
          (offset +
            0.28 * u +
            0.18 * t +
            0.104 * Math.sin(u * 7 + t * 3.5 + (side ? 1.5 : 2.3)) * (1 - u) +
            0.13 * Math.sin(2 * u + (0.7 + t) * 2.2) * (1 - u));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}
new ResizeObserver(renderSky).observe(canvas);
