import 'dotenv/config';
import express from 'express';
import analyzeRoute from './routes/analyze.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/analyzePalm', analyzeRoute);

app.listen(PORT, () => {
  console.log(`AstralPalm backend running on port ${PORT}`);
});
