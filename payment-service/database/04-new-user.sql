DROP USER IF EXISTS 'payment_user'@'%';
FLUSH PRIVILEGES;

CREATE USER 'payment_user'@'%' IDENTIFIED BY 'payment_user_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON ticketblaster.paymentinfo TO 'payment_user'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON ticketblaster.stripe_account TO 'payment_user'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON ticketblaster.users TO 'payment_user'@'%';

FLUSH PRIVILEGES;