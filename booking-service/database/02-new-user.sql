CREATE USER 'booking_user'@'%' IDENTIFIED BY 'B00K1ngU53r!';
GRANT SELECT, INSERT, UPDATE, DELETE ON booking.bookings TO 'booking_user'@'%';
FLUSH PRIVILEGES;
