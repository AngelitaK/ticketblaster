require('dotenv').config();

const express = require('express');
const app = express();
const port = 5050;
const mysql = require('mysql2');

app.use(express.json())

const secretKey = process.env.STRIPE_SECRET_KEY;
// console.log("secret " + secretKey);
console.log('Environment variables: ', process.env);

// Create MySQL connection
// const connection = mysql.createConnection({
//   host: process.env.MYSQL_HOST,
//   user: process.env.MYSQL_USER,
//   password: process.env.MYSQL_PASSWORD || "",
//   database: process.env.MYSQL_DATABASE
// });
// console.log('MYSQL_HOST:', process.env.MYSQL_HOST);
// console.log('MYSQL_USER:', process.env.MYSQL_USER);
// console.log('MYSQL_PASSWORD:', process.env.MYSQL_PASSWORD);
// console.log('MYSQL_DATABASE:', process.env.MYSQL_DATABASE);
// console.log(connection);

//test db connection
const connectionString = `mysql://${process.env.MYSQL_USER}:${process.env.MYSQL_PASSWORD}@${process.env.MYSQL_HOST}:3306/${process.env.MYSQL_DATABASE}`;
const connection = mysql.createConnection(connectionString);
console.log(connectionString);

connection.connect((error) => {
  if (error) {
    console.error('Error connecting to MySQL database: ', error.stack);
  } else {
    console.log('Connected to MySQL database as ' + connection.threadId);
  }
});

app.listen(port, () => {
  console.log(`Payment microservice listening at http://localhost:${port}`);
});

// Routes
app.use('/api', require('./routes/payment.routes'));

module.exports = connection;