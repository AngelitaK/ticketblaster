require('dotenv').config();

const express = require('express');
const app = express();
const port = 5050;
const cors = require('cors');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const paymentRoutes = require('./routes/payment.routes');

const secretKey = process.env.STRIPE_SECRET_KEY;
console.log("secret " + secretKey);

// Use cors middleware
// const corsOptions = {
//   origin: 'http://localhost',
//   methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
//   credentials: true,
// };

// Create MySQL connection
const connection = mysql.createConnection({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE
});
console.log(process.env.MYSQL_PASSWORD);
console.log(connection);


//test db connection
connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL database: ' + err.stack);
    return;
  }
  console.log('Connected to MySQL database as id ' + connection.threadId);
});

app.use(bodyParser.json());
app.use(cors);

// Routes
app.use('/routes', paymentRoutes);

app.listen(port, () => {
  console.log(`Payment microservice listening at http://localhost:${port}`);
});

module.exports = connection;