// P13-02: Async JavaScript, Fetch API, dan JSON.
// Alur data:
//   data/products.json -> fetch() -> Response -> response.json() -> Array of Objects
//   -> JavaScript (products) -> DOM -> Product Cards
//
// Dipanggil dengan <script type="module" src="JS/catalog-api.js"> di produk.html (setelah app.js).
// Module otomatis strict mode dan punya scope sendiri, jadi nama variabelnya tidak bentrok
// dengan JS/app.js, JS/script.js, JS/form.js, atau JS/newsletter.js.
//
// Data produk TIDAK ditulis lagi di JavaScript. Function pembuat kartu, filter, dan ringkasan
// milik P11 di JS/app.js dipakai ulang lewat object global window.KatalogP11.

// ---------------------------------------------------------------------
// 1. SELECTOR DAN STATE
// ---------------------------------------------------------------------
const DATA_URL = "data/products.json";

const PESAN_LOADING = "Memuat data produk...";
const PESAN_KOSONG = "Belum ada produk pada data JSON.";
const PESAN_ERROR = "Gagal memuat produk. Silakan coba kembali.";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-grid"); // kartu katalog (Produk Pilihan)
const produkRingkasan = document.querySelector("#produk-ringkasan"); // ringkasan "Menu Hari Ini"
const produkUnggulan = document.querySelector("#produk-unggulan");
const menuGrid = document.querySelector("#produk-dinamis");
const tombolFilter = document.querySelectorAll("[data-filter]");

let products = []; // diisi dari hasil fetch (Array of Objects)
let activeCategory = "Semua";
let isLoading = false;

// Bukti PW1-P13-E04: semua target DOM harus ditemukan (bukan null).
console.log("[P13] selector:", { catalogStatus, produkGrid, produkRingkasan, produkUnggulan, menuGrid });
console.log("[P13] jumlah tombol [data-filter]:", tombolFilter.length);

// ---------------------------------------------------------------------
// 2. HELPER
// ---------------------------------------------------------------------

