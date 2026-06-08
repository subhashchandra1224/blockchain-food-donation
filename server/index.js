const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
console.log("🚀 ANTI-GRAVITY SERVER V5 ACTIVE...");

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Request Logger
app.use((req, res, next) => {
  console.log(`[DEBUG] ${req.method} ${req.url}`);
  next();
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  directConnection: true, // Forces direct connection to 127.0.0.1
  serverSelectionTimeoutMS: 5000,
})
  .then(() => console.log('✅ Local MongoDB connected successfully'))
  .catch(err => {
    console.error('❌ Local MongoDB connection error:');
    console.error(err);
  });

// Disable buffering so we don't hang for 10 seconds if disconnected
mongoose.set('bufferCommands', false);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/food', require('./routes/food'));
app.use('/api/blockchain', require('./routes/blockchain'));
app.get('/api/notifications/test', (req, res) => res.json({ msg: 'Notification route reached' }));
app.use('/api/notifications', require('./routes/notifications'));

app.get('/', (req, res) => {
  res.send('Food Waste Blockchain API Running');
});

// Import and use routes (to be created)
// app.use('/api/auth', require('./routes/auth'));
// app.use('/api/food', require('./routes/food'));

const cronJobs = require('./utils/cronJobs');
const { startAutoSave } = require('./utils/blockchainState');

// Start automated background tasks
cronJobs.startCronJobs();

// Start blockchain state auto-save (saves to disk on every new block)
startAutoSave();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on('unhandledRejection', (err) => {
  console.error('[FATAL] Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err);
});
