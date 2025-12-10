CREATE TABLE Users (
  username VARCHAR(50) PRIMARY KEY,
  password VARCHAR(255) NOT NULL,
  preferred_name VARCHAR(100) NOT NULL
);

CREATE TABLE Courses (
  course_num VARCHAR(20) PRIMARY KEY,
  course_name VARCHAR(255) NOT NULL,
  credit INT(1)NOT NULL,
  professor VARCHAR(100) NOT NULL,
  description VARCHAR(2000) NOT NULL,
  location VARCHAR(10) NOT NULL,
  time VARCHAR(100) NOT NULL,
  start_time INT(2000) NOT NULL,
  end_time INT(2000) NOT NULL
);

CREATE TABLE Ratings (
  review_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_num VARCHAR(20) NOT NULL REFERENCES Courses(course_num),
  anonymous_name VARCHAR(100) NOT NULL,
  review VARCHAR(2000) NOT NULL,
  date DATETIME NOT NULL,
  rating INT NOT NULL,
  entertainment INT NOT NULL,
  difficulty INT NOT NULL,
  usefulness INT NOT NULL,
  workload INT NOT NULL,
  would_take_again BOOLEAN NOT NULL
);

CREATE TABLE Prerequisite (
  prerequisite_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_num VARCHAR(20) NOT NULL REFERENCES Courses(course_num),
  pre_course_num VARCHAR(20) NOT NULL REFERENCES Courses(course_num)
);

CREATE TABLE Weekday (
  weekday_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_num VARCHAR(20) NOT NULL REFERENCES Courses(course_num),
  weekday VARCHAR(3) NOT NULL
);

CREATE TABLE GeneralEducation (
  gen_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_num VARCHAR(20) NOT NULL REFERENCES Courses(course_num),
  gen_edu VARCHAR(20) NOT NULL
);

CREATE TABLE PastCourses (
  past_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) NOT NULL REFERENCES Users(username),
  course_num VARCHAR(20) NOT NULL REFERENCES Courses(course_num),
  quarter VARCHAR(10) NOT NULL
);

CREATE TABLE RegisteredCourses (
  reg_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) NOT NULL REFERENCES Users(username),
  course_num VARCHAR(20) NOT NULL REFERENCES Courses(course_num)
);

CREATE TABLE Transactions (
  tra_id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) NOT NULL REFERENCES Users(username),
  course_num VARCHAR(20) NOT NULL REFERENCES Courses(course_num),
  action VARCHAR(50) NOT NULL,
  date TIMESTAMP NOT NULL
);
