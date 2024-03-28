CREATE USER 'events_user'@'%' IDENTIFIED BY 'events_user_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON events.events TO 'events_user'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON events.tickets TO 'events_user'@'%';
FLUSH PRIVILEGES;
