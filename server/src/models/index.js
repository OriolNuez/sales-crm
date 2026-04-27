const { sequelize } = require('../config/database');
const User = require('./User');
const Account = require('./Account');
const Contact = require('./Contact');
const Opportunity = require('./Opportunity');
const Activity = require('./Activity');
const Cadence = require('./Cadence');
const Campaign = require('./Campaign');
const Objective = require('./Objective');
const Todo = require('./Todo');

// Define relationships

// User relationships
User.hasMany(Account, { foreignKey: 'owner_id', as: 'accounts' });
User.hasMany(Opportunity, { foreignKey: 'owner_id', as: 'opportunities' });
User.hasMany(Activity, { foreignKey: 'owner_id', as: 'activities' });
User.hasMany(Cadence, { foreignKey: 'owner_id', as: 'cadences' });
User.hasMany(Campaign, { foreignKey: 'owner_id', as: 'campaigns' });
User.hasMany(Objective, { foreignKey: 'owner_id', as: 'objectives' });
User.hasMany(Todo, { foreignKey: 'owner_id', as: 'todos' });

// Account relationships
Account.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });
Account.hasMany(Contact, { foreignKey: 'account_id', as: 'contacts' });
Account.hasMany(Opportunity, { foreignKey: 'account_id', as: 'opportunities' });
Account.hasMany(Todo, { foreignKey: 'account_id', as: 'todos' });

// Contact relationships
Contact.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Contact.hasMany(Activity, { foreignKey: 'contact_id', as: 'activities' });

// Opportunity relationships
Opportunity.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Opportunity.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });
Opportunity.hasMany(Activity, { foreignKey: 'opportunity_id', as: 'activities' });

// Activity relationships
Activity.belongsTo(Contact, { foreignKey: 'contact_id', as: 'contact' });
Activity.belongsTo(Opportunity, { foreignKey: 'opportunity_id', as: 'opportunity' });
Activity.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Cadence relationships
Cadence.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Campaign relationships
Campaign.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Objective relationships
Objective.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Todo relationships
Todo.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });
Todo.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });

// Sync database (creates tables if they don't exist)
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force, alter: !force });
    console.log('✅ Database synchronized successfully');
  } catch (error) {
    console.error('❌ Error synchronizing database:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  User,
  Account,
  Contact,
  Opportunity,
  Activity,
  Cadence,
  Campaign,
  Objective,
  Todo,
  syncDatabase
};

// Made with Bob
