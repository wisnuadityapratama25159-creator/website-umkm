// Navbar: hamburger menu untuk layar kecil.
// Tanpa JavaScript, menu tetap tampil biasa (class .nav-js baru ditambahkan di sini).
// Dibungkus function agar nama variabel tidak bentrok dengan file JS lain.
(function () {
  "use strict";

  const nav = document.querySelector(".nav");
  const tombol = nav ? nav.querySelector(".nav-toggle") : null;
  const menu = nav ? nav.querySelector(".nav-menu") : null;

  if (!nav || !tombol || !menu) {
    return;
  }

  // Sama dengan breakpoint CSS: di atas ini menu tampil berbaris, tanpa hamburger.
  const layarLebar = window.matchMedia("(min-width: 48rem)");

  function aturMenu(buka) {
    tombol.setAttribute("aria-expanded", String(buka));
    menu.classList.toggle("is-open", buka);
  }

  nav.classList.add("nav-js");

  tombol.addEventListener("click", () => {
    aturMenu(tombol.getAttribute("aria-expanded") !== "true");
  });

  // Klik salah satu menu -> tutup dropdown.
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      aturMenu(false);
    }
  });

  // Klik di luar navbar -> tutup dropdown.
  document.addEventListener("click", (event) => {
    if (menu.classList.contains("is-open") && !nav.contains(event.target)) {
      aturMenu(false);
    }
  });

  // Tombol Escape -> tutup dropdown dan kembalikan fokus ke tombol hamburger.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      aturMenu(false);
      tombol.focus();
    }
  });

  // Layar diperlebar / diputar -> reset status menu.
  layarLebar.addEventListener("change", (event) => {
    if (event.matches) {
      aturMenu(false);
    }
  });
})();