DROP USER 'payment_user'@'%';
FLUSH PRIVILEGES;
CREATE USER 'payment_user'@'%' IDENTIFIED BY 'payment_user_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON paymentinfo TO 'payment_user'@'%';
FLUSH PRIVILEGES;