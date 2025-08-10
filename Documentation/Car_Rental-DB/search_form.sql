CREATE TABLE search_form (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Primary key, auto-increment',
    user_id INT NULL COMMENT 'User ID if logged in; NULL for guests',
    pickup_city VARCHAR(100) NOT NULL COMMENT 'Pickup city (e.g., "Coimbatore")',
    drop_city VARCHAR(100) NOT NULL COMMENT 'Drop city',
    pickup_date DATE NOT NULL COMMENT 'Pickup date',
    drop_date DATE NOT NULL COMMENT 'Drop date',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Car booking records';

select * from search_form;

 SET SQL_SAFE_UPDATES = 0;

DESCRIBE Users;

delete from search_form;