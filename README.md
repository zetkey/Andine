# Andine Chrome Extension

Ekstensi Chrome untuk membantu pengarsipan massal dan menandai baca disposisi di Nadine (Kemenkeu).

## Fitur

- **Arsip Massal**: Mengarsipkan banyak disposisi sekaligus
- **Baca Massal**: Menandai banyak disposisi sebagai sudah dibaca
- **Ekstraksi Token**: Mengambil token API otomatis dari laman
- **Status Real-time**: Menampilkan progres dan hasil operasi

## Situs Target

- `satu.kemenkeu.go.id` (UI Nadine)
- `service.kemenkeu.go.id` (API gateway)

## Instalasi

1. Buka Chrome dan akses `chrome://extensions/`
2. Aktifkan "Developer mode"
3. Klik "Load unpacked"
4. Pilih folder ekstensi ini

Catatan: file `.crx` lokal umumnya diblokir Chrome (bukan Web Store). Gunakan Load unpacked atau rilis via Chrome Web Store/enterprise policy.

## Penggunaan

### Melalui Popup Ekstensi
1. Buka Nadine `https://satu.kemenkeu.go.id/nadine/mejaku`
2. Klik ikon ekstensi di toolbar Chrome
3. Atur opsi:
   - **Jumlah**: jumlah data yang diproses
   - **Jenis**: `disposisi` atau `amplop`
   - **Status**: `semua`, `sudah dibaca`, atau `belum dibaca`
   - **Urgensi**: `biasa`, `segera`, atau `sangat segera`
   - **Urutan proses**: `terbaru` atau `terdahulu`
   - **Mulai**: filter tanggal mulai (format `DD-MM-YYYY`)
   - **Selesai**: filter tanggal akhir (format `DD-MM-YYYY`)
4. Klik **Cek Data** terlebih dulu (tombol Arsipkan/Tandai Baca akan muncul jika data > 0).
5. Gunakan tombol aksi:
   - **Ambil Token**: mengambil token dari tab aktif
   - **Cek Data**: menampilkan jumlah data yang terdeteksi
   - **Arsipkan**: mengarsipkan data sesuai jumlah
   - **Tandai Baca**: menandai data sebagai sudah dibaca
   - **Perbarui Laman**: memuat ulang halaman aktif

### Halaman Konfigurasi
- Akses via ikon **gear** di header.
- **Manual Token** tersedia di sini (textarea, bisa di-resize).
- Ikon **check** untuk menyimpan token manual, ikon **trash** untuk menghapus.

## Integrasi API

Ekstensi terhubung dengan API internal Kemenkeu:
- **Get Dispositions**: mengambil daftar disposisi
- **Archive API**: mengarsipkan disposisi terpilih
- **Read API**: menandai disposisi sebagai sudah dibaca

## Manajemen Token

Ekstensi otomatis menangkap token autentikasi saat laman melakukan panggilan API (intersepsi `fetch`/`XMLHttpRequest`). Token juga dicari dari:
- `sessionStorage` (key `__andine_token__` dari intersepsi, atau `0-eperf2`)
- `localStorage` (`token`, `accessToken`)
- Cookies

Selain itu tersedia opsi **Manual Token** di halaman konfigurasi. Token disimpan di penyimpanan lokal peramban (tidak disinkronkan antar perangkat).

## Struktur Berkas

```
├── manifest.json       # Konfigurasi ekstensi
├── popup.html          # UI popup
├── popup.css           # Styling popup
├── popup.js            # Logika popup + API call
├── content.js          # Intersepsi fetch/XHR untuk token
├── background.js       # Background service worker
├── icons/              # Ikon ekstensi
├── icons/ui/           # Ikon UI (gear/check/trash)
└── README.md           # Dokumentasi
```

## Development

### Debug Console
- **Popup**: klik kanan popup → Inspect
- **Background**: `chrome://extensions/` → Service worker

### Fungsi API
- `getIdsFromPopup()` - Ambil data berdasarkan opsi
- `archiveDispositionsFromPopup(data)` - Arsipkan data
- `readDispositionsFromPopup(data)` - Tandai baca data
- `getTokenFromPage()` - Ambil token autentikasi

## Keamanan

- Hanya bekerja pada domain Kemenkeu
- Menggunakan autentikasi user yang sudah login
- Tidak membutuhkan API key eksternal
- Token diambil dari sesi yang sudah aktif

## Troubleshooting

1. **Ekstensi tidak bekerja**: pastikan berada di `satu.kemenkeu.go.id`
2. **Token tidak ditemukan**: pastikan sudah login
3. **Galat API**: cek console untuk detail error
4. **Tombol tidak muncul**: pastikan berada di halaman `/nadine/mejaku`

## Konfigurasi

Default pengaturan:
- Memproses hingga 10 data sekaligus
- Target: `disposisi`
- Urutan: terbaru lebih dulu
- Status: semua data
- Urgensi: semua
- Tanggal: tanpa filter

Ubah default melalui popup atau sesuaikan di `popup.js`.
