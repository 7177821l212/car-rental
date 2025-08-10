import { sequelize } from './db.config';
import { QueryTypes } from 'sequelize';

async function migratePasswordResetTable() {
  try {
    console.log('🔄 Starting password reset table migration...');

    // Check if the table exists
    const tableExists = await sequelize.query(
      "SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'PasswordResets'",
      { type: QueryTypes.SELECT }
    ) as any[];

    if (tableExists[0]?.count === 0) {
      console.log('✅ PasswordResets table does not exist, no migration needed');
      return;
    }

    // Check if otp column exists
    const otpColumnExists = await sequelize.query(
      "SELECT COUNT(*) as count FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'PasswordResets' AND column_name = 'otp'",
      { type: QueryTypes.SELECT }
    ) as any[];

    // Check if token column exists
    const tokenColumnExists = await sequelize.query(
      "SELECT COUNT(*) as count FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'PasswordResets' AND column_name = 'token'",
      { type: QueryTypes.SELECT }
    ) as any[];

    if (otpColumnExists[0]?.count === 0) {
      // Add otp column
      await sequelize.query(
        'ALTER TABLE PasswordResets ADD COLUMN otp VARCHAR(6) AFTER email',
        { type: QueryTypes.RAW }
      );
      console.log('✅ Added otp column');
    } else {
      console.log('✅ OTP column already exists');
    }

    if (tokenColumnExists[0]?.count > 0) {
      // Make token column nullable to avoid the default value error
      await sequelize.query(
        'ALTER TABLE PasswordResets MODIFY COLUMN token VARCHAR(255) NULL',
        { type: QueryTypes.RAW }
      );
      console.log('✅ Made token column nullable');
    }

    console.log('✅ Password reset table migration completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  migratePasswordResetTable()
    .then(() => {
      console.log('✅ Migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration failed:', error);
      process.exit(1);
    });
}

export default migratePasswordResetTable; 