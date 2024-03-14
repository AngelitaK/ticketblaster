-- phpMyAdmin SQL Dump
-- version 4.7.4
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Jan 14, 2019 at 06:42 AM
-- Server version: 5.7.19
-- PHP Version: 7.1.9

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `notification_db`
--
CREATE DATABASE IF NOT EXISTS `notification_db` DEFAULT CHARACTER SET utf8 COLLATE utf8_general_ci;
USE `notification_db`;

-- --------------------------------------------------------

--
-- Table structure for table `notification`
--

DROP TABLE IF EXISTS `notification`;
CREATE TABLE IF NOT EXISTS `notification`(
  `booking_id` varchar(255) PRIMARY KEY,
  `user_email` varchar(255) NOT NULL,
  `user_name` varchar(255) NOT NULL,
  `payment_status` varchar(50) DEFAULT 'Pending'
  `resale_id` varchar(50) NOT NULL
)ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `notification`
--

INSERT INTO `notification` (`booking_id`, `user_email`, `user_name`, `payment_status`) VALUES
('1234567890', 'user1@example.com', 'John Doe', 'Success','6723496540'),
('2345678901', 'user2@example.com', 'Jane Doe', 'Failed','6723496541'),
('3456789012', 'user3@example.com', 'Bob Smith', 'Success','6723496542'),
('4567890123', 'user4@example.com', 'Alice Johnson', 'Success','6723496543');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
