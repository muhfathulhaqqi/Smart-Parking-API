const request = require('supertest');
const app = require('../../src/server');
const { pool, query } = require('../../src/config/database');

const TEST_DEVICE_ID = 'ESP32-TEST-001';

describe('Integration Tests - Parking API', () => {
  
  beforeAll(async () => {
    // Setup: Insert test data
    await query('DELETE FROM esp32_devices WHERE device_id = $1', [TEST_DEVICE_ID]);
    await query('UPDATE parking_slots SET sensor_id = NULL WHERE sensor_id = $1', [TEST_DEVICE_ID]);
    await query('DELETE FROM parking_lots WHERE name = $1', ['Test Lot']);
    await query(
      'INSERT INTO parking_lots (name, location, total_slots) VALUES ($1, $2, $3)',
      ['Test Lot', 'Test Location', 5]
    );
  });

  afterAll(async () => {
    // Cleanup
    await query('DELETE FROM esp32_devices WHERE device_id = $1', [TEST_DEVICE_ID]);
    await query('UPDATE parking_slots SET sensor_id = NULL WHERE sensor_id = $1', [TEST_DEVICE_ID]);
    await query('DELETE FROM parking_lots WHERE name = $1', ['Test Lot']);
    await pool.end();
  });

  describe('Slots Endpoints', () => {
    
    it('GET /api/v1/slots - Should get all slots', async () => {
      const res = await request(app)
        .get('/api/v1/slots')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('POST /api/v1/slots/:id/update - Should update slot status', async () => {
      // Get first slot
      const slots = await query('SELECT * FROM parking_slots LIMIT 1');
      const slotId = slots.rows[0]?.id;

      if (!slotId) {
        console.log('No slots found for testing');
        return;
      }

      const res = await request(app)
        .post(`/api/v1/slots/${slotId}/update`)
        .send({
          status: 'occupied',
          deviceId: TEST_DEVICE_ID,
          batteryLevel: 85,
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('occupied');
    });

    it('GET /api/v1/stats/:lotId - Should get statistics', async () => {
      const lots = await query('SELECT id FROM parking_lots LIMIT 1');
      const lotId = lots.rows[0]?.id;

      if (!lotId) return;

      const res = await request(app)
        .get(`/api/v1/stats/${lotId}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('occupancy_rate');
    });
  });

  describe('Device Endpoints', () => {
    
    it('POST /api/v1/devices/register - Should register device', async () => {
      const slots = await query('SELECT id FROM parking_slots LIMIT 1');
      const slotId = slots.rows[0]?.id;

      if (!slotId) return;

      const res = await request(app)
        .post('/api/v1/devices/register')
        .send({
          deviceId: TEST_DEVICE_ID,
          slotId: slotId,
          macAddress: 'AA:BB:CC:DD:EE:FF',
          name: 'Test Device',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.device_id).toBe(TEST_DEVICE_ID);
    });

    it('GET /api/v1/devices - Should get all devices', async () => {
      const res = await request(app)
        .get('/api/v1/devices')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('POST /api/v1/devices/:deviceId/heartbeat - Should send heartbeat', async () => {
      const res = await request(app)
        .post(`/api/v1/devices/${TEST_DEVICE_ID}/heartbeat`)
        .send({ batteryLevel: 80 })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.battery_level).toBe(80);
    });
  });

  describe('Error Handling', () => {
    
    it('Should return 404 for unknown route', async () => {
      const res = await request(app)
        .get('/api/v1/unknown')
        .expect(404);

      expect(res.body.success).toBe(false);
    });

    it('POST /api/v1/slots/:id/update - Should fail without status', async () => {
      const res = await request(app)
        .post('/api/v1/slots/1/update')
        .send({})
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('Health Check', () => {
    
    it('GET /health - Should return OK', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);

      expect(res.body.status).toBe('OK');
      expect(res.body).toHaveProperty('uptime');
    });
  });

});
