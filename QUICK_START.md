# 🚗 Smart Parking API - QUICK START

Ikuti langkah-langkah ini untuk menjalankan Smart Parking API:

## 🚀 Quick Start (5 menit)

### Step 1: Install & Setup
```bash
cd ~/Dokumen/sisteruas2/smart-parking-api
npm install
cp .env.example .env
```

### Step 2: Start dengan Docker (Recommended)
```bash
docker-compose up -d
npm run migrate
```

### Step 3: Access
- **API**: http://localhost:3000
- **Dashboard**: http://localhost:3000
- **pgAdmin**: http://localhost:5050 (admin@smartparking.dev / admin123)

### Step 4: Test API
```bash
# Health check
curl http://localhost:3000/health

# Get slots
curl http://localhost:3000/api/v1/slots

# Update slot
curl -X POST http://localhost:3000/api/v1/slots/1/update \
  -H "Content-Type: application/json" \
  -d '{"status":"occupied","deviceId":"ESP32-001","batteryLevel":85}'
```

### Step 5: Run Tests
```bash
# Integration tests
npm run test:integration

# Stress test (1000 updates)
npm run test:stress
```

---

## 📚 Full Documentation

Untuk dokumentasi lengkap:
- **PANDUAN_LENGKAP.md** - Penjelasan step-by-step (BACA INI DULU!)
- **LANGKAH_LENGKAP.md** - Detail implementasi setiap langkah
- **README.md** - API documentation & deployment
- **API_DOCS.json** - OpenAPI/Swagger documentation

---

## 🎯 Key Features

✅ Real-time parking slot monitoring
✅ REST API + Docker
✅ PostgreSQL database
✅ ESP32 IoT integration
✅ Web dashboard
✅ Stress testing (1000 updates)
✅ Integration testing
✅ Device health monitoring

---

## 📊 Project Structure

```
smart-parking-api/
├── src/                       # Source code
│   ├── config/               # Database config
│   ├── models/               # Data models
│   ├── controllers/          # Business logic
│   ├── routes/               # API endpoints
│   └── server.js             # Main app
├── database/                 # Database files
│   ├── schema.sql            # Schema definition
│   └── migrate.js            # Migration script
├── frontend/                 # Dashboard UI
│   └── index.html            # Web interface
├── tests/                    # Test files
│   ├── integration/          # Integration tests
│   └── stress.js             # Stress testing
├── docker-compose.yml        # Docker config
├── Dockerfile                # Docker image
├── package.json              # Dependencies
└── README.md                 # Full documentation
```

---

## 🔗 API Endpoints

### Slots
- `GET /api/v1/slots` - Get all slots
- `GET /api/v1/slots/:id` - Get single slot
- `POST /api/v1/slots/:id/update` - Update slot status

### Statistics
- `GET /api/v1/stats/:lotId` - Get statistics

### Devices
- `POST /api/v1/devices/register` - Register device
- `GET /api/v1/devices` - Get all devices
- `POST /api/v1/devices/:deviceId/heartbeat` - Send heartbeat
- `GET /api/v1/devices/status/offline` - Get offline devices

### Health
- `GET /health` - API health check

---

## 🐳 Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f api

# Restart service
docker-compose restart api

# Delete all data
docker-compose down -v
```

---

## 🧪 Testing Commands

```bash
# Run all tests
npm test

# Integration tests only
npm run test:integration

# Stress test (1000 updates)
npm run test:stress

# Watch mode
npm run dev
```

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 3000 in use | `PORT=3001 npm run dev` |
| DB connection error | `docker-compose restart postgres` |
| CORS error | Update `CORS_ORIGIN` in `.env` |
| Migration failed | Check DB logs: `docker-compose logs postgres` |

---

## 📋 Checklist Implementation

- [ ] Install dependencies (`npm install`)
- [ ] Copy .env file (`cp .env.example .env`)
- [ ] Start Docker (`docker-compose up -d`)
- [ ] Run migrations (`npm run migrate`)
- [ ] Start server (`npm run dev`)
- [ ] Test API endpoints (cURL)
- [ ] Run integration tests (`npm run test:integration`)
- [ ] Run stress tests (`npm run test:stress`)
- [ ] Access dashboard (http://localhost:3000)
- [ ] Configure ESP32 devices

---

## 🎓 What You'll Learn

✅ REST API Development (Node.js/Express)
✅ Database Design (PostgreSQL)
✅ Docker Containerization
✅ Testing & Quality Assurance
✅ IoT Integration (ESP32)
✅ Real-time Monitoring Dashboards
✅ DevOps & Deployment

---

**Next Step**: Open `PANDUAN_LENGKAP.md` untuk penjelasan detail!

**Happy Parking! 🚗✨**
