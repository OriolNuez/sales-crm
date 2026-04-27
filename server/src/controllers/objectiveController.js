const { Objective } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

// Get all objectives
exports.getObjectives = async (req, res) => {
  try {
    const { weekStart, weekEnd } = req.query;
    
    const where = {};
    
    if (weekStart && weekEnd) {
      where.week_start = {
        [Op.gte]: new Date(weekStart),
      };
      where.week_end = {
        [Op.lte]: new Date(weekEnd),
      };
    }

    const objectives = await Objective.findAll({
      where,
      order: [['week_start', 'DESC']],
    });

    res.json({
      success: true,
      data: objectives,
    });
  } catch (error) {
    console.error('Error fetching objectives:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch objectives',
      error: error.message,
    });
  }
};

// Get single objective
exports.getObjective = async (req, res) => {
  try {
    const objective = await Objective.findByPk(req.params.id);

    if (!objective) {
      return res.status(404).json({
        success: false,
        message: 'Objective not found',
      });
    }

    res.json({
      success: true,
      data: objective,
    });
  } catch (error) {
    console.error('Error fetching objective:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch objective',
      error: error.message,
    });
  }
};

// Create objective
exports.createObjective = async (req, res) => {
  try {
    const objective = await Objective.create(req.body);

    res.status(201).json({
      success: true,
      data: objective,
    });
  } catch (error) {
    console.error('Error creating objective:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create objective',
      error: error.message,
    });
  }
};

// Update objective
exports.updateObjective = async (req, res) => {
  try {
    const objective = await Objective.findByPk(req.params.id);

    if (!objective) {
      return res.status(404).json({
        success: false,
        message: 'Objective not found',
      });
    }

    await objective.update(req.body);

    res.json({
      success: true,
      data: objective,
    });
  } catch (error) {
    console.error('Error updating objective:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update objective',
      error: error.message,
    });
  }
};

// Delete objective
exports.deleteObjective = async (req, res) => {
  try {
    const objective = await Objective.findByPk(req.params.id);

    if (!objective) {
      return res.status(404).json({
        success: false,
        message: 'Objective not found',
      });
    }

    await objective.destroy();

    res.json({
      success: true,
      message: 'Objective deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting objective:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete objective',
      error: error.message,
    });
  }
};

// Get current week objectives
exports.getCurrentWeek = async (req, res) => {
  try {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust for Monday start
    
    const weekStart = new Date(today.setDate(diff));
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const objectives = await Objective.findAll({
      where: {
        week_start: {
          [Op.lte]: weekEnd,
        },
        week_end: {
          [Op.gte]: weekStart,
        },
      },
      order: [['name', 'ASC']],
    });

    // Calculate completion percentages
    const objectivesWithProgress = objectives.map((obj) => {
      const progress = obj.target_value > 0 
        ? Math.min(100, (obj.current_value / obj.target_value) * 100)
        : 0;
      
      return {
        ...obj.toJSON(),
        progress: Math.round(progress * 10) / 10, // Round to 1 decimal
      };
    });

    res.json({
      success: true,
      data: {
        weekStart: weekStart.toISOString().split('T')[0],
        weekEnd: weekEnd.toISOString().split('T')[0],
        objectives: objectivesWithProgress,
      },
    });
  } catch (error) {
    console.error('Error fetching current week objectives:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch current week objectives',
      error: error.message,
    });
  }
};

// Get objective statistics
exports.getStats = async (req, res) => {
  try {
    const total = await Objective.count();
    
    // Get current week objectives
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    
    const weekStart = new Date(today.setDate(diff));
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const thisWeek = await Objective.count({
      where: {
        week_start: {
          [Op.lte]: weekEnd,
        },
        week_end: {
          [Op.gte]: weekStart,
        },
      },
    });

    // Calculate average completion rate
    const objectives = await Objective.findAll({
      where: {
        week_start: {
          [Op.lte]: weekEnd,
        },
        week_end: {
          [Op.gte]: weekStart,
        },
      },
    });

    let totalProgress = 0;
    let completedCount = 0;

    objectives.forEach((obj) => {
      const progress = obj.target_value > 0 
        ? Math.min(100, (obj.current_value / obj.target_value) * 100)
        : 0;
      totalProgress += progress;
      if (progress >= 100) completedCount++;
    });

    const averageCompletion = objectives.length > 0 
      ? Math.round((totalProgress / objectives.length) * 10) / 10
      : 0;

    res.json({
      success: true,
      data: {
        total,
        thisWeek,
        completed: completedCount,
        averageCompletion,
      },
    });
  } catch (error) {
    console.error('Error fetching objective stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch objective statistics',
      error: error.message,
    });
  }
};

// Get performance data for polygon chart
exports.getPerformanceData = async (req, res) => {
  try {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    
    const weekStart = new Date(today.setDate(diff));
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const objectives = await Objective.findAll({
      where: {
        week_start: {
          [Op.lte]: weekEnd,
        },
        week_end: {
          [Op.gte]: weekStart,
        },
      },
      order: [['name', 'ASC']],
    });

    // Format data for polygon/radar chart
    const performanceData = objectives.map((obj) => {
      const progress = obj.target_value > 0 
        ? Math.min(100, (obj.current_value / obj.target_value) * 100)
        : 0;
      
      return {
        metric: obj.name,
        value: Math.round(progress),
        target: 100,
        current: parseFloat(obj.current_value),
        targetValue: parseFloat(obj.target_value),
      };
    });

    res.json({
      success: true,
      data: performanceData,
    });
  } catch (error) {
    console.error('Error fetching performance data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch performance data',
      error: error.message,
    });
  }
};

// Made with Bob
