# Website Profil UMKM - Warkop Mas Hamzah

Website statis untuk memperkenalkan profil, produk, galeri, dan kontak Warkop Mas Hamzah (UMKM kopi lokal, Jl. Gatot Subroto, Comal). Dibuat sebagai proyek akhir praktikum Web 1 (P01-P15). Seluruh data produk dan stok bersifat dummy.

## Fitur

- Lima halaman: Beranda, Tentang Kami, Produk, Galeri, dan Kontak.
- HTML semantik, skip link, `aria-current`, dan navigasi keyboard (hamburger menu untuk layar kecil).
- CSS responsif mobile-first dengan custom properties, dipadukan dengan Bootstrap 5.3.8 (grid, card, badge, button, accordion).
- Katalog produk dinamis: data dibaca dari `data/products.json` dengan Fetch API, lengkap dengan state loading, empty, dan error, serta filter kategori.
- Form kontak dengan validasi (Constraint Validation API), pesan error aksesibel, dan preview data.
- Preferensi kontak dan email newsletter disimpan di `localStorage` (hanya data non-sensitif).
- FAQ accordion Bootstrap dan tabel harga yang dapat digulir dengan keyboard.

## Struktur Folder

```text
.
├── index.html
├── tentang.html
├── produk.html
├── galeri.html
├── kontak.html
├── README.md
├── CSS/
│   └── style.css
├── JS/
│   ├── script.js         # tombol promo (Beranda)
│   ├── app.js            # function render katalog, filter, ringkasan (P09-P11)
│   ├── catalog-api.js    # fetch data/products.json (ES Module, P13)
│   ├── form.js           # validasi form kontak + preferensi
│   ├── newsletter.js     # form newsletter
│   └── navbar.js         # hamburger menu
├── data/
│   └── products.json
└── assets/
    ├── images/
    └── audio/
```

Nama folder `CSS` dan `JS` memakai huruf besar sesuai referensi di file HTML. GitHub Pages membedakan huruf besar/kecil, jadi nama folder di repository harus sama persis.

## Cara Menjalankan

1. Buka folder proyek di VS Code.
2. Jalankan dengan ekstensi Live Server (atau server statis lokal lain).
3. Buka `index.html` melalui browser.

Jangan membuka file langsung lewat `file://`: halaman Produk memakai `fetch()` untuk `data/products.json`, sehingga perlu server (lokal maupun GitHub Pages).

## Bukti Versi

| Bukti           | Isi |
| --------------- | --- |
| Repository URL  | ... |
| Commit hash P15 | ... |
| Live URL        | ... |

## Live URL

...

## Catatan QA

Pemeriksaan yang sudah dilakukan:

- **Link internal:** kelima halaman saling tertaut, fragment `#harga-title` menuju target yang ada, tidak ada ID ganda, dan semua gambar punya atribut `alt`.
- **Heading:** setiap halaman punya satu `h1` dan urutan heading tidak melompat.
- **HTML validator (html-validate):** tidak ada masalah fungsional. Satu perbaikan: `role="group"` pada `#ringkasan-katalog` agar `aria-label` valid. Temuan lain hanya soal gaya penulisan (`<!doctype>` huruf kecil dan tag `/>`) dan tidak mempengaruhi tampilan.
- **CSS check (stylelint):** tidak ada properti atau selector yang salah ketik. Selector ganda pada blok P14 disengaja untuk menimpa gaya Bootstrap, dan `min-height: 100vh` / `100dvh` adalah fallback.
- **Uji klik navigasi (Chrome headless):** menu Beranda, Tentang Kami, Produk, Galeri, dan Kontak dapat diklik pada lebar layar 390 sampai 1280 px, tanpa error JavaScript pada halaman Beranda, Galeri, dan Kontak.
- **Perbaikan QA (P15):**
  - Menambahkan `meta description` dan favicon pada semua halaman (isu SEO dan Best Practices; favicon mencegah 404 `/favicon.ico` di Console).
  - Menghapus string `</body>` dari komentar HTML agar Live Server tidak menyisipkan skripnya di dalam komentar, yang membuat potongan teks komentar tampil di halaman.

Pemeriksaan di browser dan live URL:

- **Console dan Network:** ...
- **Lighthouse:** Accessibility ..., Performance ..., SEO ..., Best Practices ....
  - Tiga isu prioritas: ...
  - Satu perbaikan yang dilakukan: menambahkan `meta description`.
  - Satu isu yang belum diperbaiki dan alasannya: ...
- **Keyboard test dan responsive check:** ...

Catatan: log `[P13]`, `[DEBUG]`, dan `[UJI]` pada halaman Produk adalah log pemeriksaan (`MODE_DEBUG` di `JS/app.js`), bukan error.

## Keterbatasan

- Data produk dan stok hanya dummy; belum ada backend atau database.
- Form kontak hanya menampilkan preview di browser, tidak mengirim data ke server.
- Bootstrap dan Bootstrap Icons dimuat dari CDN sehingga membutuhkan koneksi internet.