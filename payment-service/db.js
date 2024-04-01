const mysql = require("mysql2");

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const getConnection = () => {
  return pool.promise();
};

pool.getConnection((err, connection) => {
  if (err) {
    return console.error("Error connecting to MySQL database:", err);
  }
  console.log('Connected to MySQL database as ' + connection.threadId);
});

module.exports = {
  getConnection,
};
