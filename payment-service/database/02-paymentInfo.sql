-- Create the PaymentInfo table in the ticketblaster schema
CREATE DATABASE IF NOT EXISTS ticketblaster;
USE ticketblaster;

-- Create the PaymentInfo table
CREATE TABLE IF NOT EXISTS `paymentinfo` (
    `payment_id` INT NOT NULL AUTO_INCREMENT,
    `listing_id` INT,
    `booking_id` INT,
    `buyer_id` INT NOT NULL,
    `seller_id` INT,
    `amount` FLOAT(7) NOT NULL,
	`transaction_type` ENUM('B2C', 'C2C') NOT NULL,
    `status` ENUM('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'),
    PRIMARY KEY (`payment_id`),
    FOREIGN KEY (`buyer_id`) REFERENCES users(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (`seller_id`) REFERENCES users(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
