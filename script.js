const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

const counters = document.querySelectorAll("[data-count]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const allowedSuffix = new Set(["", "+", "M+"]);

const paint = (el) => {
  const suffix = allowedSuffix.has(el.dataset.suffix || "") ? el.dataset.suffix || "" : "";
  el.textContent = String(Number(el.dataset.count) || 0) + suffix;
};

const animate = (el) => {
  const target = Number(el.dataset.count);
  const suffix = allowedSuffix.has(el.dataset.suffix || "") ? el.dataset.suffix || "" : "";
  if (!Number.isFinite(target)) return;
  const duration = 900;
  const started = performance.now();
  const tick = () => {
    const progress = Math.min(1, (performance.now() - started) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (progress < 1) setTimeout(tick, 16);
  };
  tick();
};

const seen = new WeakSet();
const start = (el) => {
  if (seen.has(el)) return;
  seen.add(el);
  animate(el);
};
const inView = (el) => {
  const rect = el.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
};

if (reducedMotion) {
  counters.forEach(paint);
} else {
  counters.forEach((el) => {
    if (inView(el)) start(el);
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        start(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    counters.forEach((el) => {
      if (!seen.has(el)) observer.observe(el);
    });
  }
}
