const { Activity, Contact, Account } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

// Get all activities
exports.getActivities = async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;
    
    const where = {};
    
    if (type) {
      where.type = type;
    }
    
    if (startDate && endDate) {
      where.activity_date = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }

    const activities = await Activity.findAll({
      where,
      include: [
        {
          model: Contact,
          attributes: ['id', 'first_name', 'last_name', 'email'],
        },
        {
          model: Account,
          attributes: ['id', 'name'],
        },
      ],
      order: [['activity_date', 'DESC']],
    });

    res.json({
      success: true,
      data: activities,
    });
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activities',
      error: error.message,
    });
  }
};

// Get single activity
exports.getActivity = async (req, res) => {
  try {
    const activity = await Activity.findByPk(req.params.id, {
      include: [
        {
          model: Contact,
          attributes: ['id', 'first_name', 'last_name', 'email'],
        },
        {
          model: Account,
          attributes: ['id', 'name'],
        },
      ],
    });

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found',
      });
    }

    res.json({
      success: true,
      data: activity,
    });
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activity',
      error: error.message,
    });
  }
};

// Create activity
exports.createActivity = async (req, res) => {
  try {
    const activity = await Activity.create(req.body);

    const activityWithRelations = await Activity.findByPk(activity.id, {
      include: [
        {
          model: Contact,
          attributes: ['id', 'first_name', 'last_name', 'email'],
        },
        {
          model: Account,
          attributes: ['id', 'name'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: activityWithRelations,
    });
  } catch (error) {
    console.error('Error creating activity:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create activity',
      error: error.message,
    });
  }
};

// Update activity
exports.updateActivity = async (req, res) => {
  try {
    const activity = await Activity.findByPk(req.params.id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found',
      });
    }

    await activity.update(req.body);

    const updatedActivity = await Activity.findByPk(activity.id, {
      include: [
        {
          model: Contact,
          attributes: ['id', 'first_name', 'last_name', 'email'],
        },
        {
          model: Account,
          attributes: ['id', 'name'],
        },
      ],
    });

    res.json({
      success: true,
      data: updatedActivity,
    });
  } catch (error) {
    console.error('Error updating activity:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update activity',
      error: error.message,
    });
  }
};

// Delete activity
exports.deleteActivity = async (req, res) => {
  try {
    const activity = await Activity.findByPk(req.params.id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found',
      });
    }

    await activity.destroy();

    res.json({
      success: true,
      message: 'Activity deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting activity:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete activity',
      error: error.message,
    });
  }
};

// Get activity statistics
exports.getStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const dateFilter = startDate && endDate ? {
      activity_date: {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      },
    } : {};

    // Total activities
    const total = await Activity.count({ where: dateFilter });

    // Activities by type
    const byType = await Activity.findAll({
      where: dateFilter,
      attributes: [
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['type'],
      raw: true,
    });

    const typeStats = {
      call: 0,
      email: 0,
      linkedin: 0,
      meeting: 0,
      other: 0,
    };

    byType.forEach((item) => {
      typeStats[item.type] = parseInt(item.count);
    });

    // Activities by outcome
    const byOutcome = await Activity.findAll({
      where: dateFilter,
      attributes: [
        'outcome',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['outcome'],
      raw: true,
    });

    const outcomeStats = {
      successful: 0,
      unsuccessful: 0,
      pending: 0,
    };

    byOutcome.forEach((item) => {
      outcomeStats[item.outcome] = parseInt(item.count);
    });

    // Activities over time (last 7 days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const count = await Activity.count({
        where: {
          activity_date: {
            [Op.gte]: date,
            [Op.lt]: nextDate,
          },
        },
      });

      last7Days.push({
        date: date.toISOString().split('T')[0],
        count,
      });
    }

    // This week vs last week
    const thisWeekStart = new Date();
    thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
    thisWeekStart.setHours(0, 0, 0, 0);

    const lastWeekStart = new Date(thisWeekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);

    const thisWeek = await Activity.count({
      where: {
        activity_date: {
          [Op.gte]: thisWeekStart,
        },
      },
    });

    const lastWeek = await Activity.count({
      where: {
        activity_date: {
          [Op.gte]: lastWeekStart,
          [Op.lt]: thisWeekStart,
        },
      },
    });

    res.json({
      success: true,
      data: {
        total,
        byType: typeStats,
        byOutcome: outcomeStats,
        last7Days,
        thisWeek,
        lastWeek,
        weekOverWeekChange: lastWeek > 0 ? ((thisWeek - lastWeek) / lastWeek * 100).toFixed(1) : 0,
      },
    });
  } catch (error) {
    console.error('Error fetching activity stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activity statistics',
      error: error.message,
    });
  }
};

// Get activity chart data
exports.getChartData = async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const days = parseInt(period);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    // Activities by type over time
    const activitiesByType = await Activity.findAll({
      where: {
        activity_date: {
          [Op.gte]: startDate,
        },
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('activity_date')), 'date'],
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: [sequelize.fn('DATE', sequelize.col('activity_date')), 'type'],
      order: [[sequelize.fn('DATE', sequelize.col('activity_date')), 'ASC']],
      raw: true,
    });

    // Format data for charts
    const chartData = {};
    activitiesByType.forEach((item) => {
      if (!chartData[item.date]) {
        chartData[item.date] = {
          date: item.date,
          call: 0,
          email: 0,
          linkedin: 0,
          meeting: 0,
          other: 0,
        };
      }
      chartData[item.date][item.type] = parseInt(item.count);
    });

    const formattedData = Object.values(chartData);

    res.json({
      success: true,
      data: formattedData,
    });
  } catch (error) {
    console.error('Error fetching chart data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chart data',
      error: error.message,
    });
  }
};

// Made with Bob
