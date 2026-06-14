# 📚 DOKUMENTASI LENGKAP SMART PARKING API

## 🎯 LANGKAH-LANGKAH PENGERJAAN

Berikut adalah langkah-langkah lengkap untuk mengerjakan dan menjalankan Smart Parking API:

---

## STEP 1: Persiapan & Setup Awal

### 1.1 Instalasi Dependencies
```bash
cd smart-parking-api
npm install
```

**Dependencies yang diinstall:**
- **express**: Web framework untuk REST API
- **pg**: PostgreSQL database driver
- **dotenv**: Environment variables management
- **cors**: Cross-Origin Resource Sharing
- **helmet**: Security headers
- **express-rate-limit**: Rate limiting untuk protection
- **socket.io**: Real-time communication (optional)
- **uuid**: Unique ID generation
- **jest**: Testing framework
- **supertest**: HTTP assertion library
- **nodemon**: Auto-reload development server

### 1.2 Setup Environment
```bash
cp .env.example .env
```

Edit `.env` sesuai kebutuhan:
```env
DATABASE_URL=postgresql://parking_user:password123@localhost:5432/parking_db
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3001
```

---

## STEP 2: Database Setup

### 2.1 Opsi A: Dengan Docker (RECOMMENDED)

```bash
# Build dan start PostgreSQL
docker-compose up -d postgres pgadmin

# Verify database connection
docker-compose exec postgres psql -U parking_user -d parking_db -c "\dt"

# Run migrations
npm run migrate
```

### 2.2 Opsi B: Manual PostgreSQL

```bash
# Buat database
createdb -U postgres parking_db

# Buat user
psql -U postgres << EOF
CREATE USER parking_user WITH PASSWORD 'password123';
GRANT ALL PRIVILEGES ON DATABASE parking_db TO parking_user;
EOF

# Run migrations
npm run migrate
```

### 2.3 Verifikasi Database

```bash
# Login ke PostgreSQL
psql -U parking_user -d parking_db

# Check tables
\dt

# Check sample data
SELECT * FROM parking_lots;
```

---

## STEP 3: Development Server

### 3.1 Jalankan API

```bash
# Development mode (dengan auto-reload)
npm run dev

# Production mode
npm start
```

Output akan terlihat seperti:
```
╔════════════════════════════════════════════╗
║    🚗 SMART PARKING API - SERVER STARTED 🚗    ║
╠════════════════════════════════════════════╣
║  Server running on: http://localhost:3000         ║
║  Environment: development           ║
║  Database: localhost:5432           ║
╚════════════════════════════════════════════╝
```

### 3.2 Test Health Check

```bash
curl http://localhost:3000/health

# Response:
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 5.234
}
```

---

## STEP 4: API Testing

### 4.1 Manual Testing dengan cURL

**Get all slots:**
```bash
curl http://localhost:3000/api/v1/slots
```

**Update slot status:**
```bash
curl -X POST http://localhost:3000/api/v1/slots/1/update \
  -H "Content-Type: application/json" \
  -d '{
    "status": "occupied",
    "deviceId": "ESP32-001",
    "batteryLevel": 85
  }'
```

**Register device:**
```bash
curl -X POST http://localhost:3000/api/v1/devices/register \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": "ESP32-001",
    "slotId": 1,
    "macAddress": "AA:BB:CC:DD:EE:FF",
    "name": "Parking Slot A-001"
  }'
```

**Get statistics:**
```bash
curl http://localhost:3000/api/v1/stats/1
```

### 4.2 Automated Testing

**Integration Tests:**
```bash
npm run test:integration

# Output:
 PASS  tests/integration/api.test.js
  Integration Tests - Parking API
    Slots Endpoints
      ✓ GET /api/v1/slots - Should get all slots (45ms)
      ✓ POST /api/v1/slots/:id/update - Should update slot status (32ms)
      ✓ GET /api/v1/stats/:lotId - Should get statistics (28ms)
    Device Endpoints
      ✓ POST /api/v1/devices/register - Should register device (41ms)
      ✓ GET /api/v1/devices - Should get all devices (35ms)
      ✓ POST /api/v1/devices/:deviceId/heartbeat - Should send heartbeat (30ms)
    Error Handling
      ✓ Should return 404 for unknown route (12ms)
      ✓ POST /api/v1/slots/:id/update - Should fail without status (18ms)
    Health Check
      ✓ GET /health - Should return OK (8ms)

Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
```

---

## STEP 5: Stress Testing (1000 Updates)

### 5.1 Jalankan Stress Test

```bash
npm run test:stress

# Output:
╔════════════════════════════════════════════╗
║      🚗 STRESS TEST: 1000 Slot Updates     ║
╠════════════════════════════════════════════╣
║  Total updates: 1000
║  Concurrent: 50
║  Rate: 20 batches
╚════════════════════════════════════════════╝

[██████████████████░░░░] 73.5% 735/1000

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

🌟 EXCELLENT: >100 req/s
```

---

## STEP 6: Dashboard Monitoring

### 6.1 Akses Dashboard

Buka browser:
```
http://localhost:3000
```

**Dashboard Features:**
- 📊 Real-time statistics (Total, Occupied, Free, Occupancy Rate)
- 🅿️ Visual parking slot grid (Green=Free, Red=Occupied)
- 🔋 Connected devices status
- 🔄 Auto-refresh every 5 seconds
- ⟳ Manual refresh button

