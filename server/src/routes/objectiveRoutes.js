const express = require('express');
const router = express.Router();
const objectiveController = require('../controllers/objectiveController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// CRUD routes
router.get('/', objectiveController.getObjectives);
router.get('/stats', objectiveController.getStats);
router.get('/current-week', objectiveController.getCurrentWeek);
router.get('/performance-data', objectiveController.getPerformanceData);
router.get('/:id', objectiveController.getObjective);
router.post('/', objectiveController.createObjective);
router.put('/:id', objectiveController.updateObjective);
router.delete('/:id', objectiveController.deleteObjective);

module.exports = router;

// Made with Bob
