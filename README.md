# Tantangan Kartu Biner 4-Bit (Misi Mengemas Buah Jambu)

Media pembelajaran interaktif berbasis web bergaya permainan edukasi (*game-based learning*) untuk membantu siswa SMP kelas VII memahami konsep konversi bilangan biner 4-bit ke bilangan desimal menggunakan analogi mengemas buah jambu ke dalam wadah kelipatan dua (**Boks = 8**, **Kantong = 4**, **Plastik = 2**, dan **Biji = 1**).

- **Tautan Aplikasi:** [https://belajarbiner.sumestawsome.xyz](https://belajarbiner.sumestawsome.xyz)
- **Repositori GitHub:** [https://github.com/sumestawsome/belajar-biner](https://github.com/sumestawsome/belajar-biner)

---

## Identitas Akademik

Proyek ini dikembangkan sebagai produk media pembelajaran pada mata kuliah **Teknologi Baru dalam Pengajaran dan Pembelajaran**:

- **Nama Mahasiswa:** Putu Agus Sumerta Yasa
- **NIM:** 2415101041
- **Program Studi:** Ilmu Komputer
- **Dosen Pengampu:** Dr. Luh Putu Putrini Mahadewi, S.Pd., M.S.
- **Sasaran Pengguna:** Mata pelajaran Informatika jenjang SMP kelas VII (studi kasus kebutuhan belajar di SMP Negeri 4 Singaraja)

---

## Tujuan Pembelajaran

1. Memahami arti angka biner **1** (saklar menyala / wadah terisi) dan **0** (saklar padam / wadah kosong) serta nilai tempat **8, 4, 2, dan 1** melalui analogi pengemasan buah jambu.
2. Mengonversi bilangan biner 4-bit ke bilangan desimal secara mandiri maupun melalui diskusi berpasangan di laboratorium komputer.
3. Menyusun kombinasi empat kartu saklar biner untuk membentuk bilangan desimal dalam rentang **0 sampai 15** (`0000` sampai `1111`).

---

## Alur Layar dan Fitur Utama

Aplikasi disusun secara bertahap menjadi 5 layar utama agar siswa mempelajari konsep dari tingkat konkret menuju abstrak:

| Layar | Rute | Nama Halaman | Ringkasan Fitur dan Interaksi |
| :--- | :--- | :--- | :--- |
| **Layar 1** | `/` | **Halaman Beranda** | Latar bertema lautan Bikini Bottom responsif, *preloader* aset dengan efek *parallax*, animasi gelembung acak, kartu pengenalan wadah `8-4-2-1`, dan tujuan pembelajaran. |
| **Layar 2** | `/aturan` | **Cerita Pengantar dan Aturan Wadah** | Dibagi menjadi 3 sub-langkah bertahap: (1) animasi persamaan pengemasan kelipatan dua (`2 Biji = 1 Plastik`, `2 Plastik = 1 Kantong`, `2 Kantong = 1 Boks`), (2) nilai tempat `8-4-2-1`, dan (3) simulasi saklar `ON (1)` dan `OFF (0)`. |
| **Layar 3** | `/simulasi` | **Simulasi Kemas Bertahap** | Pilihan angka **1 sampai 8** dengan animasi pengemasan bertahap dari biji satuan menjadi plastik, kantong, dan boks hingga menyalakan papan biner. Dilengkapi tombol kecepatan **Normal** (1,4 detik) dan **Pelan** (2,5 detik) serta kontrol **Langkah Berikutnya**. |
| **Layar 4** | `/sandbox` | **Ruang Simulasi Bebas** | Eksplorasi mandiri 4 kartu saklar interaktif (`Boks 8`, `Kantong 4`, `Plastik 2`, `Biji 1`) yang terhubung dua arah dengan papan rumus penjumlahan otomatis untuk menguji kombinasi angka **0 sampai 15**. |
| **Layar 5** | `/kuis` | **Tantangan Kuis dan Papan Skor** | Evaluasi 5 soal interaktif (menyusun kartu dari angka desimal dan menghitung total buah dari kode biner) dengan umpan balik langsung di setiap soal serta papan skor akhir (target lulus minimal **4/5**). |
| **UI Kit** | `/design-system` | **Katalog Design System** | Dokumentasi internal komponen antarmuka yang dapat digunakan ulang (*reusable components*), palet warna, tipografi, dan papan rumus interaktif. |

### Keunggulan Teknis

- **Sistem Audio Web Audio API (`soundManager.js`):** Memangkas jeda hening awal dan akhir berkas `.mp3` secara otomatis agar efek suara merespons tanpa *delay*, memutar suara ambient gelembung berpola selang-seling di beranda, musik latar lembut saat belajar, serta tombol kontrol **Mute / Unmute** untuk menyesuaikan kondisi laboratorium komputer.
- **Animasi Edukasi Halus:** Menggunakan **Framer Motion** untuk transisi pengemasan wadah dan pergeseran kartu yang mudah diamati siswa melalui layar komputer maupun proyektor kelas.
- **Siap Produksi dan SEO:** Dilengkapi meta tag Open Graph, Twitter Card, *Structured Data* `JSON-LD` (`WebApplication` dan `LearningResource`), `robots.txt`, `sitemap.xml`, serta aturan `_redirects` untuk Cloudflare Pages.

---

## Teknologi yang Digunakan

- **Framework Frontend:** React 19 + Vite
- **Styling:** Tailwind CSS v4 (gaya *Rounded Neo-Brutalism* berlatar terang kontras tinggi)
- **Animasi:** Framer Motion
- **Audio:** Web Audio API (`AudioContext`)
- **Tipografi:** Dela Gothic One (judul dan tombol), Nunito (teks bacaan dan lencana), JetBrains Mono (angka biner dan rumus)
- **Pengujian Otomatis:** Playwright (`test-*.mjs`)
- **Hosting dan Deployment:** Cloudflare Pages (`belajarbiner.sumestawsome.xyz`)

---

## Struktur Direktori Proyek

```text
belajar-biner/
├── assets/                 # Aset sumber mentah (latar dan ilustrasi)
├── font/                   # Berkas sumber font Dela Gothic One
├── public/
│   ├── fonts/              # Font statis untuk produksi
│   ├── sounds/             # 11 berkas efek suara dan musik latar (.mp3)
│   ├── _redirects          # Konfigurasi SPA routing untuk Cloudflare Pages
│   ├── favicon.svg         # Ikon aplikasi
│   ├── og-image.png        # Gambar pratinjau media sosial (1200x630)
│   ├── robots.txt          # Pengaturan perayapan mesin pencari
│   ├── site.webmanifest    # Manifest aplikasi web
│   └── sitemap.xml         # Peta situs rute publik
├── scripts/
│   ├── generate-og-image.mjs
│   └── generate-sitemap.js
├── src/
│   ├── components/ui/      # Komponen UI reusable (ContainerCard, FormulaBoard, Button, Modal, dll.)
│   ├── hooks/              # Custom hooks (usePageMeta untuk SEO dinamis per rute)
│   ├── lib/                # Utilitas helper class CSS (cn.js)
│   ├── pages/              # Halaman utama (LandingPage, RulesIntroPage, SimulationPage, SandboxPage, QuizPage, DesignSystemPage)
│   ├── styles/             # Token warna, aturan font, dan gaya global Tailwind
│   ├── utils/              # Manajemen audio Web Audio API (soundManager.js)
│   ├── App.jsx             # Konfigurasi rute aplikasi
│   └── main.jsx            # Titik masuk utama React
├── test-*.mjs              # Skrip pengujian end-to-end dengan Playwright
├── index.html              # Template HTML utama dengan meta tag SEO dan JSON-LD
├── package.json            # Daftar dependensi dan skrip perintah
└── vite.config.js          # Konfigurasi bundler Vite
```

---

## Cara Menjalankan di Komputer Lokal

1. **Kloning repositori ini:**
   ```bash
   git clone https://github.com/sumestawsome/belajar-biner.git
   cd belajar-biner
   ```

2. **Pasang seluruh dependensi:**
   ```bash
   npm install
   ```

3. **Jalankan server pengembangan lokal:**
   ```bash
   npm run dev
   ```
   Buka alamat yang muncul di terminal (umumnya `http://localhost:5173`) melalui peramban.

4. **Bangun versi produksi (opsional):**
   ```bash
   npm run build
   ```
   Hasil kompilasi statis akan tersimpan di dalam folder `dist/` dan siap dijalankan secara luring maupun diunggah ke layanan *static hosting* seperti Cloudflare Pages.

---

## Lisensi dan Atribusi Aset

- **Tipografi:** Font *Dela Gothic One*, *Nunito*, dan *JetBrains Mono* digunakan di bawah lisensi terbuka **SIL Open Font License (OFL)**.
- **Ilustrasi dan Audio:** Seluruh aset visual wadah dibuat secara mandiri dalam format SVG dan PNG, sedangkan efek suara menggunakan aset audio berlisensi bebas royalti (**CC0 / CC-BY**).
