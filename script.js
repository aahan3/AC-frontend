// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Sticky header shadow
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Mobile navigation
const navToggle = document.getElementById("navToggle");
const nav = document.getElementById("primaryNav");

const closeNav = () => {
  nav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
};

navToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
});

nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) closeNav();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeNav();
});

// Hero brick reveal — the cursor turns the drawn masonry terracotta
const heroPanel = document.querySelector(".hero__panel");
const brick = heroPanel && heroPanel.querySelector(".hero__brick");

if (brick && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const cursor = { x: 0, y: 0 };
  let pending = null;

  const paint = () => {
    pending = null;
    brick.style.setProperty("--brick-x", `${cursor.x}px`);
    brick.style.setProperty("--brick-y", `${cursor.y}px`);
  };

  const followCursor = (e) => {
    const rect = heroPanel.getBoundingClientRect();
    cursor.x = e.clientX - rect.left;
    cursor.y = e.clientY - rect.top;
  };

  heroPanel.addEventListener("pointermove", (e) => {
    followCursor(e);
    if (pending === null) pending = requestAnimationFrame(paint);
  });

  heroPanel.addEventListener("pointerenter", (e) => {
    followCursor(e);
    paint();
    heroPanel.classList.add("is-brick");
  });

  heroPanel.addEventListener("pointerleave", () => {
    heroPanel.classList.remove("is-brick");
  });
}

// Speakers carousel — advances on its own, and yields to the visitor
const track = document.getElementById("speakersTrack");
const cards = Array.from(track.querySelectorAll(".speaker"));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const AUTOPLAY_MS = 3500;

let autoplayTimer = null;
let inView = false;

// Aligns a card with the start of the track's content box.
const goTo = (index) => {
  const target = cards[(index + cards.length) % cards.length];
  if (!target) return;
  const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const delta =
    target.getBoundingClientRect().left - track.getBoundingClientRect().left - pad;
  track.scrollBy({ left: delta, behavior: "smooth" });
};

const currentIndex = () => {
  const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const left = track.getBoundingClientRect().left + pad;
  let best = 0;
  let bestGap = Infinity;
  cards.forEach((card, i) => {
    const gap = Math.abs(card.getBoundingClientRect().left - left);
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  return best;
};

const atEnd = () => track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;

const advance = (dir) => {
  if (dir > 0 && atEnd()) track.scrollTo({ left: 0, behavior: "smooth" });
  else goTo(currentIndex() + dir);
};

const stopAutoplay = () => {
  clearInterval(autoplayTimer);
  autoplayTimer = null;
};

const startAutoplay = () => {
  stopAutoplay();
  if (reduceMotion.matches || document.hidden || !inView) return;
  if (track.scrollWidth <= track.clientWidth + 4) return;
  autoplayTimer = setInterval(() => advance(1), AUTOPLAY_MS);
};

document.querySelectorAll(".speakers__nav .arrow").forEach((btn) => {
  btn.addEventListener("click", () => {
    advance(Number(btn.dataset.dir));
    startAutoplay(); // restart the clock so it does not jump straight after
  });
});

["mouseenter", "focusin", "pointerdown", "touchstart"].forEach((evt) =>
  track.addEventListener(evt, stopAutoplay, { passive: true })
);
["mouseleave", "focusout", "touchend"].forEach((evt) =>
  track.addEventListener(evt, startAutoplay, { passive: true })
);

document.addEventListener("visibilitychange", () =>
  document.hidden ? stopAutoplay() : startAutoplay()
);
reduceMotion.addEventListener("change", startAutoplay);

// Only run while the section is actually on screen
if ("IntersectionObserver" in window) {
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      inView ? startAutoplay() : stopAutoplay();
    },
    { threshold: 0.25 }
  ).observe(document.getElementById("speakers"));
} else {
  inView = true;
  startAutoplay();
}

// Newsletter form
const form = document.getElementById("subscribeForm");
const status = document.getElementById("subscribeStatus");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("subscribeEmail");

  if (!input.value.trim() || !input.checkValidity()) {
    status.textContent = "Please enter a valid email address.";
    status.classList.add("is-error");
    input.focus();
    return;
  }

  status.textContent = "Thank you! We'll keep you posted on workshops and seminars.";
  status.classList.remove("is-error");
  form.reset();
});

// Reveal on scroll
const revealables = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
  );
  revealables.forEach((el) => observer.observe(el));
} else {
  revealables.forEach((el) => el.classList.add("is-visible"));
}
