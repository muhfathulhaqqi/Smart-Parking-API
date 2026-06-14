# Smart Parking - Parking Slot Monitoring API

🚗 REST API + Docker untuk monitoring real-time slot parkir dengan IoT (ESP32).

## 📋 Fitur Utama

- ✅ **Real-time Slot Status** - Monitoring status occupied/free secara real-time
- ✅ **Dashboard** - Web dashboard untuk visualisasi slot parkir
- ✅ **IoT Integration** - Integrasi ESP32 sensor untuk setiap slot parkir
- ✅ **Device Management** - Register dan monitor health devices
- ✅ **Statistics** - Analytics occupancy rate dan trend
- ✅ **REST API** - Complete RESTful API untuk integrasi
- ✅ **Docker** - Containerized deployment dengan Docker Compose
- ✅ **PostgreSQL** - Database relasional untuk data persistence

## 🏗️ Arsitektur

```
┌─────────────────────────────────────────────────────────┐
│                    SMART PARKING SYSTEM                  │
├─────────────────────────────────────────────────────────┤
│  
│  ┌──────────────────────────────────────────────────┐
│  │          Dashboard (Web UI)                       │
│  │  http://localhost:3000                           │
│  └──────────────────┬───────────────────────────────┘
│                     │
│  ┌──────────────────▼───────────────────────────────┐
│  │          REST API (Node.js/Express)             │
│  │  ✓ Slots Management                             │
│  │  ✓ Device Management                            │
│  │  ✓ Statistics & Analytics                       │
│  └──────────────────┬───────────────────────────────┘
│                     │
│  ┌──────────────────▼───────────────────────────────┐
│  │          PostgreSQL Database                     │
│  │  ✓ parking_lots                                  │
│  │  ✓ parking_slots                                 │
│  │  ✓ esp32_devices                                 │
│  │  ✓ parking_events                                │
│  │  ✓ slot_statistics                               │
│  └──────────────────────────────────────────────────┘
│
│  ┌──────────────────────────────────────────────────┐
│  │          IoT Devices (ESP32)                      │
│  │  Device 1 ──┐                                    │
│  │  Device 2 ──┼──→ HTTP/WebSocket → API            │
│  │  Device 3 ──┘                                    │
│  └──────────────────────────────────────────────────┘
│
└─────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### 1. Prerequisites
- Docker & Docker Compose
- Node.js 18+ (untuk development tanpa Docker)
- PostgreSQL 15 (jika tidak menggunakan Docker)

### 2. Setup dengan Docker

```bash
# Clone repository
cd smart-parking-api

# Copy environment file
cp .env.example .env

# Build dan start containers
docker-compose up --build

# Buka browser
open http://localhost:3000
```

### 3. Setup Manual (tanpa Docker)

```bash
# Install dependencies
npm install

# Setup database
npm run migrate

# Development mode
npm run dev

# Production build
npm run build && npm start
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Endpoints

#### Parking Slots

**GET** `/slots` - Dapatkan semua slots
```bash
curl http://localhost:3000/api/v1/slots?lotId=1&status=free
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "lot_id": 1,
      "slot_number": "A-001",
      "status": "free",
      "level": "basement",
      "lot_name": "Parkir Mall A",
      "last_updated": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**POST** `/slots/:id/update` - Update status slot (dari ESP32)
```bash
curl -X POST http://localhost:3000/api/v1/slots/1/update \
  -H "Content-Type: application/json" \
  -d '{
    "status": "occupied",
    "deviceId": "ESP32-001",
    "batteryLevel": 85
  }'