### 6.2 Mock Data untuk Testing Dashboard

Jalankan update slot status:
```bash
# Terminal 1: Start API
npm run dev

# Terminal 2: Generate mock data
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/v1/slots/$i/update \
    -H "Content-Type: application/json" \
    -d "{\"status\": \"occupied\", \"deviceId\": \"ESP32-$i\", \"batteryLevel\": 80}"
  sleep 1
done
```

---

## STEP 7: Docker Deployment

### 7.1 Build dan Start dengan Docker

```bash
# Build images
docker-compose build

# Start all services
docker-compose up

# Verify services
docker-compose ps

# Output:
NAME          COMMAND                  SERVICE    STATUS
parking_db    "docker-entrypoint..."   postgres   Up (healthy)
parking_api   "docker-entrypoint..."   api        Up
parking_pgadmin "entry.sh"             pgadmin    Up
```

### 7.2 Database Management dengan pgAdmin

```
URL: http://localhost:5050
Email: admin@smartparking.dev
Password: admin123
```

**Langkah di pgAdmin:**
1. Right-click "Servers" → Create → Server
2. General: Name = "Parking DB"
3. Connection:
   - Host: postgres
   - Username: parking_user
   - Password: password123
   - Database: parking_db
4. Save

### 7.3 Manage Services

```bash
# View logs
docker-compose logs -f api

# Stop services
docker-compose down

# Remove volumes
docker-compose down -v

# Restart specific service
docker-compose restart api
```

---

## STEP 8: ESP32 Integration (Real Hardware)

### 8.1 Arduino IDE Setup

1. Install ESP32 board via Board Manager
2. Select Board: "ESP32 Dev Module"
3. Copy & modify ESP32 code dari README.md

### 8.2 Flash & Test

```cpp
// Key configuration untuk device
const char* apiUrl = "http://192.168.1.100:3000/api/v1";
const char* deviceId = "ESP32-001";
const int slotId = 1;

// Sensor pin untuk detect occupancy
const int sensorPin = 4; // GPIO4

// Upload ke ESP32
// Tools → Upload
```

### 8.3 Monitoring Device

```bash
# Check device status
curl http://localhost:3000/api/v1/devices/ESP32-001

# Check offline devices
curl http://localhost:3000/api/v1/devices/status/offline

# View device heartbeat
curl http://localhost:3000/api/v1/devices
```

---

## STEP 9: Production Deployment

### 9.1 Prepare Production Build

```bash
# Build production Docker image
docker build -f Dockerfile.prod -t parking-api:1.0 .

# Tag image
docker tag parking-api:1.0 your-registry/parking-api:1.0

# Push to registry
docker push your-registry/parking-api:1.0
```

### 9.2 Deploy ke Cloud

**AWS EC2:**
```bash
# SSH ke instance
ssh -i key.pem ec2-user@instance.ip

# Clone repository
git clone https://github.com/your/repo.git
cd smart-parking-api

# Setup & run
docker-compose -f docker-compose.yml up -d
```

**Heroku:**
```bash
heroku login
heroku create your-parking-app
git push heroku main
```

---

## STEP 10: Monitoring & Maintenance

### 10.1 Check API Status

```bash
# Health check
curl http://localhost:3000/health

# Database connection
curl http://localhost:3000/api/v1/slots

# View logs
docker-compose logs -f api
```

### 10.2 Database Backup

```bash
# Backup database
docker-compose exec postgres pg_dump -U parking_user parking_db > backup.sql

# Restore database
cat backup.sql | docker-compose exec -T postgres psql -U parking_user parking_db
```

### 10.3 Monitoring Performance

```bash
# Check API response time
time curl http://localhost:3000/api/v1/slots

# Monitor CPU & Memory
docker stats parking_api

# Check database size
docker-compose exec postgres psql -U parking_user -d parking_db -c "SELECT * FROM pg_database_size('parking_db');"
```

---

## 📊 Troubleshooting

### Issue: Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
```bash
# Check if PostgreSQL running
docker-compose ps postgres

# Restart service
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

### Issue: Port Already in Use

```
Error: listen EADDRINUSE :::3000
```

**Solution:**
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

### Issue: CORS Error

**Solution:**
Edit `.env`:
```env
CORS_ORIGIN=http://your-frontend-url.com
```

---

## ✅ Checklist Completion

- [ ] Install dependencies (`npm install`)
- [ ] Setup environment (`.env`)
- [ ] Database migration (`npm run migrate`)
- [ ] Start development server (`npm run dev`)
- [ ] Test API endpoints (cURL)
- [ ] Run integration tests (`npm run test:integration`)
- [ ] Run stress tests (`npm run test:stress`)
- [ ] Access dashboard (http://localhost:3000)
- [ ] Docker setup (`docker-compose up`)
- [ ] pgAdmin access (http://localhost:5050)
- [ ] ESP32 configuration & upload
- [ ] Production deployment
- [ ] Monitoring & logging setup

---

## 📞 Support

Jika ada pertanyaan atau error:

1. Check README.md
2. Check logs: `docker-compose logs -f`
3. Check database: pgAdmin atau psql
4. Test API endpoints: Postman atau cURL
5. Verify environment: `cat .env`

**Happy Parking! 🚗✨**
