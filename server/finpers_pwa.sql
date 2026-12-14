CREATE DATABASE IF NOT EXISTS finpers_pwa
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE finpers_pwa;

CREATE TABLE IF NOT EXISTS expenses (
  id CHAR(36) NOT NULL PRIMARY KEY,
  expense_type ENUM('fixed', 'variable', 'debt') NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  category VARCHAR(150) NOT NULL,
  description TEXT NULL,
  expense_date DATE NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX (expense_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS incomes (
  id CHAR(36) NOT NULL PRIMARY KEY,
  income_type ENUM('fijo', 'variable', 'eventual') NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  source VARCHAR(150) NOT NULL,
  description TEXT NULL,
  income_date DATE NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX (income_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS saving_goals (
  id CHAR(36) NOT NULL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  target_amount DECIMAL(14,2) NOT NULL,
  current_amount DECIMAL(14,2) NOT NULL DEFAULT 0,
  deadline DATE NULL,
  description TEXT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB;
