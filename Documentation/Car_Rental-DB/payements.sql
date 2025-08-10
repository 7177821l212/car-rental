-- Create payments table that works with existing bookings table
CREATE TABLE payments (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    order_id VARCHAR(100) NOT NULL UNIQUE,
    transaction_id VARCHAR(100) NULL,
    payment_method ENUM('UPI', 'Card', 'Cash', 'Netbanking', 'Wallet') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    payment_status ENUM('pending', 'success', 'failed', 'refunded', 'cancelled') DEFAULT 'pending',
    gateway_response TEXT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    refund_amount DECIMAL(10,2) NULL,
    refund_reason TEXT NULL,
    refund_date TIMESTAMP NULL,
    refund_status ENUM('pending', 'processed', 'failed') NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraint to existing bookings table
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    
    -- Indexes for better performance
    INDEX idx_booking_id (booking_id),
    INDEX idx_order_id (order_id),
    INDEX idx_transaction_id (transaction_id),
    INDEX idx_payment_status (payment_status),
    INDEX idx_payment_date (payment_date),
    INDEX idx_payment_method (payment_method)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Payment records for bookings';

select * from payments;
