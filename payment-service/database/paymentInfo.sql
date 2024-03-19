-- Create the PaymentInfo table in the ticketblaster schema
USE ticketblaster;

-- Drop the table if it exists (optional)
DROP TABLE IF EXISTS PaymentInfo;

-- Create the PaymentInfo table
CREATE TABLE IF NOT EXISTS PaymentInfo (
    payment_info_id INT NOT NULL AUTO_INCREMENT,
    account_id INT NOT NULL,
    booking_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (payment_info_id),
    FOREIGN KEY (account_id) REFERENCES authentication.users(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
