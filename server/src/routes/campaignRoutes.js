const express = require('express');
const router = express.Router();
const campaignController = require('../controllers/campaignController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// CRUD routes
router.get('/', campaignController.getCampaigns);
router.get('/stats', campaignController.getStats);
router.get('/:id', campaignController.getCampaign);
router.post('/', campaignController.createCampaign);
router.put('/:id', campaignController.updateCampaign);
router.delete('/:id', campaignController.deleteCampaign);

module.exports = router;

// Made with Bob
