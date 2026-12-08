"use strict";

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Theme toggle (remembers choice) ---------- */
const root = document.documentElement;
const themeBtn = document.getElementById("themeBtn");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  const next = theme === "dark" ? "light" : "dark";
  themeBtn.textContent = next === "dark" ? "Dark" : "Light";
  themeBtn.setAttribute("aria-label", `Switch to ${next} mode`);
}

let savedTheme = null;
try { savedTheme = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }
applyTheme(
  savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
);

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
});

/* ---------- Mobile menu ---------- */
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");

menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
  })
);

/* ---------- Project filter ---------- */
const chips = document.querySelectorAll(".chip");
const projects = document.querySelectorAll(".project");
const emptyMsg = document.getElementById("emptyMsg");

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("is-active"));
    chip.classList.add("is-active");

    const filter = chip.dataset.filter;
    let visible = 0;
    projects.forEach((p) => {
      const show = filter === "all" || p.dataset.tags.split(" ").includes(filter);
      p.hidden = !show;
      if (show) visible++;
    });
    emptyMsg.hidden = visible > 0;
  });
});

/* ---------- Sorting visualizer ---------- */
const barsEl = document.getElementById("bars");
const sortBtn = document.getElementById("sortBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const algoSel = document.getElementById("algo");
const statsEl = document.getElementById("stats");

const COUNT = 24;
const DELAY = 45; // ms between steps
let values = [];
let swaps = 0;
let running = false;

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateStats() {
  statsEl.textContent = `Swaps: ${swaps}`;
}

function shuffle() {
  if (running) return;
  values = Array.from({ length: COUNT }, (_, i) => i + 1);
  // Fisher-Yates shuffle
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  swaps = 0;
  updateStats();
  render();
}

function render(marks = {}) {
  barsEl.innerHTML = "";
  values.forEach((v, i) => {
    const bar = document.createElement("div");
    bar.className = "bar" + (marks[i] ? " " + marks[i] : "");
    bar.style.height = `${(v / COUNT) * 100}%`;
    barsEl.appendChild(bar);
  });
}

async function step(marks) {
  render(marks);
  if (!reducedMotion) await sleep(DELAY);
}

async function bubbleSort() {
  const n = values.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      await step({ [j]: "is-compare", [j + 1]: "is-compare" });
      if (values[j] > values[j + 1]) {
        [values[j], values[j + 1]] = [values[j + 1], values[j]];
        swaps++;
        updateStats();
        await step({ [j]: "is-swap", [j + 1]: "is-swap" });
      }
    }
  }
}

async function insertionSort() {
  for (let i = 1; i < values.length; i++) {
    let j = i;
    while (j > 0) {
      await step({ [j]: "is-compare", [j - 1]: "is-compare" });
      if (values[j - 1] <= values[j]) break;
      [values[j - 1], values[j]] = [values[j], values[j - 1]];
      swaps++;
      updateStats();
      await step({ [j]: "is-swap", [j - 1]: "is-swap" });
      j--;
    }
  }
}

async function selectionSort() {
  const n = values.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      await step({ [min]: "is-swap", [j]: "is-compare" });
      if (values[j] < values[min]) min = j;
    }
    if (min !== i) {
      [values[i], values[min]] = [values[min], values[i]];
      swaps++;
      updateStats();
      await step({ [i]: "is-swap", [min]: "is-swap" });
    }
  }
}

const algorithms = { bubble: bubbleSort, insertion: insertionSort, selection: selectionSort };

async function runSort() {
  if (running) return;
  running = true;
  sortBtn.disabled = shuffleBtn.disabled = algoSel.disabled = true;

  await algorithms[algoSel.value]();

  // Sweep green across the sorted bars
  const done = {};
  for (let i = 0; i < values.length; i++) {
    done[i] = "is-done";
    render(done);
    if (!reducedMotion) await sleep(15);
  }
  running = false;
  sortBtn.disabled = shuffleBtn.disabled = algoSel.disabled = false;
}

sortBtn.addEventListener("click", runSort);
shuffleBtn.addEventListener("click", shuffle);
shuffle();

/* ---------- Contact form validation ---------- */
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");

function setError(field, message) {
  const errorEl = form.querySelector(`.error[data-for="${field.id}"]`);
  errorEl.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validate() {
  let ok = true;
  const name = form.elements.name;
  const email = form.elements.email;
  const message = form.elements.message;

  if (name.value.trim().length < 2) { setError(name, "Enter your name."); ok = false; }
  else setError(name, "");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    setError(email, "Enter a valid email address, like name@example.com."); ok = false;
  } else setError(email, "");

  if (message.value.trim().length < 10) {
    setError(message, "Write at least 10 characters."); ok = false;
  } else setError(message, "");

  return ok;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  statusEl.textContent = "";
  if (!validate()) return;

  // No backend yet: open the visitor's email app with the message filled in.
  const to = "you@example.com"; // <- change to your email
  const subject = encodeURIComponent(`Portfolio message from ${form.elements.name.value.trim()}`);
  const body = encodeURIComponent(
    `${form.elements.message.value.trim()}\n\nReply to: ${form.elements.email.value.trim()}`
  );
  window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  statusEl.textContent = "Opening your email app. Thanks for reaching out!";
  form.reset();
});
