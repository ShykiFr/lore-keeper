# Lorekeeper

**Lorekeeper** adalah aplikasi web pelacak katalog dan koleksi game PC (*Game Archive & Vault*). Pengguna dapat menelusuri daftar promo game secara *real-time* dari **CheapShark API**, meminta rekomendasi game personal berbasis **AI (OpenRouter)**, serta mengelola koleksi game di **My Vault** lengkap dengan ringkasan statistik dan integrasi REST API PostgreSQL.

## Struktur Proyek (Monorepo)

- `frontend/` — Antarmuka web berbasis **React 19 + Vite 8 + Tailwind CSS** (dengan **Vitest** untuk unit testing)
- `backend/` — REST API berbasis **NestJS 12 + Prisma ORM + PostgreSQL** (dengan **class-validator**, **Vitest**, dan **Oxlint**)
- `docs/` — Dokumentasi dan tangkapan layar (*screenshots*) aplikasi

## Fitur Utama

### 1. Explore / Game Archive (`ExplorePage`)
- **Katalog Promo Real-Time**: Mengambil daftar game PC diskon dari CheapShark API (Steam store) lengkap dengan *Steam Rating*, jumlah ulasan, skor *Metacritic*, harga diskon, *Deal Score*, dan tahun rilis.
- **Pencarian & Pengurutan (`FilterToolbar`)**: Pencarian judul game secara *real-time* dengan *debounce* 300ms serta pengurutan berdasarkan *Default (Deal Rank)*, *Metacritic Tertinggi*, *Steam Rating Tertinggi*, *Harga Termurah*, dan *Nama (A - Z)*.
- **Quick Track**: Tombol cepat untuk menambahkan atau menghapus game dari katalog langsung ke *My Vault*.

### 2. AI Game Recommendations (`AiRecommendPanel`)
- **Rekomendasi Berbasis Mood & Preferensi**: Pengguna dapat menuliskan *prompt* (5–300 karakter) untuk mendapatkan 3–4 rekomendasi game PC lengkap dengan genre, saran status bermain, estimasi durasi, tahun rilis, dan alasan dalam Bahasa Indonesia.
- **Anti-Duplikasi Otomatis**: Daftar judul yang sudah berada di *Vault* dikirim melalui `excludeTitles` agar tidak direkomendasikan ulang.
- **Validasi, Sanitasi & Fallback Aman**: Output dari model LLM dinormalisasi ke skema JSON terstruktur di backend (`ai.utils.ts`) dengan *fallback* otomatis jika respons mentah tidak valid.
- **Konfirmasi Eksplisit**: Hasil rekomendasi bersifat draf; pengguna mengklik tombol **+ Simpan** untuk menyimpannya ke *Vault* dan database backend (`POST /games`).
- **Autentikasi Endpoint**: Endpoint `/ai/recommend` dilindungi `ApiAuthGuard` menggunakan header `Authorization: Bearer <token>`.

### 3. My Game Vault (`VaultPage`)
- **Ringkasan Statistik (`VaultSummary`)**: Menampilkan total game di *Vault*, jumlah game berstatus *Playing*, jumlah game *Completed*, serta rata-rata rating pribadi.
- **Tambah Game Manual (`AddGameForm`)**: Form untuk menambahkan game secara manual dengan judul, genre (`RPG`, `Action`, `Roguelike`, `Strategy`, `Indie`), status (`Backlog`, `Playing`, `Completed`, `Dropped`), dan rating pribadi (1–10).
- **Manajemen Koleksi (`VaultList`)**: Mengubah status bermain secara langsung dan menghapus game dari koleksi.

### 4. Navigasi & Simulasi Sesi (`Navbar`)
- Perpindahan cepat antara halaman **Explore** dan **My Vault** dengan *badge* jumlah koleksi terkini, serta tombol simulasi *logout/login*.

## Endpoint Backend API

Base URL default: `http://localhost:3000`

### Games (`/games`)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/games` | Menyimpan game baru ke tabel `VaultGame` di PostgreSQL |
| `GET` | `/games` | Mengambil daftar game (mendukung query `status`, `search`, `minMetacritic`) |
| `GET` | `/games/stats` | Ringkasan statistik koleksi (total game, distribusi status, rata-rata Metacritic & Steam Rating, total harga & penghematan) |
| `GET` | `/games/:id` | Mengambil detail game berdasarkan ID |
| `PATCH` | `/games/:id` | Memperbarui status bermain (`BACKLOG`, `PLAYING`, `COMPLETED`) atau catatan (`notes`) |
| `DELETE` | `/games/:id` | Menghapus game dari database |

### AI (`/ai`)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/ai/recommend` | Menghasilkan rekomendasi game via OpenRouter API *(wajib header `Authorization: Bearer <APP_AUTH_TOKEN>`)* |

## Cara Menjalankan

### 1. Backend (NestJS + Prisma + PostgreSQL)

Buat atau sesuaikan file `backend/.env` dengan variabel berikut:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/lorekeeper?schema=public"
PORT=3000
APP_AUTH_TOKEN="lorekeeper-dev-token"
OPENROUTER_API_KEY="sk-or-v1-..."
OPENROUTER_MODEL="meta/muse-ember-1.1:free"
```

Kemudian jalankan:

```bash
cd backend
npm install
npx prisma migrate dev
npm run start:dev
```

Backend berjalan di `http://localhost:3000`.

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173`.

## Pengujian (Testing)

Proyek ini menggunakan **Vitest** untuk pengujian unit di frontend maupun backend:

```bash
# Unit test frontend (filter, sort, statistik vault, format tahun rilis)
cd frontend
npm test

# Unit test backend
cd backend
npm test
```
