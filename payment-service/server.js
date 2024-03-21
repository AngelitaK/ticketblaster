require('dotenv').config();

const express = require('express');
const app = express();
const port = 5050;
// const cors = require('cors');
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

app.use(bodyParser.json());
// app.use(cors(corsOptions));

// Routes
app.use('/routes', paymentRoutes);

app.listen(port, () => {
  console.log(`Payment microservice listening at http://localhost:${port}`);
});
