# 🚗 Panduan Lengkap: Smart Parking Monitoring API

Panduan ini menjelaskan **langkah demi langkah** cara membuat dan menjalankan Smart Parking API dengan teknologi REST API, Docker, dan PostgreSQL.

---

## 📋 DAFTAR ISI

1. [Konsep & Arsitektur](#konsep--arsitektur)
2. [Teknologi yang Digunakan](#teknologi-yang-digunakan)
3. [Prerequisites](#prerequisites)
4. [Langkah 1: Project Setup](#langkah-1-project-setup)
5. [Langkah 2: Database Setup](#langkah-2-database-setup)
6. [Langkah 3: API Development](#langkah-3-api-development)
7. [Langkah 4: Testing](#langkah-4-testing)
8. [Langkah 5: Docker Deployment](#langkah-5-docker-deployment)
9. [Langkah 6: Dashboard Monitoring](#langkah-6-dashboard-monitoring)
10. [Langkah 7: ESP32 Integration](#langkah-7-esp32-integration)

---

## 🎯 Konsep & Arsitektur

### Konsep Baru
Setiap **slot parkir** menjadi **distributed node IoT**:
- 🔌 **ESP32 Device** di setiap slot parkir
- 📡 **Kirim status slot** ke API secara real-time
- ☁️ **Cloud Backend** untuk aggregation dan analytics

### Fitur Utama
```
┌─────────────────────────────┐
│  Real-time Slot Monitoring  │
│  ✓ occupied/free status     │
│  ✓ Dashboard monitoring     │
│  ✓ Device health checks     │
│  ✓ Statistics & analytics   │
└─────────────────────────────┘
```

### Teknologi Stack
- **Backend**: Node.js + Express
- **Database**: PostgreSQL
- **Containerization**: Docker & Docker Compose
- **Testing**: Jest + Supertest (Integration), Autocannon (Stress)
- **Frontend**: HTML5 + Vanilla JS (Real-time updates)

---

## 💻 Teknologi yang Digunakan

### Backend
- **Express.js** - Web framework
- **pg (node-postgres)** - PostgreSQL driver
- **Helmet.js** - Security middleware
- **CORS** - Cross-origin requests
- **Rate Limiter** - DDoS protection

### Database
- **PostgreSQL 15**
- **Migrations** - Schema management
- **Indexes** - Performance optimization
- **JSON support** - Flexible metadata

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **pgAdmin** - Database GUI management

### Testing
- **Jest** - Unit & integration testing
- **Supertest** - HTTP assertions
- **Autocannon** - Load testing

---

## ✅ Prerequisites

Sebelum memulai, pastikan sudah terinstall:

```bash
# Check versions
node --version    # >= 18.0.0
npm --version     # >= 9.0.0
docker --version  # >= 20.0.0
docker-compose --version  # >= 2.0.0
```

Jika belum, install dari:
- [Node.js](https://nodejs.org)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)

---

## 🚀 Langkah 1: Project Setup

### 1.1 Clone/Create Project

```bash
cd ~/Dokumen/sisteruas2
cd smart-parking-api
```

### 1.2 Install Dependencies

```bash
npm install
```

**Apa yang di-install:**

| Package | Fungsi |
|---------|--------|
| express | REST API framework |
| pg | PostgreSQL driver |
| dotenv | Environment config |
| cors | Cross-origin support |
| helmet | Security headers |
| express-rate-limit | Rate limiting |
| jest | Testing framework |
| supertest | HTTP testing |
| nodemon | Auto-reload dev |

### 1.3 Setup Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_USER=parking_user
DB_PASSWORD=password123
DB_NAME=parking_db
CORS_ORIGIN=*
```

---

## 🗄️ Langkah 2: Database Setup

### Option A: Dengan Docker (RECOMMENDED ⭐)

```bash
# Start PostgreSQL container
docker-compose up -d postgres

# Verify
docker-compose ps

# Run migrations
npm run migrate
```

### Option B: Manual PostgreSQL

```bash
# Create database
createdb -U postgres parking_db

# Create user
psql -U postgres -c "
  CREATE USER parking_user WITH PASSWORD 'password123';
  GRANT ALL PRIVILEGES ON DATABASE parking_db TO parking_user;
"

# Run migrations
npm run migrate
```

### 2.1 Verifikasi Database

```bash
# Check table created
psql -U parking_user -d parking_db -c "\dt"

# Check sample data
psql -U parking_user -d parking_db -c "SELECT * FROM parking_lots;"
```

**Expected Output:**
```
 id |    name     |     location      | total_slots | created_at
----+-------------+-------------------+-------------+------------
  1 | Parkir Mall A | Jalan Sudirman... |          50 | ...
  2 | Parkir Resi | Jalan Ahmad Yani... |          30 | ...
(2 rows)
```

---

## 💻 Langkah 3: API Development

### 3.1 File Structure

Project sudah dibuat dengan struktur:

```
src/
├── config/
│   └── database.js          ← Database connection pool
├── models/
│   ├── ParkingSlotModel.js  ← Slot queries
│   └── DeviceModel.js       ← Device queries
├── controllers/
│   └── Controller.js        ← Business logic
├── routes/
│   └── api.js               ← API endpoints
├── middleware/
│   └── errorHandler.js      ← Error handling
└── server.js                ← Main Express app

database/
├── schema.sql               ← Database schema
└── migrate.js               ← Migration runner

tests/
├── integration/
│   └── api.test.js          ← Integration tests
└── stress.js                ← Stress testing (1000 updates)

frontend/
└── index.html               ← Dashboard UI
```

### 3.2 Start Development Server

```bash
# Development mode (dengan auto-reload)
npm run dev

# Atau production mode
npm start
```

**Output:**
```
╔════════════════════════════════════════════╗
║    🚗 SMART PARKING API - SERVER STARTED 🚗    ║
╠════════════════════════════════════════════╣
║  Server running on: http://localhost:3000         ║
║  Environment: development           ║
║  Database: localhost:5432           ║
╚════════════════════════════════════════════╝
```

### 3.3 Test API Endpoints

**1. Health Check**
```bash
curl http://localhost:3000/health
```

**2. Get All Slots**
```bash
curl http://localhost:3000/api/v1/slots
```

**3. Update Slot Status (dari ESP32)**
```bash
curl -X POST http://localhost:3000/api/v1/slots/1/update \
  -H "Content-Type: application/json" \
  -d '{
    "status": "occupied",
    "deviceId": "ESP32-001",
    "batteryLevel": 85
  }'
```

**4. Register Device**
```bash
curl -X POST http://localhost:3000/api/v1/devices/register \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": "ESP32-001",
    "slotId": 1,
    "macAddress": "AA:BB:CC:DD:EE:FF",
    "name": "Slot A-001"
  }'
```

**5. Get Statistics**
```bash
curl http://localhost:3000/api/v1/stats/1
```

---

## 🧪 Langkah 4: Testing

### 4.1 Integration Testing

```bash
npm run test:integration
```

**Test Cases:**
- ✅ GET /slots - Dapatkan semua slots
- ✅ POST /slots/:id/update - Update slot status
- ✅ GET /stats/:lotId - Dapatkan statistik
- ✅ POST /devices/register - Register device
- ✅ GET /devices - Dapatkan semua devices
- ✅ POST /devices/:id/heartbeat - Send heartbeat
- ✅ Error handling & validation
- ✅ Health check

**Expected Result:**
```
Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Time:        2.543s
```

### 4.2 Stress Testing (1000 Updates)

```bash
npm run test:stress
```

**Skenario:**
- 📊 1000 concurrent slot updates
- ⚡ 50 simultaneous requests
- ⏱️ Monitor response time
- 📈 Calculate throughput

**Expected Result:**
```
╔════════════════════════════════════════════╗
║           📊 TEST RESULTS 📊              ║
╠════════════════════════════════════════════╣
║  ✓ Success: 1000
║  ✗ Errors: 0
║  Error Rate: 0.00%
║  Total Time: 15.23s
║  Throughput: 65.70 req/s
║  Avg Response: 15.23ms
╚════════════════════════════════════════════╝

🌟 EXCELLENT: >50 req/s ✓
```

---

## 🐳 Langkah 5: Docker Deployment

### 5.1 Persiapan

```bash
# Pastikan Docker running
docker --version

# Verifikasi docker-compose
docker-compose --version
```

### 5.2 Build & Start Services

```bash
# Build images
docker-compose build

# Start all services
docker-compose up -d

# Verify services
docker-compose ps
```

**Output:**
```
NAME          COMMAND                  SERVICE    STATUS
parking_db    "docker-entrypoint..."   postgres   Up (healthy)
parking_api   "docker-entrypoint..."   api        Up
parking_pgadmin "entry.sh"             pgadmin    Up
```

### 5.3 Access Services

| Service | URL | Credentials |
|---------|-----|-------------|
| API | http://localhost:3000 | - |
| Dashboard | http://localhost:3000 | - |
| pgAdmin | http://localhost:5050 | admin@smartparking.dev / admin123 |
| PostgreSQL | localhost:5432 | parking_user / password123 |

### 5.4 Database Management dengan pgAdmin

1. Open http://localhost:5050
2. Login: `admin@smartparking.dev` / `admin123`
3. Right-click "Servers" → Create → Server
4. **General Tab:**
   - Name: `Parking DB`
5. **Connection Tab:**
   - Host: `postgres`
   - Username: `parking_user`
   - Password: `password123`
   - Database: `parking_db`
6. Click Save

### 5.5 View Logs

```bash
# API logs
docker-compose logs -f api

# Database logs
docker-compose logs -f postgres

# All logs
docker-compose logs -f
```

---

## 📊 Langkah 6: Dashboard Monitoring

### 6.1 Akses Dashboard

Buka di browser:
```
http://localhost:3000
```

### 6.2 Dashboard Features

| Fitur | Deskripsi |
|-------|-----------|
| 📊 Statistics | Total slots, Occupied, Free, Occupancy Rate |
| 🅿️ Slot Grid | Visual representation (Green=Free, Red=Occupied) |
| 🔋 Devices | Connected ESP32 devices dengan battery level |
| 🔄 Auto-refresh | Update setiap 5 detik |
| ⟳ Manual Refresh | Button refresh manual |

### 6.3 Generate Test Data

```bash
# Terminal 1: Ensure server running
npm run dev

# Terminal 2: Generate data
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/v1/slots/$i/update \
    -H "Content-Type: application/json" \
    -d "{\"status\": \"occupied\", \"deviceId\": \"ESP32-$i\", \"batteryLevel\": 80}"
  sleep 1
done
```

Dashboard akan langsung menampilkan update real-time!

---

## 🔌 Langkah 7: ESP32 Integration

### 7.1 Arduino IDE Setup

```
1. Tools → Board Manager
2. Search: esp32
3. Install: ESP32 by Espressif Systems
4. Tools → Board → ESP32 Dev Module
5. Tools → Port → /dev/ttyUSB0 (atau COM port di Windows)
```

### 7.2 Upload Sketch

Code sudah tersedia di dokumentasi. Sesuaikan:

```cpp
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* apiUrl = "http://192.168.1.100:3000/api/v1";
const char* deviceId = "ESP32-001";
const int slotId = 1;
const int sensorPin = 4; // GPIO4 untuk sensor occupancy
```

### 7.3 Monitoring Device

```bash
# Check device registered
curl http://localhost:3000/api/v1/devices/ESP32-001

# Get all devices
curl http://localhost:3000/api/v1/devices

# Check offline devices
curl http://localhost:3000/api/v1/devices/status/offline
```

---

## ✅ Checklist Pengerjaan

Gunakan checklist ini untuk track progress:

- [x] **Setup Project** - Install npm dependencies
- [x] **Database Setup** - Create PostgreSQL & run migrations
- [x] **API Development** - Models, Controllers, Routes
- [x] **Testing** - Integration & Stress tests
- [ ] **Docker Setup** - Run: `docker-compose up`
- [ ] **Dashboard** - Open: http://localhost:3000
- [ ] **Device Integration** - Configure & upload ESP32
- [ ] **Monitoring** - Test real-time updates
- [ ] **Production Deploy** - Deploy to cloud (AWS, Heroku, etc)

---

## 🎓 Ringkasan Pembelajaran

### Konsep yang Dipelajari:
1. **IoT Integration** - ESP32 devices sebagai sensor nodes
2. **Real-time Data** - WebSocket/polling untuk monitoring
3. **REST API Design** - RESTful endpoints dengan best practices
4. **Database Design** - Schema dengan relationships & indexes
5. **Docker** - Containerization & orchestration
6. **Testing** - Integration & stress testing
7. **DevOps** - Deployment & monitoring

### Skills yang Dikembangkan:
✅ Backend Development (Node.js/Express)
✅ Database Design (PostgreSQL)
✅ API Design (REST principles)
✅ DevOps (Docker/Compose)
✅ Testing (Jest, load testing)
✅ IoT Integration (ESP32/HTTP)
✅ Frontend Development (HTML/JS)

---

## 📞 Troubleshooting

### Error: `connect ECONNREFUSED 127.0.0.1:5432`
```bash
# PostgreSQL tidak jalan
docker-compose restart postgres
```

### Error: `Port 3000 already in use`
```bash
# Ganti port di .env
PORT=3001 npm run dev
```

### Error: `CORS error`
```bash
# Update CORS_ORIGIN di .env
CORS_ORIGIN=http://your-frontend.com
```

### Error: `Migrations failed`
```bash
# Check database connection
docker-compose logs postgres

# Re-run migrations
npm run migrate
```

---

## 📚 Resources

- [Express.js Documentation](https://expressjs.com)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)
- [Docker Documentation](https://docs.docker.com)
- [ESP32 Arduino Core](https://github.com/espressif/arduino-esp32)

---

**🎉 Selesai! Smart Parking API siap digunakan.**

Untuk pertanyaan lebih lanjut, refer ke `README.md` dan `LANGKAH_LENGKAP.md`.

**Happy Parking! 🚗✨**
