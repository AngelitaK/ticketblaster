CREATE DATABASE IF NOT EXISTS ticketblaster;
USE ticketblaster;

CREATE TABLE IF NOT EXISTS `listings` (
    `listing_id` INT NOT NULL AUTO_INCREMENT,
    `event_id` INT NOT NULL,
    `listing_amount` DECIMAL(7, 2) NOT NULL,
    `ticket_numbers` VARCHAR(255) NOT NULL,
    `resale_status` ENUM('LISTED', 'SOLD', 'CANCELLED') DEFAULT NULL,
    `payment_status` ENUM('PENDING', 'COMPLETED', 'FAILED') DEFAULT NULL,
    `seller_id` INT NOT NULL,
    `buyer_id` INT DEFAULT NULL,
    PRIMARY KEY (listing_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
