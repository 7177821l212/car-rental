CREATE DATABASE car_rental;

USE car_rental;

CREATE TABLE Users (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique user identifier',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT 'Login username (unique)',
    password VARCHAR(255) NOT NULL COMMENT 'Bcrypt hashed password',
    full_name VARCHAR(100) NOT NULL COMMENT 'User''s full name',
    email VARCHAR(100) NOT NULL UNIQUE COMMENT 'Email address (unique)',
    mobile VARCHAR(20) NULL COMMENT 'Phone number with country code',
    gender ENUM('Male', 'Female', 'Prefer not to say') NULL COMMENT 'User''s gender',
    
    -- Address fields (updatable later)
    address VARCHAR(255) NULL COMMENT 'Street address',
    city VARCHAR(50) NULL COMMENT 'City',
    state VARCHAR(50) NULL COMMENT 'State/Province',
    pincode VARCHAR(10) NULL COMMENT 'Postal/Zip code',
    
    -- Dashboard-specific fields
    preferred_language VARCHAR(50) NULL DEFAULT 'English' COMMENT 'Preferred UI language',
    date_of_birth DATE NULL COMMENT 'Birth date (YYYY-MM-DD)',
    payment_method ENUM('Credit Card', 'Debit Card', 'PayPal', 'Bank Transfer', 'Cash') NULL COMMENT 'Preferred payment method',
    pickup_location VARCHAR(255) NULL COMMENT 'Default pickup location',
    
    -- System fields
    role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer' COMMENT 'User role',
    status ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active' COMMENT 'Account status',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Registration timestamp',
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last profile update timestamp',
    
    -- Indexes for better performance
    INDEX idx_email (email),
    INDEX idx_status (status),
    INDEX idx_role_status (role, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='User accounts and profiles';

ALTER TABLE Users
ADD COLUMN profile_picture VARCHAR(255) NULL COMMENT 'User profile image URL';

INSERT INTO Users (
    username, password, full_name, email, mobile, gender,
    address, city, state, pincode,
    preferred_language, date_of_birth, payment_method, pickup_location,
    role, status, created_at, profile_picture
) VALUES (
    'Ramanaa', '$2y$10$ZK9sGnp8KjYw8QYt1hHOyOE7Tf9NL8CCzX0GUyMMeV7nUg7PSuow2', 'Gogularamanaa', 'ramanaa@gmail.com', '+918765432109', 'Male',
    '67 Lake View', 'cbe', 'cbe', '110001',
    'Tamil', '1992-05-10', 'Credit Card', 'Connaught Place',
    'customer', 'active', NOW(), 'https://example.com/images/rahul.png'
);
USE car_rental;

ALTER TABLE Users
  ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Registration timestamp',
  ADD COLUMN updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last profile update timestamp';
select * from Users;

DESCRIBE Users;
 SELECT id, username, email, password, role, status FROM Users WHERE email = 'admin@carrento.com';

USE car_rental;

UPDATE Users 
SET status = 'active' 
WHERE email = 'admin@carrento.com';

SELECT id, username, email, role, status FROM Users WHERE email = 'admin@carrento.com';

SELECT id, username, status, LENGTH(status) FROM Users WHERE email='admin@carrento.com';

ALTER TABLE users
  ADD COLUMN aadhaarNumber VARCHAR(20),
  ADD COLUMN aadhaarDownloadUrl VARCHAR(255),
  ADD COLUMN drivingLicenseNo VARCHAR(30),
  ADD COLUMN dlProofUrl VARCHAR(255);
  
  select * from Users;
  
  delete from Users where role = 'customer';
  
  SELECT * FROM Users WHERE created_at = '0000-00-00 00:00:00';
  
   SET SQL_SAFE_UPDATES = 0;

  DESCRIBE Users;
  
  UPDATE Users SET updated_at = NOW() WHERE updated_at IS NULL;
  
  
  USE car_rental;

-- Add the new BLOB columns
ALTER TABLE Users 
ADD COLUMN aadhaarDocument MEDIUMBLOB COMMENT 'Aadhaar PDF document as blob',
ADD COLUMN aadhaarFileName VARCHAR(255) COMMENT 'Original filename of Aadhaar document',
ADD COLUMN dlDocument MEDIUMBLOB COMMENT 'Driving License PDF document as blob',
ADD COLUMN dlFileName VARCHAR(255) COMMENT 'Original filename of DL document';
  
  
  ALTER TABLE Users
ADD COLUMN verification_status ENUM('pending', 'verified', 'failed', 'partial') DEFAULT 'pending' COMMENT 'Document verification status',
ADD COLUMN verification_date DATETIME NULL COMMENT 'When verification was completed',
ADD COLUMN aadhaar_verified BOOLEAN DEFAULT FALSE COMMENT 'Whether Aadhaar is verified',
ADD COLUMN dl_verified BOOLEAN DEFAULT FALSE COMMENT 'Whether Driving License is verified';
  
  
  
  
  
  
  
  
  
  
  
  
  
  SHOW INDEX FROM Users;
  
-- For username indexes
-- Clean extra email indexes
DROP INDEX email_2 ON users;
DROP INDEX email_3 ON users;
DROP INDEX email_4 ON users;
DROP INDEX email_5 ON users;
DROP INDEX email_6 ON users;
DROP INDEX email_7 ON users;
DROP INDEX email_8 ON users;
DROP INDEX email_9 ON users;
DROP INDEX email_10 ON users;
DROP INDEX email_11 ON users;
DROP INDEX email_12 ON users;
DROP INDEX email_13 ON users;
DROP INDEX email_14 ON users;
DROP INDEX email_15 ON users;
DROP INDEX email_16 ON users;
DROP INDEX email_17 ON users;
DROP INDEX email_18 ON users;
DROP INDEX email_19 ON users;
DROP INDEX email_20 ON users;
DROP INDEX email_21 ON users;
DROP INDEX email_22 ON users;
DROP INDEX email_23 ON users;
DROP INDEX email_24 ON users;
DROP INDEX email_25 ON users;
DROP INDEX email_26 ON users;
DROP INDEX email_27 ON users;
DROP INDEX email_28 ON users;
DROP INDEX email_29 ON users;
DROP INDEX email_30 ON users;
DROP INDEX email_31 ON users;
DROP INDEX email_32 ON users;
DROP INDEX email_33 ON users;
DROP INDEX email_34 ON users;
DROP INDEX email_35 ON users;
DROP INDEX email_36 ON users;
DROP INDEX email_37 ON users;
DROP INDEX email_38 ON users;
DROP INDEX email_39 ON users;
DROP INDEX email_40 ON users;
DROP INDEX email_41 ON users;
DROP INDEX email_42 ON users;
DROP INDEX email_43 ON users;
DROP INDEX email_44 ON users;
DROP INDEX email_45 ON users;
DROP INDEX email_46 ON users;
DROP INDEX email_47 ON users;
DROP INDEX email_48 ON users;
DROP INDEX email_49 ON users;
DROP INDEX email_50 ON users;
DROP INDEX email_51 ON users;
DROP INDEX email_52 ON users;
DROP INDEX email_53 ON users;
DROP INDEX email_54 ON users;
DROP INDEX email_55 ON users;
DROP INDEX email_56 ON users;
DROP INDEX email_57 ON users;
DROP INDEX email_58 ON users;

-- Extra username index
DROP INDEX username_2 ON users;

