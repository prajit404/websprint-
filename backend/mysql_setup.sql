-- ReliefHub MySQL Database Setup Script
-- Run this once in MySQL Workbench or mysql CLI as root before starting Spring Boot.

CREATE DATABASE IF NOT EXISTS reliefhub
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'reliefhub'@'localhost' IDENTIFIED BY 'reliefhub';
GRANT ALL PRIVILEGES ON reliefhub.* TO 'reliefhub'@'localhost';
FLUSH PRIVILEGES;

USE reliefhub;
