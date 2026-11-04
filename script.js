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

const setNav = (open) => {
  nav.classList.toggle("is-open", open);
  document.body.classList.toggle("is-nav-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
};

const closeNav = () => setNav(false);

navToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  setNav(!nav.classList.contains("is-open"));
});

nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) closeNav();
});

document.addEventListener("click", (e) => {
  if (!nav.classList.contains("is-open")) return;
  if (e.target.closest("#primaryNav") || e.target.closest("#navToggle")) return;
  closeNav();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeNav();
});

// Hero brick reveal — bricks are laid onto the drawing around the cursor.
// Whole bricks appear or they do not, so the edge stays rough and masonry-like
// instead of fading off like a spotlight.
// Turned off for now: flip this to true to bring it back.
const BRICK_REVEAL = false;

const heroPanel = document.querySelector(".hero__panel");
const brickCanvas = heroPanel && heroPanel.querySelector(".hero__brick");

if (BRICK_REVEAL && brickCanvas && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const ctx = brickCanvas.getContext("2d");
  const art = heroPanel.querySelector(".hero__art");
  // Region traced by hand in Data/outline.png, intersected with the artwork's
  // own silhouette. Alpha mask: destination-in composites on alpha.
  const silhouette = new Image();
  silhouette.src = "assets/img/hero-brick-mask.png";

  const BRICK_W = 32;
  const BRICK_H = 15;
  const MORTAR = 2;
  const REACH = 135; // px from the cursor that bricks can reach

  const cursor = { x: 0, y: 0 };
  let box = { w: 0, h: 0 };
  let pending = null;
  let live = false;

  // Stable per-brick randomness, so a brick keeps its tone as you move over it
  const noise = (col, row) => {
    const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  const resize = () => {
    const rect = heroPanel.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    box = { w: rect.width, h: rect.height };
    brickCanvas.width = Math.round(rect.width * dpr);
    brickCanvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = () => {
    pending = null;
    ctx.clearRect(0, 0, box.w, box.h);
    // Nothing is drawn until the silhouette is ready, so bricks can never
    // land outside the outlined region on the first hover.
    if (!live || !art.complete || !silhouette.complete) return;

    const firstRow = Math.floor((cursor.y - REACH) / BRICK_H) - 1;
    const lastRow = Math.ceil((cursor.y + REACH) / BRICK_H) + 1;
    const bricks = [];

    for (let row = firstRow; row <= lastRow; row++) {
      const offset = Math.abs(row % 2) === 1 ? BRICK_W / 2 : 0; // stagger courses
      const firstCol = Math.floor((cursor.x - REACH - offset) / BRICK_W) - 1;
      const lastCol = Math.ceil((cursor.x + REACH - offset) / BRICK_W) + 1;

      for (let col = firstCol; col <= lastCol; col++) {
        const x = col * BRICK_W + offset;
        const y = row * BRICK_H;
        const dx = x + BRICK_W / 2 - cursor.x;
        const dy = y + BRICK_H / 2 - cursor.y;
        // Ragged outline: each brick sets its own reach
        const reach = REACH * (0.6 + noise(col, row) * 0.55);
        if (Math.hypot(dx, dy) < reach) bricks.push({ x, y, tone: noise(col + 7, row - 3) });
      }
    }

    if (!bricks.length) return;

    ctx.save();
    ctx.beginPath();
    bricks.forEach(({ x, y }) =>
      ctx.rect(x + MORTAR / 2, y + MORTAR / 2, BRICK_W - MORTAR, BRICK_H - MORTAR)
    );
    ctx.clip(); // mortar joints stay open, the drawing shows through them

    bricks.forEach(({ x, y, tone }) => {
      ctx.fillStyle = `hsl(${14 + tone * 9}, ${42 + tone * 10}%, ${41 + tone * 11}%)`;
      ctx.fillRect(x, y, BRICK_W, BRICK_H);
    });

    // Keep the drawn line work legible through the brick
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(art, 0, 0, box.w, box.h);

    // Clip to the outlined region — the built mass, never the sky
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(silhouette, 0, 0, box.w, box.h);
    ctx.restore();
  };

  const schedule = () => {
    if (pending === null) pending = requestAnimationFrame(draw);
  };

  const followCursor = (e) => {
    const rect = heroPanel.getBoundingClientRect();
    cursor.x = e.clientX - rect.left;
    cursor.y = e.clientY - rect.top;
  };

  heroPanel.addEventListener("pointermove", (e) => {
    followCursor(e);
    schedule();
  });

  heroPanel.addEventListener("pointerenter", (e) => {
    followCursor(e);
    live = true;
    heroPanel.classList.add("is-brick");
    draw();
  });

  heroPanel.addEventListener("pointerleave", () => {
    live = false;
    heroPanel.classList.remove("is-brick");
    schedule();
  });

  resize();
  silhouette.addEventListener("load", schedule);
  if ("ResizeObserver" in window) new ResizeObserver(() => { resize(); draw(); }).observe(heroPanel);
  else window.addEventListener("resize", () => { resize(); draw(); });
}

// Speakers carousel — advances on its own, and yields to the visitor
const speakersSection = document.getElementById("speakers");
const track = document.getElementById("speakersTrack");
const cards = Array.from(track.querySelectorAll(".speaker"));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const AUTOPLAY_MS = 4000;

let autoplayTimer = null;
let autoplayDir = 1;
let inView = false;
let paused = false;
let drag = null;
let skipClick = false;

const prefersReduced = () => reduceMotion.matches;

const goTo = (index, instant = false) => {
  const target = cards[(index + cards.length) % cards.length];
  if (!target) return;
  const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const delta =
    target.getBoundingClientRect().left - track.getBoundingClientRect().left - pad;
  track.scrollBy({ left: delta, behavior: instant || prefersReduced() ? "auto" : "smooth" });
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

const markActive = () => {
  const i = currentIndex();
  cards.forEach((card, n) => card.classList.toggle("is-active", n === i));
};

const advance = (dir, wrap = false) => {
  const i = currentIndex();
  let next = i + dir;
  let instant = false;
  if (wrap) {
    if (next < 0 || next >= cards.length) instant = true;
    next = (next + cards.length) % cards.length;
  } else {
    if (next <= 0) autoplayDir = 1;
    if (next >= cards.length - 1) autoplayDir = -1;
    next = Math.max(0, Math.min(cards.length - 1, next));
  }
  goTo(next, instant);
};

const stopAutoplay = () => {
  clearInterval(autoplayTimer);
  autoplayTimer = null;
};

const startAutoplay = () => {
  stopAutoplay();
  if (paused || prefersReduced() || document.hidden || !inView || drag) return;
  if (track.scrollWidth <= track.clientWidth + 4) return;
  autoplayTimer = setInterval(() => advance(autoplayDir), AUTOPLAY_MS);
};

document.querySelectorAll(".speakers__nav .arrow").forEach((btn) => {
  btn.addEventListener("click", () => {
    advance(Number(btn.dataset.dir), true);
    startAutoplay();
  });
});

const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
if (canHover.matches) {
  speakersSection.addEventListener("mouseenter", () => {
    paused = true;
    stopAutoplay();
  });
  speakersSection.addEventListener("mouseleave", () => {
    paused = false;
    startAutoplay();
  });
}

track.addEventListener("focusin", stopAutoplay);
track.addEventListener("focusout", () => {
  if (!speakersSection.contains(document.activeElement)) startAutoplay();
});

track.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") {
    e.preventDefault();
    advance(1);
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    advance(-1);
  }
});