```

**GET** `/stats/:lotId` - Dapatkan statistik slot
```bash
curl http://localhost:3000/api/v1/stats/1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "lot_id": 1,
    "total_slots": 50,
    "occupied": 35,
    "free": 15,
    "maintenance": 0,
    "occupancy_rate": 70.00
  }
}
```

#### Devices

**POST** `/devices/register` - Register ESP32 device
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

**GET** `/devices` - Dapatkan semua devices
```bash
curl http://localhost:3000/api/v1/devices
```

**POST** `/devices/:deviceId/heartbeat` - Send heartbeat
```bash
curl -X POST http://localhost:3000/api/v1/devices/ESP32-001/heartbeat \
  -H "Content-Type: application/json" \
  -d '{ "batteryLevel": 80 }'
```

**GET** `/devices/status/offline` - Dapatkan devices offline
```bash
curl http://localhost:3000/api/v1/devices/status/offline
```

### Health Check

**GET** `/health` - API health status
```bash
curl http://localhost:3000/health
```

## 🧪 Testing

### Integration Tests
```bash
npm run test:integration
```

### Stress Testing (1000 updates)
```bash
npm run test:stress
```

**Expected Results:**
- ✓ 1000 slot updates processed
- ✓ Response time: < 50ms average
- ✓ Throughput: > 50 requests/second

## 📊 Database Schema

### parking_lots
```sql
- id: INTEGER PRIMARY KEY
- name: VARCHAR(100) UNIQUE
- location: VARCHAR(255)
- total_slots: INTEGER
- created_at: TIMESTAMP
```

### parking_slots
```sql
- id: INTEGER PRIMARY KEY
- lot_id: INTEGER FOREIGN KEY
- slot_number: VARCHAR(50)
- status: ENUM (occupied, free, maintenance)
- level: ENUM (basement, ground, level_1, level_2, level_3)
- sensor_id: VARCHAR(100) UNIQUE
- last_updated: TIMESTAMP
```

### esp32_devices
```sql
- id: INTEGER PRIMARY KEY
- device_id: VARCHAR(100) UNIQUE
- slot_id: INTEGER FOREIGN KEY
- mac_address: VARCHAR(20)
- battery_level: INTEGER
- last_heartbeat: TIMESTAMP
- status: VARCHAR(20) (active, inactive)
```

### parking_events
```sql
- id: INTEGER PRIMARY KEY
- slot_id: INTEGER FOREIGN KEY
- device_id: VARCHAR(100)
- event_type: VARCHAR(50)
- from_status → to_status
- timestamp: TIMESTAMP
- metadata: JSONB
```

## 🔧 ESP32 Integration Example

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Configuration
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* apiUrl = "http://192.168.1.100:3000/api/v1";
const char* deviceId = "ESP32-001";
const int slotId = 1;
const int sensorPin = 4;

void setup() {
  Serial.begin(115200);
  pinMode(sensorPin, INPUT);
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected!");
  
  registerDevice();
}

void loop() {
  // Read sensor
  int sensorValue = digitalRead(sensorPin);
  String status = sensorValue ? "occupied" : "free";
  
  // Update slot status
  updateSlotStatus(status);
  
  // Send heartbeat
  sendHeartbeat(95);
  
  delay(10000); // Update every 10 seconds
}

void registerDevice() {
  HTTPClient http;
  http.begin(String(apiUrl) + "/devices/register");
  http.addHeader("Content-Type", "application/json");
  
  DynamicJsonDocument doc(256);
  doc["deviceId"] = deviceId;
  doc["slotId"] = slotId;
  doc["macAddress"] = WiFi.macAddress();
  doc["name"] = "Slot A-001";
  
  String payload;
  serializeJson(doc, payload);
  
  int httpCode = http.POST(payload);
  Serial.println("Device registered: " + String(httpCode));
  http.end();
}

void updateSlotStatus(String status) {
  HTTPClient http;
  http.begin(String(apiUrl) + "/slots/" + String(slotId) + "/update");
  http.addHeader("Content-Type", "application/json");
  
  DynamicJsonDocument doc(256);
  doc["status"] = status;
  doc["deviceId"] = deviceId;
  doc["batteryLevel"] = 95;
  
  String payload;
  serializeJson(doc, payload);
  
  int httpCode = http.POST(payload);
  Serial.println("Slot updated: " + status + " (" + String(httpCode) + ")");
  http.end();
}

void sendHeartbeat(int batteryLevel) {
  HTTPClient http;
  http.begin(String(apiUrl) + "/devices/" + deviceId + "/heartbeat");
  http.addHeader("Content-Type", "application/json");
  
  DynamicJsonDocument doc(256);
  doc["batteryLevel"] = batteryLevel;
  
  String payload;
  serializeJson(doc, payload);
  
  int httpCode = http.POST(payload);
  Serial.println("Heartbeat sent: " + String(httpCode));
  http.end();
}
```

