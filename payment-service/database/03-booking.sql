CREATE DATABASE IF NOT EXISTS ticketblaster;
USE ticketblaster;

--  Final ticket owner stored in user_tickets table.
CREATE TABLE IF NOT EXISTS `bookings` (
    `booking_id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NOT NULL,
    `payment_amount` FLOAT(7) NOT NULL,
    `ticket_numbers` VARCHAR(255) NOT NULL,
    `payment_status` ENUM('PENDING', 'COMPLETED', 'FAILED') DEFAULT NULL,
    `purchase_datetime` DATETIME NOT NULL,
    `buyer_id` BIGINT NOT NULL,
    PRIMARY KEY (`booking_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
