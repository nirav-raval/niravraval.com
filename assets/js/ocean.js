// Entrances for the homepage, About and Contributions. The content is always in
// the page: every entrance starts from, and ends on, the normal layout.
(() => {
  const root = document.documentElement;
  const page = document.querySelector(".site-page");
  const toggle = page.querySelector(".motion-toggle");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const out = "cubic-bezier(.22,1,.36,1)";
  const pop = "cubic-bezier(.34,1.56,.64,1)";
  const items =
    ".section-title,.recent-post,.results li,.chips li,.cred-grid h3,.cred-grid li,.badge-grid img,.why-text,.contact-panel>:not(.waves),.contrib-year";

  let choice = null;
  try { choice = localStorage.getItem("motion"); } catch {}
  let still = choice ? choice === "off" : reduced.matches;

  function setStill(on) {
    still = on;
    root.toggleAttribute("data-still", on);
    root.toggleAttribute("data-moving", !on);
    toggle.querySelector(".sr-only").textContent = on ? "Play animations" : "Pause animations";
    // Entrances under way jump to their end
    if (on) document.getAnimations().forEach((a) => { if (!a.animationName && !a.transitionProperty) a.finish(); });
  }
  setStill(still);
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    setStill(!still);
    try { localStorage.setItem("motion", still ? "off" : "on"); } catch {}
  });

  // Rest the parts of the scene that are scrolled out of view
  const scenes = new IntersectionObserver((entries) =>
    entries.forEach((e) => e.target.toggleAttribute("data-away", !e.isIntersecting)));
  page.querySelectorAll(".hero,.strip,.contact-panel").forEach((scene) => scenes.observe(scene));

  const start = (node, frames, duration, delay = 0, easing = out, more = {}) =>
    node.animate(frames, { duration, delay, easing, fill: "backwards", ...more });
  const from = (transform) => [{ opacity: 0, transform }, { opacity: 1, transform: "none" }];

  function countUp(node, delay) {
    const full = node.textContent;
    const end = parseInt(full, 10);
    const tail = full.replace(/^\d+/, "");
    node.style.minWidth = `${node.offsetWidth}px`;
    const begin = performance.now() + delay;
    (function step() {
      const p = still ? 1 : Math.min(1, Math.max(0, (performance.now() - begin) / 1500));
      node.textContent = p < 1 ? Math.round(end * (1 - (1 - p) ** 4)) + tail : full;
      if (p < 1) requestAnimationFrame(step);
    })();
  }

  function show(node, i) {
    if (node.matches(".badge-grid img")) start(node, from("scale(.4) rotate(-18deg)"), 700, i * 80, pop);
    else if (node.matches(".chips li")) start(node, from("scale(.7)"), 450, Math.min(i * 55, 600), pop);
    else if (node.matches(".results li")) {
      countUp(node.firstElementChild, i * 140);
      start(node, from("translateY(18px)"), 700, i * 140);
    } else if (node.matches(".recent-post")) {
      const picture = node.querySelector(".pic");
      if (picture) start(picture, [{ clipPath: "inset(100% 0 0 0 round 12px)" }, { clipPath: "inset(0 round 12px)" }], 900, i * 130);
      start(node, from("translateY(44px)"), 800, i * 130);
    } else if (node.matches(".contrib-year")) {
      const list = node.querySelector("ul");
      start(list, [{ transform: "scaleY(0)" }, { transform: "none" }], 1600, 0, "cubic-bezier(.4,0,.2,1)", { pseudoElement: "::before" });
      [...list.children].forEach((row, n) => {
        const delay = Math.min(n * 70, 900);
        start(row, from("translateX(28px)"), 600, delay);
        start(row, [{ transform: "scale(0)" }, { transform: "none" }], 500, 150 + delay, pop, { pseudoElement: "::before" });
      });
    } else start(node, from("translateY(22px)"), 700, Math.min(i * 55, 600));
  }

  // What is on screen plays now, the rest as it scrolls into view
  const watcher = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      watcher.unobserve(e.target);
      if (!still) show(e.target, i);
    });
  });
  function enter() {
    let i = 0;
    page.querySelectorAll(items).forEach((node) => {
      if (node.dataset.entered) return;
      node.dataset.entered = "1";
      if (node.getBoundingClientRect().top >= innerHeight) watcher.observe(node);
      else if (!still) show(node, i++);
    });
  }

  // The headline rises word by word
  const title = page.querySelector(".page-title");
  const words = title.textContent.trim().split(/\s+/).map((text) => {
    const word = document.createElement("span");
    word.className = "word";
    word.append(document.createElement("span"));
    word.firstChild.textContent = text;
    return word;
  });
  title.replaceChildren(...words.flatMap((word, i) => (i ? [" ", word] : [word])));

  if (!still) {
    words.forEach((word, i) => start(word.firstChild, [{ transform: "translateY(115%)" }, { transform: "none" }], 850, 120 + i * 65));
    page.querySelectorAll(".split-text>:not(.page-title),.page-lead").forEach((node, i) => start(node, from("translateY(16px)"), 700, 420 + i * 110));
    // Between the homepage and About the browser glides the photo across instead
    const before = window.navigation?.activation?.from?.url;
    const glides = "onpagereveal" in window && before && ["/", "/about/"].includes(new URL(before).pathname);
    const photo = page.querySelector(".split-photo");
    if (photo && !glides) start(photo, [{ transform: "translateY(110%) rotate(7deg)" }, { transform: "none" }], 1300, 150, "cubic-bezier(.3,1.3,.5,1)");
  }
  enter();

  // Contributions draws its list after GitHub answers, and again on every filter
  const list = page.querySelector("#contrib-list");
  if (list) new MutationObserver(enter).observe(list, { childList: true });
})();
