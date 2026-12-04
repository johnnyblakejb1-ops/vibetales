<?php
// START SESSION HERE (Must be the very first thing on every page!)
session_start();

// 1. ENTER YOUR DATABASE DETAILS HERE
 $host = 'sql208.infinityfree.com';   // Change this to your MySQL Hostname from VistaPanel
 $db   = 'if0_41023158_myshop';        // Change this to your Database Name
 $user = 'if0_41023158';        // Change this to your Username
 $pass = 'ngehbriano01';        // Change this to your Password
 $charset = 'utf8mb4';

// 2. Set up the connection string (DSN)
 $dsn = "mysql:host=$host;dbname=$db;charset=$charset";

 $options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    throw new \PDOException($e->getMessage(), (int)$e->getCode());
}
