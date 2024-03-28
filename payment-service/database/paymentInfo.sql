-- Create the PaymentInfo table in the ticketblaster schema
CREATE DATABASE IF NOT EXISTS ticketblaster;
USE ticketblaster;

-- Drop the table if it exists (optional)
DROP TABLE IF EXISTS PaymentLog;

-- Create the PaymentInfo table
CREATE TABLE IF NOT EXISTS PaymentInfo (
    payment_log_id INT NOT NULL AUTO_INCREMENT,
    account_id INT NOT NULL,
    stripe_account_id VARCHAR(255),
    PRIMARY KEY (payment_log_id),
    FOREIGN KEY (account_id) REFERENCES ticketblaster.users(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
