const express = require('express');
const app = express();
const connectDB = require('./config/db');
const userRouter = require('./routes/user');

app.use(express.json());

connectDB();

app.use('/api', userRouter);


app.listen(3000, () => {
    console.log("Server is running on PORT 3000");
})