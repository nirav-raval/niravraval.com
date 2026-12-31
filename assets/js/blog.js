// Topic buttons and entrances for the blog page. Without this script the page
// simply lists every post.
(() => {
  const page = document.querySelector(".blog-page");
  const buttons = [...page.querySelectorAll(".topics button")];
  const posts = [...page.querySelectorAll(".post-grid li")];
  const more = page.querySelector(".more-row");
  const step = Number(page.querySelector(".post-grid").dataset.step);
  let topic = "";
  let limit = step;
  const status = page.querySelector("[role=status]");
  const out = "cubic-bezier(.22,1,.36,1)";

  // Same choice as the pause button on the ocean pages
  let choice = null;
  try { choice = localStorage.getItem("motion"); } catch {}
  const still = choice ? choice === "off" : matchMedia("(prefers-reduced-motion: reduce)").matches;

  const play = (node, frames, duration, delay = 0) => {
    if (!still) node.animate(frames, { duration, delay, easing: out, fill: "backwards" });
  };
  const rise = (node, delay = 0) =>
    play(node, [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], 800, delay);

  // Shows the first posts of the topic, and the button only when there are more
  function apply() {
    const matches = posts.filter((p) => topic === "" || p.dataset.topic === topic);
    const shown = matches.slice(0, limit);
    posts.forEach((p) => { p.hidden = !shown.includes(p); });
    more.hidden = matches.length <= limit;
    return { matches, shown };
  }

  function update() {
    const before = new Map(posts.filter((p) => !p.hidden).map((p) => [p, p.getBoundingClientRect()]));
    buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.topic === topic));
    posts.forEach((p) => p.getAnimations().forEach((a) => a.cancel()));
    const { matches, shown } = apply();
    let added = 0;
    shown.forEach((p) => {
      const old = before.get(p);
      const now = p.getBoundingClientRect();
      // Posts that stay glide to their new place, the others grow in
      if (old) play(p, [{ transform: `translate(${old.left - now.left}px, ${old.top - now.top}px)` }, { transform: "none" }], 650);
      else play(p, [{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "none" }], 500, 120 + 40 * added++);
    });
    status.textContent = `Showing ${shown.length} of ${matches.length} ${matches.length === 1 ? "post" : "posts"}`;
    return shown;
  }
  buttons.forEach((b) => b.addEventListener("click", () => {
    topic = b.dataset.topic;
    limit = step;
    update();
  }));
  more.firstElementChild.addEventListener("click", () => {
    const next = limit;
    limit += step;
    // Keyboard users carry on from the first new post
    update()[next].querySelector("a").focus({ preventScroll: true });
  });
  apply();
  page.querySelector(".topics").hidden = buttons.length < 3;

  // What is on screen plays now, the rest as it scrolls into view
  const watcher = new IntersectionObserver((entries) =>
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      watcher.unobserve(e.target);
      rise(e.target.firstElementChild, i * 70);
    }));
  rise(page.querySelector(".page-title"));
  rise(page.querySelector(".page-lead"), 90);
  buttons.forEach((b, i) => rise(b, 150 + i * 60));
  let i = 0;
  posts.forEach((p) => (p.getBoundingClientRect().top < innerHeight ? rise(p, 350 + 70 * i++) : watcher.observe(p)));
})();
