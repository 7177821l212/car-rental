"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_config_1 = __importDefault(require("../config/db.config"));
const user_model_1 = __importDefault(require("../models/user.model"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@carrento.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const ADMIN_NAME = process.env.ADMIN_NAME || 'System Administrator';
const seedAdmin = async () => {
    try {
        const existingAdmin = await user_model_1.default.findOne({
            where: { email: ADMIN_EMAIL }
        });
        if (existingAdmin) {
            console.log('⏩ Admin user already exists');
            return;
        }
        const hashedPassword = await bcryptjs_1.default.hash(ADMIN_PASSWORD, 10);
        await user_model_1.default.create({
            username: ADMIN_EMAIL.split('@')[0], // or use a different username logic
            password: hashedPassword,
            full_name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            role: 'admin',
            // status is now properly defined in model
            mobile: '+1234567890', // Add if required
            address: 'System Address' // Add if required
        });
        console.log('✅ Admin user seeded successfully');
    }
    catch (error) {
        console.error('❌ Error seeding admin user:', error);
    }
    finally {
        await db_config_1.default.close();
    }
};
if (process.env.NODE_ENV !== 'production') {
    seedAdmin();
}
else {
    console.log('⚠️ Admin seeding skipped in production');
}
