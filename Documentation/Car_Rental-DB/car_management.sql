CREATE TABLE cars (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique car identifier',
    car_name VARCHAR(100) NOT NULL COMMENT 'Car brand and model',
    car_number VARCHAR(20) NOT NULL UNIQUE COMMENT 'Unique registration/license number',
    car_type VARCHAR(50) NOT NULL COMMENT 'Car category/type (e.g., SUV, Sedan, Hatchback)',
    seats INT NOT NULL COMMENT 'Number of seats',
    transmission VARCHAR(20) NOT NULL COMMENT 'Transmission type (e.g., Manual, Automatic)',
    fuel_type VARCHAR(20) NOT NULL COMMENT 'Fuel type (e.g., Petrol, Diesel, Electric)',
    color VARCHAR(30) NULL COMMENT 'Car color',
    mileage VARCHAR(20) NULL COMMENT 'Mileage (e.g., 18km/l)',
    year INT NULL COMMENT 'Year of manufacture',
    price_per_day DECIMAL(10,2) NOT NULL COMMENT 'Rental price per day',
    image_url VARCHAR(255) NULL COMMENT 'URL to car image',
    status ENUM('Available','Rented','Maintenance') NOT NULL COMMENT 'Car status',
    last_maintenance DATE NULL COMMENT 'Last maintenance date',
    insurance_expiry DATE NULL COMMENT 'Insurance expiry date',
    total_trips INT NOT NULL DEFAULT 0 COMMENT 'Number of times rented'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Car information and availability';

INSERT INTO cars (
    car_name, car_number, car_type, seats, transmission, fuel_type,
    color, mileage, year, price_per_day, image_url, status,
    last_maintenance, insurance_expiry, total_trips
) VALUES (
    'Toyota Innova Crysta',           -- car_name
    'TN12AB1234',                     -- car_number
    'SUV',                            -- car_type
    7,                                -- seats
    'Automatic',                      -- transmission
    'Diesel',                         -- fuel_type
    'White',                          -- color
    '12 km/l',                        -- mileage
    2022,                             -- year
    3500.00,                          -- price_per_day
    'https://example.com/images/innova.png', -- image_url
    'Available',                      -- status (must match ENUM exactly)
    '2024-06-15',                     -- last_maintenance
    '2025-06-30',                     -- insurance_expiry
    12                                -- total_trips
);
truncate cars;
ALTER TABLE cars
  ADD COLUMN createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

  ALTER TABLE cars ADD image_data LONGBLOB;
select * from cars;

-- Cars_Image Table

CREATE TABLE car_images (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    car_id INT NOT NULL,
    image_data LONGBLOB NOT NULL,
    image_type VARCHAR(50) DEFAULT NULL, -- MIME type, e.g., 'image/jpeg'
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Images for cars, supports multiple images per car';

select * from car_images;
  SELECT * FROM car_images WHERE car_id = 4;