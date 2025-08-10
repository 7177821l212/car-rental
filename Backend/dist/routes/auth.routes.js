"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_controller_1 = require("../controllers/auth/auth.controller");
const router = express_1.default.Router();
router.post('/register', auth_controller_1.register);
router.post('/login', auth_controller_1.login);
router.post('/refresh-token', auth_controller_1.refreshToken);
router.post('/revoke-token', auth_controller_1.revokeToken);
router.post('/request-password-reset', auth_controller_1.requestPasswordReset);
router.post('/reset-password-with-otp', auth_controller_1.resetPasswordWithOtp);
router.get('/test', auth_controller_1.testRoute);
router.post('/test-user', auth_controller_1.testUser);
exports.default = router;
