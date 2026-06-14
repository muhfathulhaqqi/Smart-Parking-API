# BAB IV: HASIL DAN PEMBAHASAN

## 4.1 Hasil Penelitian
Bab ini menyajikan hasil implementasi dan pengujian sistem *Smart Parking API* berbasis kontainer Docker dan basis data PostgreSQL. Pengujian dilakukan secara *full software* menggunakan simulator cURL dan *framework* pengujian otomatis (Jest & Supertest) serta pengujian beban (*stress testing*).

### 4.1.1 Hasil Pengujian Integrasi (Integration Testing)
Pengujian integrasi dilakukan untuk memverifikasi fungsionalitas dari setiap *endpoint* API (rute, pengendali, model, dan skema database). Pengujian ini disimulasikan menggunakan Jest dan Supertest dengan total **9 kasus pengujian** yang terbagi ke dalam 4 kategori utama:
1.  **Pengujian Endpoint Slot Parkir:**
    *   `GET /api/v1/slots` – Berhasil mendapatkan daftar seluruh slot parkir dengan status respons HTTP 200 OK.
    *   `POST /api/v1/slots/:id/update` – Berhasil memperbarui status okupansi slot parkir (kosong/terisi) dengan status respons HTTP 200 OK.
    *   `GET /api/v1/stats/:lotId` – Berhasil mendapatkan analitik persentase keterisian (*occupancy rate*) per area parkir dengan status respons HTTP 200 OK.
2.  **Pengujian Endpoint Perangkat (Device):**
    *   `POST /api/v1/devices/register` – Berhasil mendaftarkan simulator perangkat baru ke slot parkir dengan status respons HTTP 201 Created.
    *   `GET /api/v1/devices` – Berhasil mengambil daftar semua perangkat IoT simulasi yang terdaftar dengan status respons HTTP 200 OK.
    *   `POST /api/v1/devices/:deviceId/heartbeat` – Berhasil mencatat sinyal *heartbeat* berkala beserta indikator baterai simulator dengan status respons HTTP 200 OK.
3.  **Pengujian Penanganan Kesalahan (Error Handling):**
    *   `GET /api/v1/unknown` – Berhasil mendeteksi rute tidak dikenal dan mengembalikan pesan kesalahan terstruktur dengan status respons HTTP 404 Not Found.
    *   `POST /api/v1/slots/:id/update (Tanpa payload status)` – Berhasil menolak pembaruan data yang tidak lengkap dengan status respons HTTP 400 Bad Request.
4.  **Pengujian Kesehatan Sistem (Health Check):**
    *   `GET /health` – Menampilkan status kesehatan server (*uptime* dan waktu server) dengan status respons HTTP 200 OK.

Seluruh 9 skenario uji integrasi tersebut dinyatakan **Lolos (Passed)** dengan tingkat keberhasilan 100%.

### 4.1.2 Hasil Pengujian Beban (Stress Testing)
Pengujian beban dilakukan untuk menganalisis batas ketahanan server ketika menerima banyak permintaan perubahan status parkir secara bersamaan (*concurrent*). Pengujian dilakukan dengan skenario pengiriman **1000 permintaan pembaruan status slot** dengan **50 koneksi serentak (concurrent)** yang dikelompokkan ke dalam 20 *batch*.

Hasil akhir pengujian beban adalah sebagai berikut:
*   **Jumlah Request Sukses:** 1000 request
*   **Jumlah Request Gagal (Error):** 0 request
*   **Persentase Kesalahan (Error Rate):** 0.00%
*   **Waktu Total Pengujian:** 7.49 detik
*   **Laju Kecepatan Transfer (Throughput):** **133.58 request per detik (req/s)**
*   **Waktu Respons Rata-rata:** 7.49 milidetik (ms) per request
*   **Peringkat Kinerja:** **EXCELLENT** (>100 req/s)

---

## 4.2 Pembahasan

### 4.2.1 Analisis Arsitektur dan Alur Kerja Sistem
Arsitektur 3-Tier terbukti efektif dalam memisahkan tanggung jawab fungsional aplikasi. 
1.  **Simulator Perangkat** berhasil mengirimkan data JSON secara berkala, mensimulasikan data status parkir dan status daya baterai dengan baik.
2.  **API Backend (Express.js)** bertindak sebagai pengelola lalu lintas data, menyaring data masukan, dan memastikan integritas data sebelum menyimpannya ke database.
3.  **Database PostgreSQL** berhasil menyimpan data relasional dan memicu pembaruan pada tabel histori secara otomatis.

### 4.2.2 Analisis dan Solusi Masalah Pembatasan Akses (Rate Limiting)
Pada pengujian stres tahap awal, ditemukan masalah di mana tingkat kegagalan (*error rate*) mencapai **94.30%** (hanya 57 request sukses dan 943 gagal). Analisis log menunjukkan bahwa server mengembalikan status error karena diblokir oleh middleware keamanan:
> `Error: Unexpected token 'T', "Too many r"... is not valid JSON`

Masalah ini terjadi karena modul `express-rate-limit` secara *default* membatasi jumlah permintaan maksimal **100 request** per IP untuk mencegah serangan DDoS. Karena kontainer docker API tidak menerima konfigurasi limit eksternal, batas default 100 request tersebut langsung aktif dan memblokir request ke-101 dan seterusnya.