track.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  drag = { id: e.pointerId, x: e.clientX, start: track.scrollLeft, moved: false };
  track.classList.add("is-dragging");
  stopAutoplay();
  try { track.setPointerCapture(e.pointerId); } catch (_) { /* older browsers */ }
});

track.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 8) drag.moved = true;
  if (drag.moved) track.scrollLeft = drag.start - dx;
});

const endDrag = (e) => {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  const moved = drag.moved;
  drag = null;
  track.classList.remove("is-dragging");
  if (moved) {
    skipClick = true;
    goTo(currentIndex());
  }
  startAutoplay();
};

track.addEventListener("pointerup", endDrag);
track.addEventListener("pointercancel", endDrag);
track.addEventListener("click", (e) => {
  if (!skipClick) return;
  e.preventDefault();
  e.stopPropagation();
  skipClick = false;
}, true);

let scrollTick = null;
track.addEventListener("scroll", () => {
  if (scrollTick) return;
  scrollTick = requestAnimationFrame(() => {
    scrollTick = null;
    markActive();
  });
}, { passive: true });
markActive();

document.addEventListener("visibilitychange", () =>
  document.hidden ? stopAutoplay() : startAutoplay()
);
reduceMotion.addEventListener("change", startAutoplay);

if ("IntersectionObserver" in window) {
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      inView ? startAutoplay() : stopAutoplay();
    },
    { threshold: 0.25 }
  ).observe(speakersSection);
} else {
  inView = true;
  startAutoplay();
}

// Newsletter form
const form = document.getElementById("subscribeForm");
const status = document.getElementById("subscribeStatus");

const input = document.getElementById("subscribeEmail");

input.addEventListener("input", () => {
  if (!status.textContent) return;
  status.textContent = "";
  status.classList.remove("is-error");
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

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

// Highlight the nav item for the section currently on screen
const navLinks = Array.from(document.querySelectorAll(".nav__list a"));
const spyTargets = navLinks
  .map((link) => {
    const id = link.getAttribute("href");
    return id && id.startsWith("#") ? document.querySelector(id) : null;
  })
  .filter(Boolean);

if ("IntersectionObserver" in window && spyTargets.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${visible.target.id}`);
      });
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: [0.1, 0.25, 0.5] }
  );
  spyTargets.forEach((el) => spy.observe(el));
}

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
