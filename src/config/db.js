import mysql from 'mysql2/promise';
import { config } from './env.js';

export const db = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.name,
  connectionLimit: 10,

  decimalNumbers: true,

  timezone: 'Z',
});

db.pool.on('connection', (connection) => {
  connection.query("SET time_zone = '+00:00'");
});
