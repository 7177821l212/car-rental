-- Create bookings table that works with existing users and cars tables
CREATE TABLE bookings (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    car_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    pickup_location VARCHAR(200),
    drop_location VARCHAR(200),
    status ENUM('confirmed', 'completed', 'cancelled') DEFAULT 'confirmed',
    payment_status ENUM('paid', 'pending', 'refunded') DEFAULT 'pending',
    paid_amount DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('UPI', 'Card', 'Cash', 'Netbanking'),
    booking_type ENUM('one-way', 'round-trip', 'self-drive'),
    cancellation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraints to existing tables
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
    
    -- Indexes for better performance
    INDEX idx_user_id (user_id),
    INDEX idx_car_id (car_id),
    INDEX idx_start_date (start_date),
    INDEX idx_status (status),
    INDEX idx_payment_status (payment_status),
    INDEX idx_booking_date (booking_date)
);


select * from bookings;

-- Insert sample booking data
USE car_rental;



delete from bookings where id = 26;

 SET SQL_SAFE_UPDATES = 0;
