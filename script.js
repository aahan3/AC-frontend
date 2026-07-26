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

// Speakers carousel
const track = document.getElementById("speakersTrack");

document.querySelectorAll(".speakers__nav .arrow").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = track.querySelector(".speaker");
    const step = card ? card.getBoundingClientRect().width + 32 : track.clientWidth * 0.8;
    track.scrollBy({ left: step * Number(btn.dataset.dir), behavior: "smooth" });
  });
});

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
