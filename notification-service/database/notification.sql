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

CREATE TABLE IF NOT EXISTS listings (
    listing_id INT NOT NULL AUTO_INCREMENT,
    event_id INT NOT NULL,
    listing_amount DECIMAL(7, 2) NOT NULL,
    ticket_numbers VARCHAR(255) NOT NULL,
    resale_status ENUM('LISTED', 'SOLD', 'CANCELLED') DEFAULT NULL,
    payment_status ENUM('PENDING', 'COMPLETED', 'FAILED') DEFAULT NULL,
    seller_id INT NOT NULL,
    buyer_id INT DEFAULT NULL,
    PRIMARY KEY (listing_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `users` (
   `id` INT NOT NULL AUTO_INCREMENT,
   `provider_id` VARCHAR(255) NOT NULL,
   `name` VARCHAR(255) NOT NULL,
   `email` VARCHAR(100) NOT NULL,
   `image_url` VARCHAR(255) NOT NULL,
   PRIMARY KEY (`id`),
   UNIQUE KEY unique_email (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
