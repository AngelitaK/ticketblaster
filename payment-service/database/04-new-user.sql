CREATE USER 'payment_user'@'%' IDENTIFIED BY 'payment_user_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON ticketblaster.PaymentInfo TO 'payment_user'@'%';
FLUSH PRIVILEGES;