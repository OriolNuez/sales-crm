const express = require('express');
const router = express.Router();
const {
  getOpportunities,
  getPipeline,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
  updateStage,
  deleteOpportunity,
  getOpportunityStats
} = require('../controllers/opportunityController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Special routes must come before :id route
router.get('/stats', getOpportunityStats);
router.get('/pipeline', getPipeline);

// CRUD routes
router.route('/')
  .get(getOpportunities)
  .post(createOpportunity);

router.route('/:id')
  .get(getOpportunity)
  .put(updateOpportunity)
  .delete(deleteOpportunity);

// Stage update route
router.patch('/:id/stage', updateStage);

module.exports = router;

// Made with Bob
