const { Account, Contact, Opportunity } = require('../models');
const { Op } = require('sequelize');
const XLSX = require('xlsx');

// @desc    Get all accounts for current user
// @route   GET /api/accounts
// @access  Private
const getAccounts = async (req, res, next) => {
  try {
    const { status, industry, search } = req.query;
    
    // Build filter
    const where = { owner_id: req.user.id };
    
    if (status) {
      where.status = status;
    }
    
    if (industry) {
      where.industry = industry;
    }
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { website: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    const accounts = await Account.findAll({
      where,
      include: [
        {
          model: Contact,
          as: 'contacts',
          attributes: ['id', 'first_name', 'last_name', 'email']
        },
        {
          model: Opportunity,
          as: 'opportunities',
          attributes: ['id', 'name', 'value', 'stage']
        }
      ],
      order: [['created_at', 'DESC']]
    });
    
    res.json({
      success: true,
      count: accounts.length,
      data: accounts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single account
// @route   GET /api/accounts/:id
// @access  Private
const getAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      },
      include: [
        {
          model: Contact,
          as: 'contacts'
        },
        {
          model: Opportunity,
          as: 'opportunities'
        }
      ]
    });
    
    if (!account) {
      return res.status(404).json({
        success: false,
        error: { message: 'Account not found' }
      });
    }
    
    res.json({
      success: true,
      data: account
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new account
// @route   POST /api/accounts
// @access  Private
const createAccount = async (req, res, next) => {
  try {
    const { name, industry, website, phone, address, status } = req.body;
    
    const account = await Account.create({
      name,
      industry,
      website,
      phone,
      address,
      status,
      owner_id: req.user.id
    });
    
    res.status(201).json({
      success: true,
      data: account
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update account
// @route   PUT /api/accounts/:id
// @access  Private
const updateAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      }
    });
    
    if (!account) {
      return res.status(404).json({
        success: false,
        error: { message: 'Account not found' }
      });
    }
    
    const { name, industry, website, phone, address, status } = req.body;
    
    await account.update({
      name: name || account.name,
      industry: industry !== undefined ? industry : account.industry,
      website: website !== undefined ? website : account.website,
      phone: phone !== undefined ? phone : account.phone,
      address: address !== undefined ? address : account.address,
      status: status || account.status
    });
    
    res.json({
      success: true,
      data: account
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete account
// @route   DELETE /api/accounts/:id
// @access  Private
const deleteAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      }
    });
    
    if (!account) {
      return res.status(404).json({
        success: false,
        error: { message: 'Account not found' }
      });
    }
    
    await account.destroy();
    
    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Import accounts from Excel/CSV
// @route   POST /api/accounts/import
// @access  Private
const importAccounts = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please upload a file' }
      });
    }
    
    // Read the uploaded file
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);
    
    if (data.length === 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'File is empty or invalid format' }
      });
    }
    
    // Validate and prepare accounts data
    const accountsToCreate = [];
    const errors = [];
    
    data.forEach((row, index) => {
      // Required field: name
      if (!row.name && !row.Name) {
        errors.push({
          row: index + 2, // +2 because Excel rows start at 1 and we have header
          error: 'Name is required'
        });
        return;
      }
      
      accountsToCreate.push({
        name: row.name || row.Name,
        industry: row.industry || row.Industry || null,
        website: row.website || row.Website || null,
        phone: row.phone || row.Phone || null,
        address: row.address || row.Address || null,
        status: row.status || row.Status || 'active',
        owner_id: req.user.id
      });
    });
    
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation errors in file',
          details: errors
        }
      });
    }
    
    // Bulk create accounts
    const createdAccounts = await Account.bulkCreate(accountsToCreate, {
      validate: true
    });
    
    res.status(201).json({
      success: true,
      message: `Successfully imported ${createdAccounts.length} accounts`,
      data: {
        imported: createdAccounts.length,
        accounts: createdAccounts
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export accounts to Excel
// @route   GET /api/accounts/export
// @access  Private
const exportAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.findAll({
      where: { owner_id: req.user.id },
      attributes: ['name', 'industry', 'website', 'phone', 'address', 'status', 'created_at'],
      raw: true
    });
    
    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(accounts);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Accounts');
    
    // Generate buffer
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    // Set headers for file download
    res.setHeader('Content-Disposition', 'attachment; filename=accounts.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    
    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

// @desc    Get account statistics
// @route   GET /api/accounts/stats
// @access  Private
const getAccountStats = async (req, res, next) => {
  try {
    const [total, active, inactive, prospect, customer] = await Promise.all([
      Account.count({ where: { owner_id: req.user.id } }),
      Account.count({ where: { owner_id: req.user.id, status: 'active' } }),
      Account.count({ where: { owner_id: req.user.id, status: 'inactive' } }),
      Account.count({ where: { owner_id: req.user.id, status: 'prospect' } }),
      Account.count({ where: { owner_id: req.user.id, status: 'customer' } })
    ]);
    
    res.json({
      success: true,
      data: {
        total,
        active,
        inactive,
        prospect,
        customer
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAccounts,
  getAccount,
  createAccount,
  updateAccount,
  deleteAccount,
  importAccounts,
  exportAccounts,
  getAccountStats
};

// Made with Bob
