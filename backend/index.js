require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const settingsRoutes = require('./routes/settings');
const queueRoutes = require('./routes/queue');
const trackingRoutes = require('./routes/tracking');
const analyticsRoutes = require('./routes/analytics');

require('./worker'); // Start BullMQ worker

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/settings', settingsRoutes);
app.use('/api/v1', queueRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/t', trackingRoutes);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(process.env.PORT, () => {
      console.log(`Backend API listening on port ${process.env.PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB', err);
  });
