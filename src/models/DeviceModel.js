const { query } = require('../config/database');

// ESP32 Device Model
class DeviceModel {
  // Register device
  static async register(deviceId, slotId, macAddress, name = null) {
    const result = await query(
      `INSERT INTO esp32_devices (device_id, slot_id, mac_address, name)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (device_id) DO UPDATE
       SET last_heartbeat = NOW(), status = 'active'
       RETURNING *`,
      [deviceId, slotId, macAddress, name]
    );
    return result.rows[0];
  }

  // Get device
  static async getDevice(deviceId) {
    const result = await query(
      `SELECT * FROM esp32_devices WHERE device_id = $1`,
      [deviceId]
    );
    return result.rows[0];
  }

  // Update heartbeat (to check if device is alive)
  static async updateHeartbeat(deviceId, batteryLevel = null) {
    const result = await query(
      `UPDATE esp32_devices 
       SET last_heartbeat = NOW(), battery_level = COALESCE($2, battery_level), status = 'active'
       WHERE device_id = $1
       RETURNING *`,
      [deviceId, batteryLevel]
    );
    return result.rows[0];
  }

  // Get all devices
  static async getAllDevices() {
    const result = await query(
      `SELECT ed.*, ps.slot_number, ps.status as slot_status
       FROM esp32_devices ed
       LEFT JOIN parking_slots ps ON ed.slot_id = ps.id
       ORDER BY ed.created_at DESC`
    );
    return result.rows;
  }

  // Check offline devices (no heartbeat for more than 5 minutes)
  static async getOfflineDevices() {
    const result = await query(
      `SELECT * FROM esp32_devices 
       WHERE status = 'active' AND last_heartbeat < NOW() - INTERVAL '5 minutes'`
    );
    return result.rows;
  }
}

module.exports = DeviceModel;