## 📁 Project Structure

```
smart-parking-api/
├── src/
│   ├── config/
│   │   └── database.js           # DB connection pool
│   ├── controllers/
│   │   └── Controller.js         # Business logic
│   ├── models/
│   │   ├── ParkingSlotModel.js   # Slot operations
│   │   └── DeviceModel.js        # Device operations
│   ├── routes/
│   │   └── api.js                # API endpoints
│   ├── middleware/
│   │   └── errorHandler.js       # Error & validation
│   └── server.js                 # Express app
├── database/
│   ├── schema.sql                # Database schema
│   └── migrate.js                # Migration script
├── frontend/
│   └── index.html                # Dashboard UI
├── tests/
│   ├── integration/
│   │   └── api.test.js           # Integration tests
│   └── stress.js                 # Stress test (1000 updates)
├── docker-compose.yml            # Docker Compose config
├── Dockerfile                    # Production Dockerfile
├── package.json                  # Dependencies
└── .env.example                  # Environment template
```

## 📈 Pengujian

### 1. Integration Testing
```bash
npm run test:integration
```

**Test Coverage:**
- ✓ GET /slots - Dapatkan semua slots
- ✓ POST /slots/:id/update - Update slot status
- ✓ GET /stats/:lotId - Dapatkan statistik
- ✓ POST /devices/register - Register device
- ✓ GET /devices - Dapatkan semua devices
- ✓ POST /devices/:id/heartbeat - Heartbeat
- ✓ Error handling & validation

### 2. Stress Testing
```bash
npm run test:stress
```

**Skenario:**
- 1000 concurrent slot updates
- 50 simultaneous requests
- Response time monitoring
- Error rate tracking

**Target:**
- ✓ Throughput: > 50 req/sec
- ✓ Success rate: > 99%
- ✓ Avg response: < 100ms

## 🐳 Docker Commands

```bash
# Build images
docker-compose build

# Start services
docker-compose up

# Stop services
docker-compose down

# View logs
docker-compose logs -f api

# Database management
docker-compose exec postgres psql -U parking_user -d parking_db

# Access pgAdmin
# http://localhost:5050 (admin@smartparking.dev / admin123)
```

## 📊 Environment Variables

```env
# Database
DB_HOST=postgres
DB_PORT=5432
DB_USER=parking_user
DB_PASSWORD=password123
DB_NAME=parking_db

# API
PORT=3000
NODE_ENV=development
CORS_ORIGIN=*

# Logging
LOG_LEVEL=debug
```

## 🔐 Security Features

- ✅ Helmet.js - Security headers
- ✅ CORS protection
- ✅ Rate limiting (100 req/15min)
- ✅ Input validation
- ✅ SQL injection prevention (prepared statements)
- ✅ Error handling & logging

## 🚀 Deployment

### Heroku
```bash
heroku create your-app
git push heroku main
```

### AWS EC2
```bash
# Connect to instance
ssh -i key.pem ec2-user@instance.ip

# Clone & setup
git clone repo
cd smart-parking-api
docker-compose up -d
```

### DigitalOcean App Platform
Push ke Docker Hub, connect repository, deploy

## 📝 License

MIT

## 👨‍💻 Author

Smart Parking Development Team

---

**Happy Parking! 🚗✨**
