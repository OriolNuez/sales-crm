const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// CRUD routes
router.get('/', activityController.getActivities);
router.get('/stats', activityController.getStats);
router.get('/chart-data', activityController.getChartData);
router.get('/:id', activityController.getActivity);
router.post('/', activityController.createActivity);
router.put('/:id', activityController.updateActivity);
router.delete('/:id', activityController.deleteActivity);

module.exports = router;

// Made with Bob
