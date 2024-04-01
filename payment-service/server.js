require('dotenv').config();

const express = require('express');
const cors = require('cors');
const app = express();
const port = 5050;
app.use(express.json());
app.use(cors()); 

console.log('Environment variables: ', process.env);
console.log('MYSQL_HOST:', process.env.MYSQL_HOST);
console.log('MYSQL_USER:', process.env.MYSQL_USER);
console.log('MYSQL_PASSWORD:', process.env.MYSQL_PASSWORD);
console.log('MYSQL_DATABASE:', process.env.MYSQL_DATABASE);

app.listen(port, () => {
  console.log(`Payment microservice listening at http://localhost:${port}`);
});

// Routes
app.use('/api', require('./routes/payment.routes'));