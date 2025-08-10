CREATE TABLE `refresh_tokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `token` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NOT NULL,
  `user_id` int NOT NULL,
  `revoked` tinyint(1) NOT NULL DEFAULT '0',
  `replaced_by_token` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ip_address` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `revoked_by_ip` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `refresh_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

select *  from refresh_tokens;


ALTER TABLE refresh_tokens ADD UNIQUE KEY unique_user_token (user_id);

 SET SQL_SAFE_UPDATES = 0;

UPDATE refresh_tokens SET updated_at = NOW() WHERE updated_at IS NULL;

ALTER TABLE refresh_tokens MODIFY updated_at DATETIME NOT NULL;

ALTER TABLE refresh_tokens DROP INDEX unique_user_token;

TRUNCATE TABLE refresh_tokens;


ALTER TABLE RefreshTokens DROP FOREIGN KEY refreshtokens_ibfk_1;


SELECT CONSTRAINT_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_NAME = 'RefreshTokens';
