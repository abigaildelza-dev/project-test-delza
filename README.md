# Suitmedia Ideas

Project React + Vite untuk halaman Ideas Suitmedia.

## Menjalankan project

```bash
npm install
npm run dev
```

Saat development, request ke `/api` diteruskan oleh proxy Vite ke API Suitmedia.

## Mengambil data Ideas

Fungsi `getIdeas` ada di `src/services/ideasApi.js`. Secara default fungsi ini
mengambil 10 item dari halaman pertama, dengan gambar kecil dan besar, diurutkan
dari yang terbaru.

```js
import { getIdeas } from './services/ideasApi'

const result = await getIdeas({
  page: 1,
  pageSize: 10,
  sort: '-published_at',
})
```

Nilai `sort` bisa `published_at` atau `-published_at`. Fungsi akan melempar error
jika request gagal.

## Daftar post

List mengambil data dan pagination langsung dari API. Filter urutan hanya
menyediakan `Newest` dan `Oldest`, sedangkan jumlah item per halaman tersedia
dalam pilihan 10, 20, dan 50. Halaman, jumlah item, dan urutan disimpan di query
URL, jadi pilihan terakhir tetap aktif setelah halaman di-refresh.

Thumbnail memakai rasio yang sama dan dimuat dengan lazy loading. Jika URL
gambar dari API gagal dimuat, kartu tetap menampilkan area thumbnail pengganti.
