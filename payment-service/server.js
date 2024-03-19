require('dotenv').config();

const express = require('express');
const stripe = require('stripe')(secretKey);
const cors = require('cors');
const bodyParser = require('body-parser');
const paymentRoutes = require('./routes/payment.routes');

const app = express();
const port = 5050;

const pubKey = process.env.STRIPE_PUBKEY;
const secretKey = process.env.STRIPE_SECRET_KEY;
console.log("secret " + secretKey);

// Use cors middleware
const corsOptions = {
  origin: 'http://localhost',
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true,
};

app.use(cors(corsOptions));

app.use(bodyParser.json());

// Access MySQL information from env
const username = process.env.MYSQL_USER;
const password = process.env.MYSQL_PASS;
const server = process.env.MYSQL_SERVER;
const db = process.env.MYSQL_DB;

//test output
console.log(`Username: ${username}`);
console.log(`Password: ${password}`);
console.log(`Server: ${server}`);
console.log(`Database: ${db}`);

const mysqlConfig = {
  user: username,
  password: password,
  host: server,
  database: db,
};

// MySQL connection
const connection = mysql.createConnection(mysqlConfig);
connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL');
});

// Routes
app.use('/routes', paymentRoutes);

app.listen(port, () => {
  console.log(`Payment microservice listening at http://localhost:${port}`);
});
