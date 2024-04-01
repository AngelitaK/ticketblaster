CREATE USER 'resale_user'@'%' IDENTIFIED BY 'resale_user_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON resale.listings TO 'resale_user'@'%';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON resale.purchases TO 'resale_user'@'%';
FLUSH PRIVILEGES;
