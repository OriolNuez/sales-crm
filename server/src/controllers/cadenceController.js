const { Cadence } = require('../models');
const { Op } = require('sequelize');

// Get all cadences
exports.getCadences = async (req, res) => {
  try {
    const cadences = await Cadence.findAll({
      order: [['created_at', 'DESC']],
    });

    res.json({
      success: true,
      data: cadences,
    });
  } catch (error) {
    console.error('Error fetching cadences:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cadences',
      error: error.message,
    });
  }
};

// Get single cadence
exports.getCadence = async (req, res) => {
  try {
    const cadence = await Cadence.findByPk(req.params.id);

    if (!cadence) {
      return res.status(404).json({
        success: false,
        message: 'Cadence not found',
      });
    }

    res.json({
      success: true,
      data: cadence,
    });
  } catch (error) {
    console.error('Error fetching cadence:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cadence',
      error: error.message,
    });
  }
};

// Create cadence
exports.createCadence = async (req, res) => {
  try {
    const cadence = await Cadence.create(req.body);

    res.status(201).json({
      success: true,
      data: cadence,
    });
  } catch (error) {
    console.error('Error creating cadence:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create cadence',
      error: error.message,
    });
  }
};

// Update cadence
exports.updateCadence = async (req, res) => {
  try {
    const cadence = await Cadence.findByPk(req.params.id);

    if (!cadence) {
      return res.status(404).json({
        success: false,
        message: 'Cadence not found',
      });
    }

    await cadence.update(req.body);

    res.json({
      success: true,
      data: cadence,
    });
  } catch (error) {
    console.error('Error updating cadence:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update cadence',
      error: error.message,
    });
  }
};

// Delete cadence
exports.deleteCadence = async (req, res) => {
  try {
    const cadence = await Cadence.findByPk(req.params.id);

    if (!cadence) {
      return res.status(404).json({
        success: false,
        message: 'Cadence not found',
      });
    }

    await cadence.destroy();

    res.json({
      success: true,
      message: 'Cadence deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting cadence:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete cadence',
      error: error.message,
    });
  }
};

// Get cadence statistics
exports.getStats = async (req, res) => {
  try {
    const total = await Cadence.count();
    
    const active = await Cadence.count({
      where: { active: true },
    });

    const inactive = await Cadence.count({
      where: { active: false },
    });

    const thisMonth = await Cadence.count({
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
        active,
        inactive,
        thisMonth,
      },
    });
  } catch (error) {
    console.error('Error fetching cadence stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cadence statistics',
      error: error.message,
    });
  }
};

// Duplicate cadence
exports.duplicateCadence = async (req, res) => {
  try {
    const originalCadence = await Cadence.findByPk(req.params.id);

    if (!originalCadence) {
      return res.status(404).json({
        success: false,
        message: 'Cadence not found',
      });
    }

    const duplicatedCadence = await Cadence.create({
      name: `${originalCadence.name} (Copy)`,
      description: originalCadence.description,
      steps: originalCadence.steps,
      active: false,
      owner_id: originalCadence.owner_id,
    });

    res.status(201).json({
      success: true,
      data: duplicatedCadence,
    });
  } catch (error) {
    console.error('Error duplicating cadence:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to duplicate cadence',
      error: error.message,
    });
  }
};

// Made with Bob
