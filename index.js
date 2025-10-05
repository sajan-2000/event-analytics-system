require('dotenv').config();

const express = require('express');
const { runMigrations, checkDatabaseHealth } = require('./database/migrations.js');
const analyticsRoutes = require('./routes/analytics.routes.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/api', analyticsRoutes);


app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

const startServer = async () => {
  try {
    const isHealthy = await checkDatabaseHealth();
    if (!isHealthy) {
      throw new Error('Database health check failed');
    }
    
    console.log('✅ Database connection successful');
    
    await runMigrations();
    
    app.listen(PORT, () => {
      console.log(`🚀 Event Analytics System started at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
