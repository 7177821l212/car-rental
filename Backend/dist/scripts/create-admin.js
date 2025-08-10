"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const user_model_1 = __importDefault(require("../models/user.model"));
const db_config_1 = __importDefault(require("../config/db.config"));
async function createAdmin() {
    try {
        await db_config_1.default.authenticate();
        console.log('Database connected!');
        // Check if admin already exists
        const existingAdmin = await user_model_1.default.findOne({ where: { email: 'admin@carrental.com' } });
        if (existingAdmin) {
            console.log('Admin user already exists');
            return;
        }
        // Create admin user
        const hashedPassword = await bcryptjs_1.default.hash('AdminPass123!', 10);
        const admin = await user_model_1.default.create({
            username: 'admin',
            password: hashedPassword,
            full_name: 'System Administrator',
            email: 'admin@carrental.com',
            mobile: '1234567890',
            address: 'Admin Address',
            role: 'admin',
            status: 'active'
        });
        console.log('Admin user created successfully:', admin.id);
    }
    catch (error) {
        console.error('Error creating admin:', error);
    }
    finally {
        await db_config_1.default.close();
    }
}
createAdmin();
