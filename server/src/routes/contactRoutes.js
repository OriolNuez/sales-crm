const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// All routes require authentication
router.use(protect);

// CRUD routes
router.get('/', contactController.getContacts);
router.get('/stats', contactController.getStats);
router.get('/:id', contactController.getContact);
router.post('/', contactController.createContact);
router.put('/:id', contactController.updateContact);
router.delete('/:id', contactController.deleteContact);

// Import/Export routes
router.post('/import', upload.single('file'), contactController.importContacts);
router.get('/export/csv', contactController.exportContacts);

module.exports = router;

// Made with Bob
