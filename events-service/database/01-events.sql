-- Drop the existing database if it exists
DROP DATABASE IF EXISTS `events`;

-- Recreate the database
CREATE DATABASE IF NOT EXISTS `events` DEFAULT CHARACTER SET utf8 COLLATE utf8_general_ci;
USE `events`;

-- Create the events table
CREATE TABLE IF NOT EXISTS `events` (
  `event_id` int(11) NOT NULL AUTO_INCREMENT,
  `event_name` varchar(64) NOT NULL,
  `event_datetime` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `event_details` varchar(255) NOT NULL,
  `event_location` varchar(64) NOT NULL,
  PRIMARY KEY (`event_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8;

-- Insert sample data into the events table
INSERT INTO `events` (`event_name`, `event_datetime`, `event_details`, `event_location`) VALUES
('Sample Event 1', '2020-06-12 02:14:55', 'Sample details 1', 'Sample location 1'),
('Sample Event 2', '2020-06-13 03:20:00', 'Sample details 2', 'Sample location 2');

-- Create the tickets table
CREATE TABLE IF NOT EXISTS `tickets` (
  `ticket_id` int(11) NOT NULL AUTO_INCREMENT,
  `ticket_type` varchar(50) NOT NULL,
  `price` float NOT NULL,
  `availability` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  PRIMARY KEY (`ticket_id`),
  KEY `FK_event_id` (`event_id`),
  CONSTRAINT `FK_event_id` FOREIGN KEY (`event_id`) REFERENCES `events` (`event_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8;

-- Insert sample data into the tickets table
INSERT INTO `tickets` (`ticket_type`, `price`, `availability`, `event_id`) VALUES
('Regular', 20.0, 100, 1),
('VIP', 50.0, 50, 2);

-- Additional events and tickets can be added as needed

-- Show the data in the events table
SELECT * FROM `events`;

-- Show the data in the tickets table
SELECT * FROM `tickets`;
