const { query } = require('../config/database');

// Parking Slot Model
class ParkingSlotModel {
  // Get all slots with filters
  static async getAll(lotId = null, status = null) {
    let sql = `
      SELECT ps.*, pl.name as lot_name 
      FROM parking_slots ps
      LEFT JOIN parking_lots pl ON ps.lot_id = pl.id
      WHERE 1=1
    `;
    const params = [];

    if (lotId) {
      params.push(lotId);
      sql += ` AND ps.lot_id = $${params.length}`;
    }

    if (status) {
      params.push(status);
      sql += ` AND ps.status = $${params.length}`;
    }

    sql += ` ORDER BY ps.lot_id, ps.slot_number`;
    const result = await query(sql, params);
    return result.rows;
  }

  // Get single slot
  static async getById(slotId) {
    const result = await query(
      `SELECT ps.*, pl.name as lot_name 
       FROM parking_slots ps
       LEFT JOIN parking_lots pl ON ps.lot_id = pl.id
       WHERE ps.id = $1`,
      [slotId]
    );
    return result.rows[0];
  }

  // Update slot status (dari ESP32)
  static async updateStatus(slotId, status, sensorId = null) {
    const result = await query(
      `UPDATE parking_slots 
       SET status = $1, last_updated = NOW(), sensor_id = COALESCE($3, sensor_id)
       WHERE id = $2
       RETURNING *`,
      [status, slotId, sensorId]
    );

    // Log event
    if (result.rows[0]) {
      await this.logEvent(slotId, sensorId, 'status_update', result.rows[0].status, status);
    }

    return result.rows[0];
  }

  // Log parking event
  static async logEvent(slotId, deviceId, eventType, fromStatus, toStatus, metadata = null) {
    return query(
      `INSERT INTO parking_events (slot_id, device_id, event_type, from_status, to_status, metadata)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [slotId, deviceId, eventType, fromStatus, toStatus, JSON.stringify(metadata)]
    );
  }

  // Get statistics
  static async getStats(lotId) {
    const result = await query(
      `SELECT 
        lot_id,
        COUNT(*) as total_slots,
        SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied,
        SUM(CASE WHEN status = 'free' THEN 1 ELSE 0 END) as free,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) as maintenance,
        ROUND(100.0 * SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) / COUNT(*), 2) as occupancy_rate
       FROM parking_slots
       WHERE lot_id = $1
       GROUP BY lot_id`,
      [lotId]
    );
    return result.rows[0];
  }
}

module.exports = ParkingSlotModel;
