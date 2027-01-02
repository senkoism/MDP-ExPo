# MDP ExPo | Frontend

MDP ExPo merupakan platform berbasis web yang dikembangkan untuk
memfasilitasi mahasiswa Universitas Multi Data Palembang dalam
mempublikasikan, mengeksplorasi, dan mengapresiasi hasil karya
mahasiswa.

Aplikasi ini menyediakan fitur publikasi karya, interaksi pengguna,
kolaborasi, notifikasi, serta pengelolaan profil pengguna.

## 1. Teknologi yang Digunakan

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React
- Zod
- Oxlint

## 2. Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan perangkat telah memiliki:

- Node.js versi 22.12 atau lebih baru
- npm
- Git
- Web browser

## 3. Instalasi Aplikasi

Clone repository utama.

```bash
git clone https://github.com/senkoism/MDP-ExPo.git
```

Masuk ke direktori frontend.

```bash
cd MDP-ExPo/client
```

Instal seluruh dependensi.

```bash
npm ci
```

## 4. Konfigurasi Environment

Salin file `.env.example` menjadi `.env` apabila belum tersedia.

Untuk pengguna Windows PowerShell:

```powershell
if (!(Test-Path .env)) {
  Copy-Item .env.example .env
}
```

Gunakan konfigurasi berikut untuk pengembangan lokal.

```env
VITE_API_URL=http://localhost:5000/api
```

Pastikan backend telah berjalan dan terhubung dengan database
sebelum melakukan pengujian fitur yang membutuhkan data.

File `.env` tidak boleh diunggah ke repository GitHub.

Hindari menyimpan password, token rahasia, API key privat,
dan kredensial database pada variabel frontend VITE_.

## 5. Menjalankan Aplikasi

Jalankan frontend menggunakan perintah:

```bash
npm run dev
```

Buka alamat yang ditampilkan oleh Vite pada terminal.

Alamat lokal yang digunakan secara default:

http://localhost:5173

Backend dijalankan melalui terminal terpisah.

## 6. Fitur Aplikasi

### Home

- Menampilkan linimasa karya mahasiswa.
- Menampilkan informasi pembuat karya.
- Memfilter karya berdasarkan program studi.

### Explore

- Pencarian karya berdasarkan judul atau tag.
- Filter berdasarkan jenis karya.
- Filter berdasarkan program studi.

### Detail Karya

- Menampilkan informasi detail karya.
- Menampilkan gambar, video, dokumen, dan tautan.
- Menampilkan informasi kolaborator.
- Menampilkan informasi repository GitHub.
- Menambahkan dan menghapus komentar sendiri.
- Menyukai, membagikan, dan menyimpan karya.

### Notifikasi

- Menampilkan aktivitas like dan komentar.
- Menampilkan undangan kolaborasi.
- Menampilkan indikator notifikasi belum dibaca.
- Menandai seluruh notifikasi sebagai sudah dibaca.
- Mengarahkan pengguna ke detail karya terkait.

### Profil Pengguna

- Menampilkan identitas dan biodata pengguna.
- Menampilkan daftar karya dan kolaborasi.
- Menampilkan karya tersimpan milik pengguna.
- Menyematkan dan melepas sematan karya.
- Menampilkan jumlah karya dan kolaborasi.

### Pengaturan

- Mengubah nama dan biodata.
- Mengunggah foto profil.
- Memvalidasi format dan ukuran foto profil.
- Menampilkan informasi akun.
- Menampilkan program studi berdasarkan NPM.
- Keluar dari akun.

## 7. Struktur Direktori

```text
client/
├── public/
├── src/
│   ├── api/
│   ├── components/
│   ├── context/
│   ├── lib/
│   ├── pages/
│   └── types/
├── .env.example
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vercel.json
```

## 8. Pemeriksaan Aplikasi

### Type Checking

Memeriksa kesesuaian tipe data TypeScript.

```bash
npm run typecheck
```

### Lint

Memeriksa kualitas kode menggunakan Oxlint.

```bash
npm run lint
```

### Build

Membuat hasil build untuk lingkungan produksi.

```bash
npm run build
```

Hasil build akan tersedia pada direktori `dist`.

### Preview

Menjalankan hasil build secara lokal.

```bash
npm run preview
```

## 9. Deployment Vercel

Frontend dipersiapkan untuk deployment menggunakan Vercel.

Konfigurasi project:

| Konfigurasi | Nilai |
|---|---|
| Framework Preset | Vite |
| Root Directory | client |
| Build Command | npm run build |
| Output Directory | dist |
| Install Command | npm ci |
| Production Branch | main |

Tambahkan environment variable berikut sebelum melakukan build.

```env
VITE_API_URL=https://<domain-backend-railway>/api
```

Ganti domain tersebut dengan alamat backend Railway yang aktif.

Setelah deployment frontend berhasil, berikan alamat website
Vercel kepada pengembang backend untuk konfigurasi CLIENT_URL.

Lakukan deployment ulang apabila terdapat perubahan environment
variable yang digunakan ketika build.

## 10. Konfigurasi Routing

Aplikasi menggunakan konsep Single Page Application (SPA).

File `vercel.json` digunakan untuk mengarahkan permintaan
halaman frontend menuju `index.html` agar navigasi React Router
dapat berjalan ketika halaman diakses secara langsung atau
dimuat ulang.

## 11. Checklist Pengujian

- [ ] Halaman Home berhasil memuat karya.
- [ ] Pencarian dan filter Explore berjalan.
- [ ] Detail karya dapat ditampilkan.
- [ ] Like dan unlike berjalan.
- [ ] Komentar dapat ditambahkan dan dihapus.
- [ ] Karya dapat disimpan dan dibagikan.
- [ ] Notifikasi diterima oleh pengguna terkait.
- [ ] Profil dan kolaborasi dapat ditampilkan.
- [ ] Karya tersimpan hanya dapat diakses pemilik akun.
- [ ] Fitur sematkan karya berjalan.
- [ ] Perubahan profil berhasil disimpan.
- [ ] Validasi foto profil berjalan.
- [ ] Logout berjalan.
- [ ] Refresh halaman Explore berhasil.
- [ ] Refresh halaman Detail Karya dengan ID valid berhasil.
- [ ] Tampilan responsif pada perangkat desktop dan mobile.
- [ ] Frontend berhasil terhubung dengan backend production.

## 12. Dokumentasi Proyek

Ketentuan pengembangan, fitur, desain antarmuka, dan dependensi
aplikasi mengacu pada dokumen [mdp-expo.md](../mdp-expo.md).

---

Proyek UAS Pengembangan Aplikasi Web II

Program Studi Sistem Informasi

Universitas Multi Data Palembang

Tahun Akademik 2026/2027