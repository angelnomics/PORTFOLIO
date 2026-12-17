"use strict";

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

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
  const to = "nicholasmukabi@gmail.com"; // <- change to your email
  const subject = encodeURIComponent(`Portfolio message from ${form.elements.name.value.trim()}`);
  const body = encodeURIComponent(
    `${form.elements.message.value.trim()}\n\nReply to: ${form.elements.email.value.trim()}`
  );
  window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  statusEl.textContent = "Opening your email app. Thanks for reaching out!";
  form.reset();
});
