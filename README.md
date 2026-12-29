# Semanis

App kaunter untuk kedai Semanis: ambil order, bayaran, resit dan laporan jualan. Berfungsi tanpa internet.

## Pasang app

APK terkini ada di **Releases** (`Semanis.apk`).

Kata laluan asal: `semanis2026`. Tukar di **Tetapan > Keselamatan & Data**.

Menu dan harga dalam app ialah contoh. Ubah di tab **Menu**.

## Bina APK

Setiap perubahan di `main` bina APK secara automatik (tab **Actions**).

Dua secret perlu ada di **Settings > Secrets and variables > Actions**:

- `SIGNING_KEY`: kunci tandatangan (base64)
- `SIGNING_PASS`: kata laluan kunci

Tanpa dua secret ini, hanya APK ujian dibina. Jangan simpan fail kunci dalam repo.
