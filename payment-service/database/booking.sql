USE ticketblaster;

-- Drop the table if it exists (optional)
DROP TABLE IF EXISTS PaymentInfo;

CREATE TABLE IF NOT EXISTS t_bookings (
    booking_id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    ticket_id INT NOT NULL,
    number_of_tickets INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    payment_status VARCHAR(50) NOT NULL,
    booking_status VARCHAR(50) NOT NULL,
    booking_date_time DATETIME NOT NULL,
    PRIMARY KEY (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