// state: "loading" | "success" | "empty" | "error"
// Elemen #catalog-status memakai aria-live="polite" sehingga perubahan teks dibacakan pembaca layar.
function setStatus(state, message) {
  catalogStatus.className = "catalog-status js-product-summary";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

// Menerjemahkan key JSON (name, price, stock, ...) ke nama properti yang dipakai function P09-P11.
function normalisasiProduk(item) {
  return {
    id: item.id,
    nama: item.name,
    kategori: item.category,
    harga: item.price,
    stok: item.stock,
    unggulan: item.featured === true,
    aktif: item.active !== false, // tanpa field "active" dianggap aktif
    label: item.label,
    deskripsi: item.description,
    gambar: item.image,
  };
}

// Kotak pesan di dalam grid. jenis: "loading" | "empty" | "error"
function createStateBox(jenis, teks, detail) {
  const kotak = document.createElement("div");
  kotak.className = `empty-state catalog-state catalog-state--${jenis}`;
  kotak.dataset.state = jenis;

  const pesan = document.createElement("p");
  pesan.textContent = teks;
  kotak.append(pesan);

  if (detail) {
    const keterangan = document.createElement("p");
    keterangan.className = "catalog-state-detail";
    keterangan.textContent = detail;
    kotak.append(keterangan);
  }

  return kotak;
}

// P14: #produk-grid kini .row (Bootstrap). Elemen yang langsung berada di dalam .row harus berupa kolom,
// jadi kotak state (loading, empty, error) dibungkus <div class="col-12">.
function bungkusKolom(elemen) {
  const kolom = document.createElement("div");
  kolom.className = "col-12";
  kolom.append(elemen);
  return kolom;
}

function setFilterEnabled(aktif) {
  tombolFilter.forEach((tombol) => {
    tombol.disabled = !aktif;
  });
}

// ---------------------------------------------------------------------
// 3. RENDER
// ---------------------------------------------------------------------

// Kartu produk memakai desain P11 (buatElemenProduk di app.js), tidak dibuat ulang di sini.
// Dipanggil oleh renderKatalog() milik P11.

// INPUT : items (array produk hasil fetch)
// PROSES: kosong -> empty state; selain itu P11 renderKatalog() memfilter menurut activeCategory,
//         membuat kartu, dan mengisi status jumlah produk.
function renderProducts(items) {
  produkGrid.removeAttribute("aria-busy");

  if (items.length === 0) {
    produkGrid.replaceChildren(bungkusKolom(createStateBox("empty", PESAN_KOSONG)));
    return;
  }

  window.KatalogP11.renderKatalog(items, activeCategory);
}

// Filter kategori bekerja pada products hasil fetch (bukan array global lama).
function applyFilter(category) {
  activeCategory = category;
  renderProducts(products);
}

function pasangFilter() {
  tombolFilter.forEach((button) => {
    button.addEventListener("click", (event) => {
      if (products.length === 0) {
        return; // data belum ada (loading / empty / error)
      }
      window.KatalogP11.aturTombolAktif(tombolFilter, event.currentTarget); // is-active + aria-pressed
      applyFilter(event.currentTarget.dataset.filter ?? "Semua");
    });
  });
}

function resetFilterAktif() {
  activeCategory = "Semua";
  const tombolSemua = document.querySelector('[data-filter="Semua"]');
  if (tombolSemua) {
    window.KatalogP11.aturTombolAktif(tombolFilter, tombolSemua);
  }
}

// ---------------------------------------------------------------------
// 4. EMPAT UI STATE
// ---------------------------------------------------------------------

// A. LOADING (dipanggil SEBELUM await fetch)
function showLoading() {
  produkGrid.setAttribute("aria-busy", "true");
  produkGrid.replaceChildren(bungkusKolom(createStateBox("loading", PESAN_LOADING)));
  setStatus("loading", PESAN_LOADING);
  setFilterEnabled(false);
  if (produkRingkasan) {
    produkRingkasan.textContent = "Memuat ringkasan produk...";
  }
}

// C. EMPTY (request berhasil, array kosong)
function showEmpty() {
  renderProducts(products); // menampilkan kotak empty state
  setStatus("empty", PESAN_KOSONG);
  setFilterEnabled(false);
  window.KatalogP11.renderRingkasan([]); // angka ringkasan menjadi 0
  window.KatalogP11.renderProduk([]); // "Menu Hari Ini" ikut kosong
}

// B. SUCCESS (request berhasil, data ada)
function showSuccess() {
  setFilterEnabled(true);
  resetFilterAktif();
  renderProducts(products);
  window.KatalogP11.renderRingkasan(products);
  window.KatalogP11.renderProduk(products);
  setStatus("success", `${products.length} produk berhasil dimuat.`); // setelah render, agar teks ini yang tampil
}

// D. ERROR (HTTP gagal, request gagal, JSON rusak, atau isi bukan array)
function showError(error) {
  produkGrid.removeAttribute("aria-busy");

  const kotak = createStateBox("error", PESAN_ERROR, `Detail: ${error.message}`);
  const tombolUlang = document.createElement("button");
  tombolUlang.type = "button";
  tombolUlang.className = "ghost-button";
  tombolUlang.textContent = "Coba lagi";
  tombolUlang.addEventListener("click", loadProducts);
  kotak.append(tombolUlang);

  produkGrid.replaceChildren(bungkusKolom(kotak));
  setStatus("error", PESAN_ERROR); // error HARUS terlihat di UI, bukan hanya console.error
  setFilterEnabled(false);

  if (produkRingkasan) {
    produkRingkasan.textContent = PESAN_ERROR;
  }
  if (produkUnggulan) {
    produkUnggulan.textContent = "Produk unggulan belum bisa ditentukan.";
  }
  if (menuGrid) {
    menuGrid.replaceChildren();
  }
}

// ---------------------------------------------------------------------
// 5. ASYNC: FETCH DATA JSON
// ---------------------------------------------------------------------

// PROSES: await fetch() -> cek response.ok SEBELUM membaca body -> await response.json()
//         -> Array of Objects -> state UI. Semua kegagalan ditangkap try...catch.
async function loadProducts() {
  if (isLoading) {
    return; // cegah request ganda saat "Coba lagi" diklik cepat
  }
  isLoading = true;

  try {
    showLoading();

    const response = await fetch(DATA_URL);
    console.log("[P13] response.status:", response.status, "| response.ok:", response.ok);

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}${response.statusText ? ` (${response.statusText})` : ""}`);
    }

    const data = await response.json(); // body JSON -> Array of Objects

    if (!Array.isArray(data)) {
      throw new Error("Isi JSON harus berupa array produk.");
    }

    products = data
      .filter((item) => item !== null && typeof item === "object" && !Array.isArray(item))
      .map(normalisasiProduk);

    if (products.length === 0) {
      showEmpty();
      return;
    }

    showSuccess();

    if (window.KatalogP11.MODE_DEBUG) {
      window.KatalogP11.tampilkanDebug(products);
      window.KatalogP11.jalankanUjiCepat();
    }
  } catch (error) {
    console.error("[P13] Gagal memuat produk:", error);
    products = [];
    showError(error);
  } finally {
    isLoading = false;
  }
}

// ---------------------------------------------------------------------
// 6. MENJALANKAN PROGRAM
// ---------------------------------------------------------------------
if (!catalogStatus || !produkGrid) {
  console.warn("[P13] Target katalog tidak ditemukan. Periksa id di produk.html.");
} else if (!window.KatalogP11) {
  console.warn("[P13] JS/app.js belum termuat; function render P11 tidak tersedia.");
} else {
  pasangFilter(); // dipasang sekali; tombol baru aktif setelah data berhasil dimuat
  loadProducts();
}