import express from 'express';
import { json } from 'body-parser';
import helloRouter from './api/hello';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(json());
app.use('/api/hello', helloRouter);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

// Created by Gaurav