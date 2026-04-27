const express = require('express');
const router = express.Router();
const cadenceController = require('../controllers/cadenceController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// CRUD routes
router.get('/', cadenceController.getCadences);
router.get('/stats', cadenceController.getStats);
router.get('/:id', cadenceController.getCadence);
router.post('/', cadenceController.createCadence);
router.put('/:id', cadenceController.updateCadence);
router.delete('/:id', cadenceController.deleteCadence);

// Special routes
router.post('/:id/duplicate', cadenceController.duplicateCadence);

module.exports = router;

// Made with Bob
