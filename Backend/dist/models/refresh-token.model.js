"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const db_config_1 = __importDefault(require("../config/db.config"));
class RefreshToken extends sequelize_1.Model {
    id;
    token;
    expires_at;
    user_id;
    revoked;
    replaced_by_token;
    ip_address;
    user_agent;
    revoked_by_ip;
    created_at;
    updated_at;
}
RefreshToken.init({
    id: {
        type: sequelize_1.DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
    },
    token: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
        unique: true,
    },
    expires_at: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
    },
    user_id: {
        type: sequelize_1.DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id',
        },
        onDelete: 'CASCADE',
    },
    revoked: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    replaced_by_token: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
    },
    ip_address: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: true,
    },
    user_agent: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
    },
    revoked_by_ip: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: true,
    },
}, {
    sequelize: db_config_1.default,
    tableName: 'refresh_tokens',
    timestamps: true,
    underscored: true,
});
exports.default = RefreshToken;
