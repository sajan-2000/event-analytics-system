const db = require('../db.js');
const { trackEventSchema, performanceIndexes } = require('./schema.js');


const runMigrations = async () => {
  try {
    console.log('🔄 Starting database migrations...');
    
    await db.query(trackEventSchema);
    console.log('✅ track_event table created/verified');
    
    for (const indexQuery of performanceIndexes) {
      try {
        await db.query(indexQuery);
        console.log('✅ Index created successfully');
      } catch (error) {
        if (error.code === 'ER_DUP_KEYNAME') {
          console.log('⚠️ Index already exists, skipping...');
        } else {
          throw error; 
        }
      }
    }
    console.log('✅ Performance indexes created/verified');
    
    console.log('🎉 Database migrations completed successfully');
    return true;
  } catch (error) {
    console.error('❌ Database migration failed:', error);
    throw error;
  }
};


const checkDatabaseHealth = async () => {
  try {
    await db.query('SELECT 1');
    return true;
  } catch (error) {
    console.error('❌ Database health check failed:', error);
    return false;
  }
};

module.exports = {
  runMigrations,
  checkDatabaseHealth
};
