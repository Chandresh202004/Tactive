const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbPath = path.resolve(__dirname, '../../', process.env.DATABASE_PATH || 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to the database:', err.message);
  } else {
    console.log('Connected to the SQLite database at:', dbPath);
  }
});

// Helper functions to use async/await with sqlite3
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

// Initialize database schema
const initializeDb = async () => {
  try {
    // Create Users table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS Users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('employee', 'manager')),
        leaveBalance REAL DEFAULT 15.0
      )
    `);

    // Create LeaveRequests table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS LeaveRequests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        leaveType TEXT NOT NULL CHECK(leaveType IN ('Annual', 'Sick', 'Maternity', 'Paternity', 'Unpaid')),
        startDate TEXT NOT NULL,
        endDate TEXT NOT NULL,
        totalDays REAL NOT NULL,
        reason TEXT NOT NULL,
        status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'Approved', 'Rejected')),
        dayType TEXT DEFAULT 'Full' CHECK(dayType IN ('Full', 'Half')),
        managerResponse TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(userId) REFERENCES Users(id)
      )
    `);

    console.log('Database schema verified.');

    // Seed default users if Users table is empty
    const usersCount = await dbGet('SELECT COUNT(*) as count FROM Users');
    if (usersCount.count === 0) {
      console.log('Seeding default users...');
      const hashedPassword = bcrypt.hashSync('Password123', 10);

      // Insert Employee
      await dbRun(
        'INSERT INTO Users (name, email, password, role, leaveBalance) VALUES (?, ?, ?, ?, ?)',
        ['John Employee', 'employee@example.com', hashedPassword, 'employee', 15.0]
      );

      // Insert Manager
      await dbRun(
        'INSERT INTO Users (name, email, password, role, leaveBalance) VALUES (?, ?, ?, ?, ?)',
        ['Sarah Manager', 'manager@example.com', hashedPassword, 'manager', 0]
      );

      console.log('Default users seeded successfully.');
    }
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

module.exports = {
  db,
  dbRun,
  dbGet,
  dbAll,
  initializeDb
};
