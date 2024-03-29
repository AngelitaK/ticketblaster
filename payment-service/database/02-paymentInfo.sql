-- Create the PaymentInfo table in the ticketblaster schema
CREATE DATABASE IF NOT EXISTS ticketblaster;
USE ticketblaster;

-- Create the PaymentInfo table
CREATE TABLE IF NOT EXISTS `paymentinfo` (
    `payment_log_id` INT NOT NULL AUTO_INCREMENT,
    `buyer_account_id` INT NOT NULL,
    `seller_stripe_id` VARCHAR(255),
    `amount` VARCHAR(255) NOT NULL,
	`purchase_type` VARCHAR(255) NOT NULL,
    `status` VARCHAR(255),
    PRIMARY KEY (`payment_log_id`),
    FOREIGN KEY (`buyer_account_id`) REFERENCES users(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
