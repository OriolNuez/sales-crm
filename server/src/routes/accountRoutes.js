const express = require('express');
const router = express.Router();
const {
  getAccounts,
  getAccount,
  createAccount,
  updateAccount,
  deleteAccount,
  importAccounts,
  exportAccounts,
  getAccountStats
} = require('../controllers/accountController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// All routes are protected
router.use(protect);

// Stats and special routes must come before :id route
router.get('/stats', getAccountStats);
router.get('/export', exportAccounts);
router.post('/import', upload.single('file'), importAccounts);

// CRUD routes
router.route('/')
  .get(getAccounts)
  .post(createAccount);

router.route('/:id')
  .get(getAccount)
  .put(updateAccount)
  .delete(deleteAccount);

module.exports = router;

// Made with Bob
