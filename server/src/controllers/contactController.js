const { Contact, Account } = require('../models');
const { Op } = require('sequelize');
const XLSX = require('xlsx');

// Get all contacts
exports.getContacts = async (req, res) => {
  try {
    const contacts = await Contact.findAll({
      include: [
        {
          model: Account,
          attributes: ['id', 'name'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({
      success: true,
      data: contacts,
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contacts',
      error: error.message,
    });
  }
};

// Get single contact
exports.getContact = async (req, res) => {
  try {
    const contact = await Contact.findByPk(req.params.id, {
      include: [
        {
          model: Account,
          attributes: ['id', 'name'],
        },
      ],
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    res.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact',
      error: error.message,
    });
  }
};

// Create contact
exports.createContact = async (req, res) => {
  try {
    const contact = await Contact.create(req.body);

    const contactWithAccount = await Contact.findByPk(contact.id, {
      include: [
        {
          model: Account,
          attributes: ['id', 'name'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: contactWithAccount,
    });
  } catch (error) {
    console.error('Error creating contact:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create contact',
      error: error.message,
    });
  }
};

// Update contact
exports.updateContact = async (req, res) => {
  try {
    const contact = await Contact.findByPk(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    await contact.update(req.body);

    const updatedContact = await Contact.findByPk(contact.id, {
      include: [
        {
          model: Account,
          attributes: ['id', 'name'],
        },
      ],
    });

    res.json({
      success: true,
      data: updatedContact,
    });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update contact',
      error: error.message,
    });
  }
};

// Delete contact
exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByPk(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    await contact.destroy();

    res.json({
      success: true,
      message: 'Contact deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete contact',
      error: error.message,
    });
  }
};

// Import contacts from CSV/Excel
exports.importContacts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet);

    const contacts = [];
    const errors = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      try {
        // Map CSV columns to database fields
        const contactData = {
          first_name: row.first_name || row.firstName || row['First Name'] || '',
          last_name: row.last_name || row.lastName || row['Last Name'] || '',
          email: row.email || row.Email || '',
          phone: row.phone || row.Phone || '',
          title: row.title || row.Title || '',
          linkedin_url: row.linkedin_url || row.linkedinUrl || row['LinkedIn URL'] || '',
          account_id: row.account_id || row.accountId || null,
        };

        // Validate required fields
        if (!contactData.first_name || !contactData.last_name) {
          errors.push({
            row: i + 2,
            error: 'First name and last name are required',
          });
          continue;
        }

        const contact = await Contact.create(contactData);
        contacts.push(contact);
      } catch (error) {
        errors.push({
          row: i + 2,
          error: error.message,
        });
      }
    }

    res.json({
      success: true,
      data: {
        imported: contacts.length,
        errors: errors.length,
        errorDetails: errors,
      },
    });
  } catch (error) {
    console.error('Error importing contacts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to import contacts',
      error: error.message,
    });
  }
};

// Export contacts to CSV
exports.exportContacts = async (req, res) => {
  try {
    const contacts = await Contact.findAll({
      include: [
        {
          model: Account,
          attributes: ['name'],
        },
      ],
    });

    const data = contacts.map((contact) => ({
      'First Name': contact.first_name,
      'Last Name': contact.last_name,
      Email: contact.email || '',
      Phone: contact.phone || '',
      Title: contact.title || '',
      'LinkedIn URL': contact.linkedin_url || '',
      Account: contact.Account ? contact.Account.name : '',
      'Created At': contact.created_at,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Contacts');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename=contacts.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (error) {
    console.error('Error exporting contacts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export contacts',
      error: error.message,
    });
  }
};

// Get contact statistics
exports.getStats = async (req, res) => {
  try {
    const total = await Contact.count();
    
    const withEmail = await Contact.count({
      where: {
        email: {
          [Op.ne]: null,
          [Op.ne]: '',
        },
      },
    });

    const withPhone = await Contact.count({
      where: {
        phone: {
          [Op.ne]: null,
          [Op.ne]: '',
        },
      },
    });

    const withLinkedIn = await Contact.count({
      where: {
        linkedin_url: {
          [Op.ne]: null,
          [Op.ne]: '',
        },
      },
    });

    const thisMonth = await Contact.count({
      where: {
        created_at: {
          [Op.gte]: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });

    res.json({
      success: true,
      data: {
        total,
        withEmail,
        withPhone,
        withLinkedIn,
        thisMonth,
      },
    });
  } catch (error) {
    console.error('Error fetching contact stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact statistics',
      error: error.message,
    });
  }
};

// Made with Bob
