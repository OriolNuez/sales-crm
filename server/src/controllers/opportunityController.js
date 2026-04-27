const { Opportunity, Account, Activity, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all opportunities for current user
// @route   GET /api/opportunities
// @access  Private
const getOpportunities = async (req, res, next) => {
  try {
    const { stage, account_id, search, min_value, max_value } = req.query;
    
    // Build filter
    const where = { owner_id: req.user.id };
    
    if (stage) {
      where.stage = stage;
    }
    
    if (account_id) {
      where.account_id = account_id;
    }
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    if (min_value) {
      where.value = { ...where.value, [Op.gte]: min_value };
    }
    
    if (max_value) {
      where.value = { ...where.value, [Op.lte]: max_value };
    }
    
    const opportunities = await Opportunity.findAll({
      where,
      include: [
        {
          model: Account,
          as: 'account',
          attributes: ['id', 'name', 'industry']
        },
        {
          model: Activity,
          as: 'activities',
          limit: 5,
          order: [['date', 'DESC']]
        }
      ],
      order: [['close_date', 'ASC NULLS LAST'], ['created_at', 'DESC']]
    });
    
    res.json({
      success: true,
      count: opportunities.length,
      data: opportunities
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get opportunities grouped by stage (for pipeline view)
// @route   GET /api/opportunities/pipeline
// @access  Private
const getPipeline = async (req, res, next) => {
  try {
    const stages = ['Engage', 'Qualify', 'Design', 'Propose', 'Negotiate', 'Closing', 'Won', 'Lost'];
    
    const pipeline = await Promise.all(
      stages.map(async (stage) => {
        const opportunities = await Opportunity.findAll({
          where: {
            owner_id: req.user.id,
            stage
          },
          include: [
            {
              model: Account,
              as: 'account',
              attributes: ['id', 'name']
            }
          ],
          order: [['value', 'DESC']]
        });
        
        const totalValue = opportunities.reduce((sum, opp) => {
          return sum + (parseFloat(opp.value) || 0);
        }, 0);
        
        return {
          stage,
          count: opportunities.length,
          totalValue,
          opportunities
        };
      })
    );
    
    res.json({
      success: true,
      data: pipeline
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single opportunity
// @route   GET /api/opportunities/:id
// @access  Private
const getOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      },
      include: [
        {
          model: Account,
          as: 'account'
        },
        {
          model: Activity,
          as: 'activities',
          order: [['date', 'DESC']]
        },
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'first_name', 'last_name', 'email']
        }
      ]
    });
    
    if (!opportunity) {
      return res.status(404).json({
        success: false,
        error: { message: 'Opportunity not found' }
      });
    }
    
    res.json({
      success: true,
      data: opportunity
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new opportunity
// @route   POST /api/opportunities
// @access  Private
const createOpportunity = async (req, res, next) => {
  try {
    const { account_id, name, value, stage, probability, close_date, salesforce_link } = req.body;
    
    // Verify account belongs to user
    const account = await Account.findOne({
      where: {
        id: account_id,
        owner_id: req.user.id
      }
    });
    
    if (!account) {
      return res.status(404).json({
        success: false,
        error: { message: 'Account not found' }
      });
    }
    
    const opportunity = await Opportunity.create({
      account_id,
      name,
      value,
      stage: stage || 'Engage',
      probability: probability || 0,
      close_date,
      salesforce_link,
      owner_id: req.user.id
    });
    
    // Fetch with relations
    const fullOpportunity = await Opportunity.findByPk(opportunity.id, {
      include: [
        {
          model: Account,
          as: 'account'
        }
      ]
    });
    
    res.status(201).json({
      success: true,
      data: fullOpportunity
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update opportunity
// @route   PUT /api/opportunities/:id
// @access  Private
const updateOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      }
    });
    
    if (!opportunity) {
      return res.status(404).json({
        success: false,
        error: { message: 'Opportunity not found' }
      });
    }
    
    const { name, value, stage, probability, close_date, salesforce_link } = req.body;
    
    await opportunity.update({
      name: name || opportunity.name,
      value: value !== undefined ? value : opportunity.value,
      stage: stage || opportunity.stage,
      probability: probability !== undefined ? probability : opportunity.probability,
      close_date: close_date !== undefined ? close_date : opportunity.close_date,
      salesforce_link: salesforce_link !== undefined ? salesforce_link : opportunity.salesforce_link
    });
    
    // Fetch with relations
    const fullOpportunity = await Opportunity.findByPk(opportunity.id, {
      include: [
        {
          model: Account,
          as: 'account'
        }
      ]
    });
    
    res.json({
      success: true,
      data: fullOpportunity
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update opportunity stage
// @route   PATCH /api/opportunities/:id/stage
// @access  Private
const updateStage = async (req, res, next) => {
  try {
    const { stage } = req.body;
    
    if (!stage) {
      return res.status(400).json({
        success: false,
        error: { message: 'Stage is required' }
      });
    }
    
    const opportunity = await Opportunity.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      }
    });
    
    if (!opportunity) {
      return res.status(404).json({
        success: false,
        error: { message: 'Opportunity not found' }
      });
    }
    
    await opportunity.update({ stage });
    
    res.json({
      success: true,
      data: opportunity
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete opportunity
// @route   DELETE /api/opportunities/:id
// @access  Private
const deleteOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      }
    });
    
    if (!opportunity) {
      return res.status(404).json({
        success: false,
        error: { message: 'Opportunity not found' }
      });
    }
    
    await opportunity.destroy();
    
    res.json({
      success: true,
      message: 'Opportunity deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get opportunity statistics
// @route   GET /api/opportunities/stats
// @access  Private
const getOpportunityStats = async (req, res, next) => {
  try {
    const [
      total,
      totalValue,
      wonCount,
      wonValue,
      lostCount,
      avgDealSize
    ] = await Promise.all([
      Opportunity.count({ 
        where: { 
          owner_id: req.user.id,
          stage: { [Op.notIn]: ['Won', 'Lost'] }
        } 
      }),
      Opportunity.sum('value', { 
        where: { 
          owner_id: req.user.id,
          stage: { [Op.notIn]: ['Won', 'Lost'] }
        } 
      }),
      Opportunity.count({ 
        where: { 
          owner_id: req.user.id,
          stage: 'Won'
        } 
      }),
      Opportunity.sum('value', { 
        where: { 
          owner_id: req.user.id,
          stage: 'Won'
        } 
      }),
      Opportunity.count({ 
        where: { 
          owner_id: req.user.id,
          stage: 'Lost'
        } 
      }),
      Opportunity.findAll({
        where: { 
          owner_id: req.user.id,
          stage: 'Won'
        },
        attributes: ['value'],
        raw: true
      })
    ]);
    
    const avgValue = avgDealSize.length > 0
      ? avgDealSize.reduce((sum, opp) => sum + parseFloat(opp.value || 0), 0) / avgDealSize.length
      : 0;
    
    const winRate = (wonCount + lostCount) > 0
      ? (wonCount / (wonCount + lostCount)) * 100
      : 0;
    
    res.json({
      success: true,
      data: {
        activePipeline: {
          count: total,
          value: totalValue || 0
        },
        won: {
          count: wonCount,
          value: wonValue || 0
        },
        lost: {
          count: lostCount
        },
        avgDealSize: avgValue,
        winRate: winRate.toFixed(2)
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOpportunities,
  getPipeline,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
  updateStage,
  deleteOpportunity,
  getOpportunityStats
};

// Made with Bob
