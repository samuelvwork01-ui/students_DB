// src/db/dbService.js
import SQLite from 'react-native-sqlite-storage';

// Enable promises for easier async/await usage
SQLite.enablePromise(true);

export const getDBConnection = async () => {
  return SQLite.openDatabase({ name: 'student-app.db', location: 'default' });
};

export const createTables = async db => {
  // 1. Creating the Users table for Authentication
  const createUsersQuery = `CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userName TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    password TEXT NOT NULL
  );`;
  await db.executeSql(createUsersQuery);

  // 2. Creating the Students table (NEW)
  const createStudentsQuery = `CREATE TABLE IF NOT EXISTS Students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    class TEXT,
    section TEXT,
    school TEXT,
    gender TEXT,
    dob TEXT,
    bloodGroup TEXT,
    fatherName TEXT,
    motherName TEXT,
    parentContact TEXT,
    address1 TEXT,
    address2 TEXT,
    city TEXT,
    state TEXT,
    zip TEXT,
    emergencyContact TEXT,
    photoUri TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    addressName TEXT
  );`;
  await db.executeSql(createStudentsQuery);
};

export const registerUser = async (db, userName, phone, password) => {
  const insertQuery = `INSERT INTO Users (userName, phone, password) VALUES (?, ?, ?)`;
  const [results] = await db.executeSql(insertQuery, [
    userName,
    phone,
    password,
  ]);
  return results;
};

export const loginUser = async (db, userName, password) => {
  const selectQuery = `SELECT * FROM Users WHERE userName = ? AND password = ?`;
  const [results] = await db.executeSql(selectQuery, [userName, password]);

  if (results.rows.length > 0) {
    return results.rows.item(0);
  }
  return null;
};

// --- NEW: Student Functions ---

export const insertStudent = async (db, studentData) => {
  const insertQuery = `INSERT INTO Students (
    name, class, section, school, gender, dob, bloodGroup, 
    fatherName, motherName, parentContact, address1, address2, 
    city, state, zip, emergencyContact, photoUri, latitude, longitude, addressName
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const values = [
    studentData.name,
    studentData.class,
    studentData.section,
    studentData.school,
    studentData.gender,
    studentData.dob,
    studentData.bloodGroup,
    studentData.fatherName,
    studentData.motherName,
    studentData.parentContact,
    studentData.address1,
    studentData.address2,
    studentData.city,
    studentData.state,
    studentData.zip,
    studentData.emergencyContact,
    studentData.photoUri,
    studentData.latitude,
    studentData.longitude,
    studentData.addressName,
  ];

  const [results] = await db.executeSql(insertQuery, values);
  return results;
};

export const getStudents = async db => {
  const query = `SELECT * FROM Students ORDER BY id DESC`; // DESC puts newest students at the top
  const [results] = await db.executeSql(query);

  const students = [];
  for (let i = 0; i < results.rows.length; i++) {
    students.push(results.rows.item(i));
  }

  return students;
};
