const ParkingSlotModel = require('../models/ParkingSlotModel');
const DeviceModel = require('../models/DeviceModel');

// Controller untuk Parking Slots
class SlotController {
  // GET /api/v1/slots - Dapatkan semua slots
  static async getAllSlots(req, res) {
    try {
      const { lotId, status } = req.query;
      const slots = await ParkingSlotModel.getAll(lotId, status);
      
      res.json({
        success: true,
        data: slots,
        total: slots.length,
      });
    } catch (error) {
      console.error('Error fetching slots:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch slots',
      });
    }
  }

  // GET /api/v1/slots/:id - Dapatkan satu slot
  static async getSlot(req, res) {
    try {
      const { id } = req.params;
      const slot = await ParkingSlotModel.getById(id);

      if (!slot) {
        return res.status(404).json({
          success: false,
          error: 'Slot not found',
        });
      }

      res.json({
        success: true,
        data: slot,
      });
    } catch (error) {
      console.error('Error fetching slot:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch slot',
      });
    }
  }

  // POST /api/v1/slots/:id/update - Update status slot (dari ESP32)
  static async updateSlotStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, deviceId, batteryLevel } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          error: 'Status is required',
        });
      }

      const slot = await ParkingSlotModel.updateStatus(id, status, deviceId);
      
      // Update device heartbeat if deviceId provided
      if (deviceId) {
        await DeviceModel.updateHeartbeat(deviceId, batteryLevel);
      }

      res.json({
        success: true,
        data: slot,
        message: 'Slot status updated',
      });
    } catch (error) {
      console.error('Error updating slot:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update slot',
      });
    }
  }

  // GET /api/v1/stats/:lotId - Dapatkan statistik
  static async getStats(req, res) {
    try {
      const { lotId } = req.params;
      const stats = await ParkingSlotModel.getStats(lotId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch statistics',
      });
    }
  }
}

// Controller untuk Devices
class DeviceController {
  // POST /api/v1/devices/register - Register ESP32
  static async registerDevice(req, res) {
    try {
      const { deviceId, slotId, macAddress, name } = req.body;

      if (!deviceId || !slotId) {
        return res.status(400).json({
          success: false,
          error: 'deviceId and slotId are required',
        });
      }

      const device = await DeviceModel.register(deviceId, slotId, macAddress, name);

      res.status(201).json({
        success: true,
        data: device,
        message: 'Device registered successfully',
      });
    } catch (error) {
      console.error('Error registering device:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to register device',
      });
    }
  }

  // GET /api/v1/devices - Dapatkan semua devices
  static async getAllDevices(req, res) {
    try {
      const devices = await DeviceModel.getAllDevices();

      res.json({
        success: true,
        data: devices,
        total: devices.length,
      });
    } catch (error) {
      console.error('Error fetching devices:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch devices',
      });
    }
  }

  // GET /api/v1/devices/:deviceId - Dapatkan satu device
  static async getDevice(req, res) {
    try {
      const { deviceId } = req.params;
      const device = await DeviceModel.getDevice(deviceId);

      if (!device) {
        return res.status(404).json({
          success: false,
          error: 'Device not found',
        });
      }

      res.json({
        success: true,
        data: device,
      });
    } catch (error) {
      console.error('Error fetching device:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch device',
      });
    }
  }

  // POST /api/v1/devices/:deviceId/heartbeat - Heartbeat dari ESP32
  static async sendHeartbeat(req, res) {
    try {
      const { deviceId } = req.params;
      const { batteryLevel } = req.body;

      const device = await DeviceModel.updateHeartbeat(deviceId, batteryLevel);

      res.json({
        success: true,
        data: device,
        message: 'Heartbeat received',
      });
    } catch (error) {
      console.error('Error processing heartbeat:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process heartbeat',
      });
    }
  }

  // GET /api/v1/devices/status/offline - Dapatkan devices offline
  static async getOfflineDevices(req, res) {
    try {
      const devices = await DeviceModel.getOfflineDevices();

      res.json({
        success: true,
        data: devices,
        total: devices.length,
      });
    } catch (error) {
      console.error('Error fetching offline devices:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch offline devices',
      });
    }
  }
}

module.exports = { SlotController, DeviceController };
