CREATE USER 'auth_user'@'%' IDENTIFIED BY '@utHU5er!';
GRANT SELECT, INSERT, UPDATE, DELETE ON authentication.users TO 'auth_user'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON authentication.roles TO 'auth_user'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON authentication.user_roles TO 'auth_user'@'%';
FLUSH PRIVILEGES;