**Solusi yang Diterapkan:**
*   Dibuat file konfigurasi `.env` pada folder proyek untuk menetapkan nilai batas yang aman namun toleran terhadap pengujian beban, yaitu `RATE_LIMIT_MAX=5000`.
*   File `docker-compose.yml` diperbarui untuk meneruskan variabel lingkungan tersebut ke dalam kontainer melalui baris konfigurasi berikut:
    ```yaml
    environment:
      ...
      RATE_LIMIT_MAX: ${RATE_LIMIT_MAX:-2000}
    ```
*   Setelah kontainer dibangun ulang dan dijalankan kembali, server mampu melayani 1000 request uji beban secara penuh tanpa ada satu pun paket data yang diblokir oleh *Rate Limiter*, menghasilkan tingkat keberhasilan **100%** dengan *throughput* mencapai **133.58 req/s**.

### 4.2.3 Analisis Kinerja Real-time Dashboard
Dashboard monitoring berbasis web (HTML & Vanilla JS) berhasil melakukan *polling* otomatis setiap 5 detik sekali ke API server. Pembaruan data terjadi di latar belakang secara asinkronus menggunakan Fetch API. 

Visualisasi grid slot parkir berhasil menunjukkan pergantian status secara instan:
*   Ketika simulator mengirimkan status `'occupied'`, warna kotak visual slot berubah menjadi **Merah**.
*   Ketika simulator mengirimkan status `'free'`, warna kotak visual slot berubah menjadi **Hijau**.

Metode *polling* 5 detik ini dinilai sangat efisien untuk konsumsi memori dan CPU pada sisi klien (*client-side*), serta tidak membebani server backend secara berlebihan karena kapasitas throughput server yang mampu menampung hingga >130 req/s.

---

# BAB V: KESIMPULAN DAN SARAN

## 5.1 Kesimpulan
Berdasarkan seluruh hasil perancangan, implementasi, serta pengujian yang telah dilakukan pada sistem *Smart Parking API*, dapat diambil beberapa kesimpulan sebagai berikut:
1.  **Fungsionalitas Sistem Berjalan Baik:** Aplikasi *Smart Parking API* berbasis kontainer Docker dan database PostgreSQL berhasil terintegrasi dengan baik. Seluruh *endpoint* API untuk mengelola data slot, memonitor status perangkat IoT secara simulasi, serta menampilkan statistik persentase keterisian slot parkir berfungsi dengan tingkat keberhasilan 100% pada pengujian integrasi.
2.  **Kapasitas Performa yang Sangat Tinggi:** Melalui pengujian beban (*stress testing*), sistem terbukti memiliki kinerja yang luar biasa (*Excellent*) dengan kemampuan memproses rata-rata **133.58 request per detik (req/s)** serta waktu respons rata-rata sebesar **7.49 milidetik (ms)** tanpa adanya kegagalan data (0% error rate).
3.  **Pentingnya Penyelarasan Konfigurasi Keamanan:** Penerapan sistem keamanan seperti *Rate Limiting* sangat krusial dalam menahan beban serangan luar. Namun, parameter tersebut harus dikonfigurasi secara presisi agar tidak membatasi atau menghentikan paket data yang sah dari simulator/perangkat IoT yang mengirimkan data secara serentak dalam skala besar.
4.  **Kemudahan Deployment Berbasis Docker:** Penggunaan kontainerisasi Docker dan Docker Compose mempermudah proses penyebaran (*deployment*) dan konfigurasi sistem di berbagai platform. Hal ini meminimalkan risiko ketidakcocokan pustaka atau sistem operasi saat dijalankan oleh pengembang lain.

## 5.2 Saran
Meskipun sistem telah bekerja dengan sangat baik secara simulasi perangkat lunak (*full software*), beberapa saran pengembangan berikut dapat diajukan untuk meningkatkan efisiensi dan keamanan sistem di masa mendatang:
1.  **Migrasi ke Protokol Real-time (WebSockets atau MQTT):** Untuk masa depan, metode *HTTP Polling* berdurasi 5 detik pada Dashboard sebaiknya diganti dengan koneksi persisten seperti *WebSockets* atau protokol *MQTT*. Hal ini akan membuat pembaruan data bersifat instan berdasarkan peristiwa nyata (*event-driven*), serta menekan konsumsi bandwidth karena server hanya mengirim data saat terjadi perubahan status parkir.
2.  **Implementasi Autentikasi Khusus Perangkat (Device Authentication):** Perlu ditambahkan lapisan keamanan verifikasi identitas (seperti *API Key* terenkripsi atau token JWT khusus) pada setiap perangkat IoT simulator. Langkah ini penting untuk mencegah adanya manipulasi data status slot parkir oleh pihak luar atau perangkat asing yang tidak terdaftar.
3.  **Pengembangan Fitur Analitik Tren Parkir:** Dashboard monitoring dapat dikembangkan lebih lanjut untuk menyajikan visualisasi analitik grafik tren mingguan atau bulanan. Fitur ini akan membantu manajemen dalam memprediksi jam-jam sibuk (*peak hours*) dan mengoptimalkan penggunaan lahan parkir.
4.  **Penerapan Partisi Basis Data untuk Skala Besar:** Mengingat sistem mencatat setiap perubahan status parkir ke dalam tabel log histori, volume basis data akan membesar secara cepat dalam jangka panjang. Oleh karena itu, disarankan menerapkan metode partisi tabel (*table partitioning*) berbasis waktu pada PostgreSQL agar kueri pencarian data histori tetap berjalan responsif.
