
use  form;

select * from user_form;

CREATE TABLE user_logs (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique log entry',
    user_id INT NOT NULL COMMENT 'Refers to Users.id (managed by application logic)',

    activity_type VARCHAR(50) NOT NULL COMMENT 'Type of activity (update_profile, change_password, etc)',
    activity_details TEXT NULL COMMENT 'JSON or human-readable. What got changed (ex: {"field":"email","old":"a@x.com","new":"b@x.com"})',
    ip_address VARCHAR(100) NULL COMMENT 'Source IP if available',
    user_agent VARCHAR(500) NULL COMMENT 'Client user agent string',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'When did this change happen',

    -- Supporting rollback/auditing if desired
    old_data TEXT NULL COMMENT 'JSON snapshot of previous values (e.g., {"email":"old@x.com","city":"OldCity"})',
    new_data TEXT NULL COMMENT 'JSON snapshot of new values (fields of interest)',

    INDEX idx_user_id (user_id),
    INDEX idx_activity_type (activity_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tracks user dashboard activity and profile changes';

ALTER TABLE user_logs
ADD COLUMN admin_last_login DATETIME NULL COMMENT 'Last login timestamp for admin users',
ADD COLUMN customer_last_login DATETIME NULL COMMENT 'Last login timestamp for customer users';

select * from user_logs;

SHOW TABLES LIKE 'Users';

   INSERT INTO user_logs (user_id, activity_type, created_at) VALUES (1, 'login', NOW());
  SELECT * FROM user_logs WHERE user_id = 2 AND activity_type = 'login' ORDER BY created_at DESC;
