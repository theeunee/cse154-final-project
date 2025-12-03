CREATE TABLE Users (
  username VARCHAR(50) PRIMARY KEY,
  password VARCHAR(255) NOT NULL,
  preferred_name VARCHAR(100)
);

CREATE TABLE Courses (
  course_num VARCHAR(20) PRIMARY KEY,
  course_name VARCHAR(255),
  credit INT,
  professor VARCHAR(100),
  description VARCHAR(2000),
  location VARCHAR(10),
  time VARCHAR(100)
);

CREATE TABLE Ratings (
  review_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_num VARCHAR(20) REFERENCES Courses(course_num),
  anonymous_name VARCHAR(100),
  review VARCHAR(2000),
  date DATETIME,
  rating INT(1),
  entertainment INT(1),
  difficulty INT(1),
  usefulness INT(1),
  time_commitment INT(1)
);

CREATE TABLE Prerequisite (
  prerequisite_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_num VARCHAR(20) REFERENCES Courses(course_num),
  pre_course_num VARCHAR(20) REFERENCES Courses(course_num)
);

CREATE TABLE Weekday (
  course_num VARCHAR(20) REFERENCES Courses(course_num),
  M BOOLEAN,
  Tu BOOLEAN,
  W BOOLEAN,
  Th BOOLEAN,
  F BOOLEAN,
  PRIMARY KEY (course_num)
);

CREATE TABLE Cart (
  cart_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) REFERENCES Users(username),
  course_num VARCHAR(20)
);

CREATE TABLE GeneralEducation (
  gen_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_num VARCHAR(20) REFERENCES Courses(course_num),
  gen_edu VARCHAR(20)
);

CREATE TABLE PastCourses (
  past_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) REFERENCES Users(username),
  course_num VARCHAR(255),
  quarter VARCHAR(10)
);

CREATE TABLE Users (
  username VARCHAR(50) PRIMARY KEY,
  password VARCHAR(255) NOT NULL,
  preferred_name VARCHAR(100)
);

CREATE TABLE Courses (
  course_num VARCHAR(20) PRIMARY KEY,
  course_name VARCHAR(255),
  credit INT,
  professor VARCHAR(100),
  description VARCHAR(2000),
  location VARCHAR(10),
  time VARCHAR(100)
);

CREATE TABLE Ratings (
  username VARCHAR(50) REFERENCES Users(username),
  course_num VARCHAR(20) REFERENCES Courses(course_num),
  anonymous_name VARCHAR(100),
  review VARCHAR(2000),
  date DATETIME,
  rating INT(1),
  entertainment INT(1),
  difficulty INT(1),
  usefulness INT(1),
  time_commitment INT(1),
  PRIMARY KEY (username, course_num)
);

CREATE TABLE Prerequisite (
  prerequisite_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_num VARCHAR(20) REFERENCES Courses(course_num),
  pre_course_num VARCHAR(20) REFERENCES Courses(course_num)
);

CREATE TABLE Weekday (
  course_num VARCHAR(20) REFERENCES Courses(course_num),
  M BOOLEAN,
  Tu BOOLEAN,
  W BOOLEAN,
  Th BOOLEAN,
  F BOOLEAN,
  PRIMARY KEY (course_num)
);

CREATE TABLE Cart (
  cart_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) REFERENCES Users(username),
  course_num VARCHAR(20)
);

CREATE TABLE GeneralEducation (
  gen_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_num VARCHAR(20) REFERENCES Courses(course_num),
  gen_edu VARCHAR(20)
);

CREATE TABLE PastCourses (
  past_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) REFERENCES Users(username),
  course_num VARCHAR(255),
  quarter VARCHAR(10)
);

CREATE TABLE RegisteredCourses (
  register_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) REFERENCES Users(username),
  course_num VARCHAR(20)
);