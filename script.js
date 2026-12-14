// ----- Mode sombre -----
const root = document.documentElement;
const toggle = document.querySelector(".theme-toggle");

function updateIcon() {
  toggle.textContent = root.dataset.theme === "dark" ? "☀️" : "🌙";
}

toggle.addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark";
  if (dark) root.dataset.theme = "dark";
  else delete root.dataset.theme;
  localStorage.setItem("theme", dark ? "dark" : "light");
  updateIcon();
});
updateIcon();

// ----- Apparition au scroll -----
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
