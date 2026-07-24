// Set launch date to 30 days from first visit (persisted so the countdown is stable)
const STORAGE_KEY = "ac_launch_target";
let target = localStorage.getItem(STORAGE_KEY);
if (!target) {
  target = Date.now() + 30 * 24 * 60 * 60 * 1000;
  localStorage.setItem(STORAGE_KEY, String(target));
}
target = Number(target);

const els = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
};

function pad(n) {
  return String(n).padStart(2, "0");
}

function tick() {
  const diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);
  els.days.textContent = pad(d);
  els.hours.textContent = pad(h);
  els.minutes.textContent = pad(m);
  els.seconds.textContent = pad(s);
}

tick();
setInterval(tick, 1000);

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Email form
const form = document.getElementById("notify-form");
const email = document.getElementById("email");
const msg = document.getElementById("form-msg");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = email.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  if (!valid) {
    msg.textContent = "Please enter a valid email address.";
    msg.classList.add("error");
    return;
  }

  msg.classList.remove("error");
  msg.textContent = "Thanks! We'll let you know when we launch. 🎉";
  email.value = "";
});
