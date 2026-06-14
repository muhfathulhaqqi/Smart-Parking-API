const express = require('express');
const { SlotController, DeviceController } = require('../controllers/Controller');

const router = express.Router();

// ============ PARKING SLOTS ROUTES ============
router.get('/slots', SlotController.getAllSlots);
router.get('/slots/:id', SlotController.getSlot);
router.post('/slots/:id/update', SlotController.updateSlotStatus);
router.get('/stats/:lotId', SlotController.getStats);

// ============ DEVICE ROUTES ============
router.post('/devices/register', DeviceController.registerDevice);
router.get('/devices', DeviceController.getAllDevices);
router.get('/devices/:deviceId', DeviceController.getDevice);
router.post('/devices/:deviceId/heartbeat', DeviceController.sendHeartbeat);
router.get('/devices/status/offline', DeviceController.getOfflineDevices);

module.exports = router;
