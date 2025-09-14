FullStack Store Rating Platform
Table of Contents

Project Overview

Tech Stack

Features

Database Setup

Backend Setup

Frontend Setup

Running the Application

User Roles

Sample Data

Notes

Project Overview

A FullStack web application for users to rate stores. It supports multiple roles:

System Administrator: Manages stores and users.

Normal User: Can sign up, login, and rate stores.

Store Owner: Can view ratings for their stores.

The platform provides a single login system, dynamic dashboards, and proper role-based access.

Tech Stack

Frontend: ReactJS, TailwindCSS

Backend: Node.js, Express.js

Database: MySQL

Authentication: JWT + bcrypt

Others: CORS, dotenv

Features

System Administrator

Add users and stores

Dashboard with total users, stores, and ratings

Filter users and stores by name, email, or address

Normal User

Sign up and log in

View and search stores

Submit and modify ratings

Store Owner

View users who rated their store

See average rating of their store

Database Setup

Open MySQL Workbench.

Run the following SQL to create the database and tables:

CREATE DATABASE IF NOT EXISTS ratings_db;
USE ratings_db;

CREATE TABLE IF NOT EXISTS Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    address VARCHAR(400),
    role ENUM('admin','user','owner') NOT NULL DEFAULT 'user',
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS Stores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(120),
    address VARCHAR(400),
    ownerId INT,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL,
    FOREIGN KEY (ownerId) REFERENCES Users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS Ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    score INT NOT NULL,
    userId INT,
    storeId INT,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL,
    FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (storeId) REFERENCES Stores(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Insert Default Admin
INSERT INTO Users (name, email, password, address, role, createdAt, updatedAt)
VALUES (
  'System Administrator',
  'admin@example.com',
  '$2b$10$6C/e3s3h2C0F2m5yC97lVuC3Ro1hUGqQktcLssB8zCzZzH9j7rk0i',
  'HQ Address',
  'admin',
  NOW(),
  NOW()
);

Backend Setup

Go to backend folder:

cd fs_challenge/backend


Install dependencies:

npm install


Create .env file:

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=ratings_db
JWT_SECRET=supersecretkey
PORT=4000


Start backend:

npm run dev


Backend API will be available at http://localhost:4000/api.

Frontend Setup

Go to frontend folder:

cd fs_challenge/frontend


Install dependencies:

npm install


Create .env file:

REACT_APP_API=http://localhost:4000/api


Start frontend:

npm start


Frontend will open at http://localhost:3000.