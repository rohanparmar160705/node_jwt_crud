// Database configuration and initialization
// Creates a Sequelize instance for MySQL and exposes helpers to authenticate and sync models
// Used by server startup to ensure DB connectivity and schema readiness

const { Sequelize } = require('sequelize');

const DB_NAME = process.env.MYSQL_DB;
const DB_USER = process.env.MYSQL_USER;
const DB_PASS = process.env.MYSQL_PASSWORD;
const DB_HOST = process.env.MYSQL_HOST;
const DB_PORT = process.env.MYSQL_PORT;

const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
    host: DB_HOST,
    port: DB_PORT,
    dialect: 'mysql',
    logging: false // silence SQL logs; set to console.log for debugging
});

async function connectDB() {
    await sequelize.authenticate(); // verifies credentials and connectivity
}

async function syncDB() {
    await sequelize.sync(); // creates/updates tables per models (no migrations here)
}

module.exports = { sequelize, connectDB, syncDB };

// End of db.js
// Adjust env vars MYSQL_* to configure connection; sync() manages tables based on models


