"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordWithOtp = exports.requestPasswordReset = exports.testUser = exports.testRoute = exports.revokeToken = exports.refreshToken = exports.login = exports.register = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const user_model_1 = __importDefault(require("../../models/user.model"));
const refresh_token_model_1 = __importDefault(require("../../models/refresh-token.model"));
const password_reset_model_1 = __importDefault(require("../../models/password-reset.model"));
const crypto_1 = __importDefault(require("crypto"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const SECRET_KEY = process.env.JWT_SECRET || 'your_secret_key';
const REFRESH_TOKEN_EXPIRY_DAYS = 7;
// Configure your transporter (use your real SMTP credentials)
const transporter = nodemailer_1.default.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'your_gmail@gmail.com',
        pass: process.env.EMAIL_PASS || 'your_gmail_app_password'
    }
});
const register = async (req, res) => {
    try {
        const { username, password, full_name, email, mobile, address } = req.body;
        if (!username || !password || !full_name || !email) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        // Check if email or username already exists
        const existingUser = await user_model_1.default.findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({ message: 'Email already registered' });
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const user = await user_model_1.default.create({
            username,
            password: hashedPassword,
            full_name,
            email,
            mobile,
            address,
            role: 'customer',
            status: 'active'
        });
        res.status(201).json({ message: 'User registered successfully', user });
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};
exports.register = register;
const login = async (req, res) => {
    const { username, password } = req.body;
    // Add validation for required fields
    if (!username || !password) {
        return res.status(400).json({
            message: 'Username and password are required',
            received: { username: !!username, password: !!password }
        });
    }
    try {
        console.log('Login attempt for username:', username);
        // Explicitly select all fields including password
        const user = await user_model_1.default.findOne({
            where: { email: username },
            attributes: ['id', 'username', 'password', 'full_name', 'email', 'role', 'status', 'mobile', 'address', 'created_at', 'updated_at']
        });
        if (!user) {
            console.log('User not found for email:', username);
            return res.status(404).json({ message: 'User not found' });
        }
        console.log('User found, checking password...');
        console.log('User data:', {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            hasPassword: !!user.password,
            passwordLength: user.password ? user.password.length : 0
        });
        // Check if user.password exists before comparing
        if (!user.password) {
            console.log('User has no password hash');
            return res.status(500).json({ message: 'User account has no password set' });
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
        console.log('Password validation result:', isPasswordValid);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid password' });
        }
        // Check if user is admin
        const isAdmin = user.role === 'admin';
        console.log('User role:', user.role, 'Is admin:', isAdmin);
        // For admin users, check if they already have a token
        if (isAdmin) {
            console.log('Checking for existing admin token for user:', user.id);
            const existingAdminToken = await refresh_token_model_1.default.findOne({ where: { user_id: user.id } });
            console.log('Existing admin token found:', !!existingAdminToken);
            if (existingAdminToken && !existingAdminToken.revoked) {
                console.log('Reusing existing admin token');
                // Admin already has a valid token, return it
                const accessToken = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '15m' });
                return res.status(200).json({
                    token: accessToken,
                    refreshToken: existingAdminToken.token,
                    role: user.role,
                    isAdmin: true,
                    message: 'Admin session restored'
                });
            }
            console.log('No existing admin token, will create new one');
            // If admin doesn't have a token yet, we'll create one below
        }
        // Generate new access token (15 minutes for admin, 1 hour for regular users)
        const tokenExpiry = isAdmin ? '15m' : '1h';
        const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: tokenExpiry });
        // Generate refresh token
        const refreshTokenValue = crypto_1.default.randomBytes(64).toString('hex');
        const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
        if (isAdmin) {
            // For admin, check if token exists and update it, otherwise create new
            const existingToken = await refresh_token_model_1.default.findOne({ where: { user_id: user.id } });
            if (existingToken) {
                // Update existing token
                existingToken.token = refreshTokenValue;
                existingToken.expires_at = expiresAt;
                existingToken.revoked = false;
                existingToken.ip_address = req.ip;
                existingToken.user_agent = req.headers['user-agent'] || null;
                await existingToken.save();
                console.log('Admin token updated for user:', user.id);
            }
            else {
                // Create new token
                await refresh_token_model_1.default.create({
                    token: refreshTokenValue,
                    expires_at: expiresAt,
                    user_id: user.id,
                    revoked: false,
                    ip_address: req.ip,
                    user_agent: req.headers['user-agent'] || null,
                });
                console.log('Admin token created for user:', user.id);
            }
        }
        else {
            // For regular users, always create new token
            await refresh_token_model_1.default.create({
                token: refreshTokenValue,
                expires_at: expiresAt,
                user_id: user.id,
                revoked: false,
                ip_address: req.ip,
                user_agent: req.headers['user-agent'] || null,
            });
            console.log('Regular user token created for user:', user.id);
        }
        res.status(200).json({
            token,
            refreshToken: refreshTokenValue,
            role: user.role,
            isAdmin: isAdmin
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' });
    }
};
exports.login = login;
// Refresh token endpoint
const refreshToken = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken)
        return res.status(400).json({ message: 'Refresh token required' });
    try {
        const storedToken = await refresh_token_model_1.default.findOne({ where: { token: refreshToken } });
        if (!storedToken || storedToken.revoked || storedToken.expires_at < new Date()) {
            return res.status(401).json({ message: 'Invalid or expired refresh token' });
        }
        const user = await user_model_1.default.findByPk(storedToken.user_id);
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        // Check if user is admin
        const isAdmin = user.role === 'admin';
        const tokenExpiry = isAdmin ? '15m' : '1h';
        const newAccessToken = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: tokenExpiry });
        res.status(200).json({
            token: newAccessToken,
            isAdmin: isAdmin,
            role: user.role
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};
exports.refreshToken = refreshToken;
// Revoke refresh token endpoint
const revokeToken = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken)
        return res.status(400).json({ message: 'Refresh token required' });
    try {
        const storedToken = await refresh_token_model_1.default.findOne({ where: { token: refreshToken } });
        if (!storedToken)
            return res.status(404).json({ message: 'Refresh token not found' });
        storedToken.revoked = true;
        storedToken.revoked_by_ip = req.ip;
        await storedToken.save();
        res.status(200).json({ message: 'Refresh token revoked' });
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};
exports.revokeToken = revokeToken;
// Test function to check if routes are loading
const testRoute = async (req, res) => {
    res.json({ message: 'Test route working' });
};
exports.testRoute = testRoute;
// Test function to check user data
const testUser = async (req, res) => {
    try {
        const { email } = req.body;
        console.log('Testing user data for email:', email);
        const user = await user_model_1.default.findOne({
            where: { email },
            attributes: ['id', 'username', 'password', 'full_name', 'email', 'role', 'status']
        });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        console.log('User found:', {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            hasPassword: !!user.password,
            passwordLength: user.password ? user.password.length : 0,
            passwordStart: user.password ? user.password.substring(0, 10) + '...' : 'null'
        });
        res.json({
            message: 'User data retrieved',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                hasPassword: !!user.password,
                passwordLength: user.password ? user.password.length : 0
            }
        });
    }
    catch (error) {
        console.error('Test user error:', error);
        res.status(500).json({ message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' });
    }
};
exports.testUser = testUser;
// 1. Request password reset (send OTP)
const requestPasswordReset = async (req, res) => {
    console.log('requestPasswordReset function called');
    try {
        const { email } = req.body;
        console.log('Requesting password reset for:', email);
        const user = await user_model_1.default.findOne({ where: { email } });
        if (!user) {
            console.log('User not found:', email);
            return res.status(404).json({ message: 'User not found' });
        }
        const otp = crypto_1.default.randomInt(100000, 999999).toString();
        console.log('Generated OTP:', otp);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min expiry
        // Save OTP to DB
        await password_reset_model_1.default.upsert({ email, otp, expires_at: expiresAt });
        // Send OTP email
        await transporter.sendMail({
            from: '"Your App" <your_gmail@gmail.com>',
            to: email,
            subject: 'Password Reset OTP',
            text: `Your OTP for password reset is: ${otp}`
        });
        res.json({ message: 'OTP sent to your email', otp: otp }); // Remove this in production!
    }
    catch (error) {
        console.error('Password reset error:', error);
        res.status(500).json({ message: 'Failed to send OTP', error: error instanceof Error ? error.message : 'Unknown error' });
    }
};
exports.requestPasswordReset = requestPasswordReset;
// 2. Verify OTP and reset password
const resetPasswordWithOtp = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const record = await password_reset_model_1.default.findOne({ where: { email, otp } });
        if (!record || record.expires_at < new Date()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }
        // Hash new password
        const hashedPassword = await bcryptjs_1.default.hash(newPassword, 10);
        await user_model_1.default.update({ password: hashedPassword }, { where: { email } });
        // Delete OTP record
        await password_reset_model_1.default.destroy({ where: { email } });
        res.json({ message: 'Password reset successful' });
    }
    catch (error) {
        console.error('Password reset error:', error);
        res.status(500).json({ message: 'Failed to reset password', error: error instanceof Error ? error.message : 'Unknown error' });
    }
};
exports.resetPasswordWithOtp = resetPasswordWithOtp;
