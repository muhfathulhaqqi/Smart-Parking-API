const { query } = require('../src/config/database');

// Migration function
async function migrate() {
  const client = await require('../src/config/database').getClient();
  
  try {
    console.log('🔄 Running migrations...');
    
    // Read and execute schema
    const fs = require('fs');
    const schema = fs.readFileSync(__dirname + '/schema.sql', 'utf8');
    
    // Split and execute each statement
    const statements = schema.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      await client.query(statement);
    }
    
    console.log('✓ Migration completed successfully!');
  } catch (error) {
    console.error('✗ Migration failed:', error);
    process.exit(1);
  } finally {
    await client.release();
  }
}

migrate();
