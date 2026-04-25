const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../database.sqlite'),
  logging: false,
});

const connectSQLite = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('✅ SQLite connected & synced');
  } catch (error) {
    console.error('❌ SQLite error:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectSQLite };
