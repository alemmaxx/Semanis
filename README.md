# Semanis

Satu repo untuk semua app Semanis. Setiap app ada folder dan APK sendiri.

- `pos`: Semanis POS
- `menu`: Semanis Menu, papan iklan dan senarai harga untuk tablet atau telefon
- `banner`: Semanis Banner, buat banner siap cetak (PDF, PNG, JPEG)
- `timer`: Semanis Timer, dua timer atas dan bawah
- `kongsi`: kod yang dikongsi (pemilih gambar, potong gambar, auto update)

## Semanis POS

App kaunter untuk kedai Semanis: ambil order, bayaran, resit dan laporan jualan. Berfungsi tanpa internet.

## Pasang app

APK terkini ada di **Releases**: `Semanis-POS.apk`, `Semanis-Menu.apk`, `Semanis-Banner.apk`, `Semanis-Timer.apk`.

Kata laluan asal POS: `semanis2026`. Tukar di **Tetapan > Keselamatan & Data**.

Menu dan harga dalam app ialah contoh. Ubah di tab **Menu**.

## Bina APK

Setiap perubahan dalam folder app bina APK app itu secara automatik (tab **Actions**).

Dua secret perlu ada di **Settings > Secrets and variables > Actions**:

- `SIGNING_KEY`: kunci tandatangan (base64)
- `SIGNING_PASS`: kata laluan kunci

Tanpa dua secret ini, hanya APK ujian dibina. Jangan simpan fail kunci dalam repo.
