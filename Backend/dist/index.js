"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const db_config_1 = __importDefault(require("./config/db.config"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
// Import models to ensure they are initialized
const user_model_1 = __importDefault(require("./models/user.model"));
const refresh_token_model_1 = __importDefault(require("./models/refresh-token.model"));
const password_reset_model_1 = __importDefault(require("./models/password-reset.model"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// API routes
app.use('/api/auth', auth_routes_1.default);
// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});
// Connect to DB and start server
db_config_1.default.authenticate()
    .then(async () => {
    console.log('Database connected successfully');
    // Debug: Check if models are initialized
    console.log('User model initialized:', user_model_1.default.name);
    console.log('RefreshToken model initialized:', refresh_token_model_1.default.name);
    console.log('PasswordReset model initialized:', password_reset_model_1.default.name);
    // Sync all models with database (create tables if they don't exist)
    await db_config_1.default.sync({ alter: true });
    console.log('Database synchronized');
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
    .catch((err) => {
    console.error('Unable to connect to the database:', err);
});
