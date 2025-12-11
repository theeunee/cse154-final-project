"use strict";

const express = require("express");
const app = express();
const multer = require("multer");
const sqlite3 = require("sqlite3");
const sqlite = require("sqlite");
const cookie = require("cookie-parser");

const SQL = {
  SEARCH_COURSES_BASE: `
    SELECT
      C.course_num AS number,
      C.course_name AS name,
      C.credit AS credit,
      C.location AS location,
      C.time AS time,
      json_group_array(DISTINCT W.weekday) AS weekday,
      json_group_array(DISTINCT P.pre_course_num) AS prerequisite,
      json_group_array(DISTINCT G.gen_edu) AS general,
      ROUND(AVG(R.rating), 1) AS rating
    FROM Courses C
      LEFT JOIN Weekday W ON C.course_num = W.course_num
      LEFT JOIN Prerequisite P ON C.course_num = P.course_num
      LEFT JOIN GeneralEducation G ON C.course_num = G.course_num
      LEFT JOIN Ratings R ON C.course_num = R.course_num
    WHERE true`,
  GET_COURSE_DETAIL: `
    SELECT
      C.course_num AS number,
      C.course_name AS name,
      C.credit AS credit,
      C.professor AS professor,
      C.description AS description,
      C.location AS location,
      C.time AS time,
      json_group_array(DISTINCT W.weekday) AS weekday,
      json_group_array(DISTINCT P.pre_course_num) AS prerequisite,
      json_group_array(DISTINCT G.gen_edu) AS general
    FROM Courses C
      LEFT JOIN Weekday W ON C.course_num = W.course_num
      LEFT JOIN Prerequisite P ON C.course_num = P.course_num
      LEFT JOIN GeneralEducation G ON C.course_num = G.course_num
    WHERE C.course_num = ?
    GROUP BY C.course_num;`,
  GET_COURSE_RATINGS_AVG: `
    SELECT
      ROUND(AVG(rating), 1) AS overall,
      ROUND(AVG(entertainment), 1) AS entertainment,
      ROUND(AVG(difficulty), 1) AS difficulty,
      ROUND(AVG(usefulness), 1) AS usefulness,
      ROUND(AVG(workload), 1) AS workload,
      ROUND(AVG(would_take_again), 1) * 100 AS again
    FROM Ratings
    WHERE course_num = ?
    GROUP BY course_num;`,
  CHECK_COURSE_EXISTS: "SELECT * FROM Courses WHERE course_num = ?",
  GET_REVIEWS: `
    SELECT
      anonymous_name AS name,
      review,
      date,
      rating,
      entertainment,
      difficulty,
      usefulness,
      workload,
      would_take_again AS again
    FROM Ratings
    WHERE course_num = ?
    ORDER BY date DESC;`,
  GET_USER_INFO: `
    SELECT
      username,
      preferred_name AS prefername,
      password
    FROM Users
    WHERE username = ?;`,
  GET_USER_COURSE_INFO: `
    SELECT
      U.username,
      json_group_array(DISTINCT R.course_num) AS registered,
      json_group_array(DISTINCT json_object('course', P.course_num, 'quarter', P.quarter)) AS past
    FROM Users U
    LEFT JOIN RegisteredCourses R ON U.username = R.username
    LEFT JOIN PastCourses P ON U.username = P.username
    WHERE U.username = ?
    GROUP BY U.username;`,
  DELETE_REGISTERED_COURSE: "DELETE FROM RegisteredCourses WHERE username = ? AND course_num = ?",
  GET_PAST_COURSES: "SELECT course_num AS pastCourse FROM PastCourses WHERE username = ?",
  GET_MY_SCHEDULE: `
    SELECT
      R.course_num,
      C.start_time,
      C.end_time,
      json_group_array(W.weekday) as weekdays
    FROM RegisteredCourses R
    JOIN Courses C ON R.course_num = C.course_num
    JOIN Weekday W ON C.course_num = W.course_num
    WHERE R.username = ?
    GROUP BY R.course_num`,
  CHECK_ALREADY_REGISTERED: "SELECT * FROM RegisteredCourses WHERE username = ? AND course_num = ?",
  GET_PREREQUISITES: "SELECT pre_course_num FROM Prerequisite WHERE course_num = ?",
  GET_COURSE_IN_CART_TIME: `
    SELECT C.start_time, C.end_time, json_group_array(W.weekday) as weekdays
    FROM Courses C
    JOIN Weekday W ON C.course_num = W.course_num
    WHERE C.course_num = ?
    GROUP BY C.course_num`,
  INSERT_REGISTRATION: "INSERT INTO RegisteredCourses (username, course_num) VALUES (?, ?)",
  INSERT_TRANSACTION_TABLE: `
    INSERT INTO Transactions (username, course_num, action, date) VALUES (?, ?, ?, ?)`,
  GET_TRANSACTION_HISTORY: `
    SELECT
      date,
      json_group_array(json_object('action', action, 'course', course_num)) AS transactions
    FROM Transactions
    WHERE username = ?
    GROUP BY date
    ORDER BY MAX(tra_id) DESC;`
};

app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(multer().none());
app.use(cookie());

app.get("/lurika/courses", async function(req, res) {
  let search = req.query.search;
  let variables = [];
  let baseQuery = SQL.SEARCH_COURSES_BASE;
  if (search) {
    baseQuery += " AND (C.course_num LIKE ? OR C.course_name LIKE ?)";
    variables.push(`${search}%`);
    variables.push(`%${search}%`);
  }
  baseQuery += " GROUP BY C.course_num ORDER BY C.course_num;";
  try {
    let db = await getDBConnection();
    let courses = await db.all(baseQuery, variables);
    await db.close();
    if (!courses || courses.length === 0) {
      res.status(400).type("text")
        .send("No Course Found!");
    } else {
      let parsedCourses = courses.map(course => parseCourses(course));
      res.type("json").send({courses: parsedCourses});
    }
  } catch (err) {
    res.status(500).type("text")
      .send("An error occurred on the server. Try again later.");
  }
});

app.get("/lurika/detail/:course", async function(req, res) {
  let course = req.params.course;
  let courseWithSpace = course.replace(/([A-Z])([0-9])/g, "$1 $2");
  try {
    let db = await getDBConnection();
    let info = await db.get(SQL.GET_COURSE_DETAIL, [courseWithSpace]);
    let parsedInfo = parseCourses(info);
    if (!info || !course) {
      await db.close();
      res.status(400).type("text")
        .send("No such class exists.");
    } else {
      let ratings = await db.get(SQL.GET_COURSE_RATINGS_AVG, [courseWithSpace]);
      await db.close();
      if (!ratings) {
        res.type("json").send({information: parsedInfo, rating: null});
      } else {
        res.type("json").send({information: parsedInfo, rating: ratings});
      }
    }
  } catch (err) {
    res.status(500).type("text")
      .send("An error occurred on the server. Try again later.");
  }
});

app.get("/lurika/rating/:course", async function(req, res) {
  let course = req.params.course;
  try {
    let db = await getDBConnection();
    let courseWithSpace = course.replace(/([A-Z])([0-9])/g, "$1 $2");
    let courseValid = await db.get(SQL.CHECK_COURSE_EXISTS, [courseWithSpace]);
    if (!courseValid || !course) {
      await db.close();
      res.status(400).type("text")
        .send("No Course Found!");
    } else {
      let ratings = await db.all(SQL.GET_REVIEWS, [courseWithSpace]);
      await db.close();
      if (ratings.length === 0) {
        res.status(400).type("text")
          .send("No Rating Found!");
      } else {
        res.type("json").send({ratings: ratings});
      }
    }
  } catch (err) {
    res.status(500).type("text")
      .send("An error occurred on the server. Try again later.");
  }
});

app.post("/lurika/user/login", async function(req, res) {
  let username = req.body.username;
  let password = req.body.password;
  let save = req.body.save;
  try {
    if (!username || !password) {
      res.status(400).type("text")
        .send("Missing username or password.");
    } else {
      let userInfo = await getUserInfo(username);
      if (!userInfo) {
        res.status(400).type("text")
          .send("No such username exists.");
      } else if (userInfo.password !== password) {
        res.status(400).type("text")
          .send("Incorrect password.");
      } else {
        delete userInfo.password;
        if (save) {
          res.cookie("username", username, {expires: new Date("December 31, 9999")});
        } else {
          res.cookie("username", username);
        }
        res.type("json").send({userInfo});
      }
    }
  } catch (err) {
    res.status(500).type("text")
      .send("An error occurred on the server. Try again later.");
  }
});

async function getUserInfo(username) {
  let db = await getDBConnection();
  let userInfo = await db.get(SQL.GET_USER_INFO, [username]);
  await db.close();
  return userInfo;
}

app.get("/lurika/user/course", async function(req, res) {
  try {
    let username = req.cookies.username;
    if (!username) {
      res.status(400).type("text")
        .send("Please login first.");
    } else {
      let db = await getDBConnection();
      let CourseInfo = await db.get(SQL.GET_USER_COURSE_INFO, [username]);
      await db.close();
      if (!CourseInfo) {
        res.status(400).type("text")
          .send("No such username exists.");
      } else {
        let userCourseInfo = parseUserInfo(CourseInfo);
        delete userCourseInfo.username;
        res.type("json").send({register: userCourseInfo.registered, past: userCourseInfo.past});
      }
    }
  } catch (err) {
    res.status(500).type("text")
      .send("An error occurred on the server. Try again later.");
  }
});

app.post("/lurika/register", async function(req, res) {
  let cart = req.body.register;
  let drop = req.body.drop;
  let username = req.cookies.username;
  let date = new Date().toLocaleString("en-US");
  try {
    if (!username) {
      res.status(400).type("text")
        .send("You must logged in to register.");
    } else if (cart.length === 0 && drop.length === 0) {
      res.status(400).type("text")
        .send("No changes made.");
    } else {
      let db = await getDBConnection();
      let code = generateTransactionCode();
      let results = await processHelper(drop, cart, db, username, date);
      await db.close();
      res.type("json").send({"results": results, "transaction-code": code});
    }
  } catch (err) {
    res.status(500).type("text")
      .send("An error occurred on the server. Try again later.");
  }
});

app.get("/lurika/user/history", async function(req, res) {
  let username = req.cookies.username;
  try {
    if (!username) {
      res.status(400).type("text")
        .send("You must be logged in to see transaction history.");
    } else {
      let db = await getDBConnection();
      let rows = await db.all(SQL.GET_TRANSACTION_HISTORY, [username]);
      await db.close();
      for (let row of rows) {
        if (row.transactions) {
          row.transactions = JSON.parse(row.transactions);
        } else {
          row.transactions = [];
        }
      }
      res.type("json").send(rows);
    }
  } catch (err) {
    res.status(500).type("text")
      .send("An error occurred on the server. Try again later.");
  }
});

async function processHelper(drop, cart, db, username, date) {
  let dropResults = [];
  let registerResults = [];
  if (drop.length !== 0) {
    dropResults = await processDrops(db, username, drop, date);
  }
  if (cart.length !== 0) {
    registerResults = await processRegistrations(db, username, cart, date);
  }
  let results = [...dropResults, ...registerResults];
  return results;
}

async function processDrops(db, username, dropList, date) {
  let results = [];
  for (let dropCourse of dropList) {
    let isRegistered = await db.get(SQL.CHECK_ALREADY_REGISTERED, [username, dropCourse]);
    if (!isRegistered) {
      results.push(fail(dropCourse, `You are not registered for ${dropCourse}`));
    } else {
      await db.run(SQL.DELETE_REGISTERED_COURSE, [username, dropCourse]);
      results.push({course: dropCourse, status: "Success", action: "Dropped"});
    }
  }
  await addTransactionTable(db, results, username, date);
  return results;
}

async function addTransactionTable(db, results, username, date) {
  for (let result of results) {
    if (result.status === "Success") {
      await db.run(SQL.INSERT_TRANSACTION_TABLE, [username, result.course, result.action, date]);
    }
  }
}

async function processRegistrations(db, username, cartList, date) {
  let results = [];
  let pastCourses = await db.all(SQL.GET_PAST_COURSES, [username]);
  let pastList = pastCourses.map(past => past.pastCourse);
  let mySchedule = await db.all(SQL.GET_MY_SCHEDULE, [username]);

  for (let course of cartList) {
    let result = await validateAndRegister(db, username, course, pastList, mySchedule);
    results.push(result);
  }
  await addTransactionTable(db, results, username, date);
  return results;
}

async function validateAndRegister(db, username, course, pastList, mySchedule) {
  if (pastList.includes(course)) {
    return fail(course, `Already taken ${course}`);
  }
  let isRegistered = await db.get(SQL.CHECK_ALREADY_REGISTERED, [username, course]);
  if (isRegistered) {
    return fail(course, `Already registered ${course}`);
  }
  let missingPrqss = await getMissingPrereqs(db, course, pastList);
  if (missingPrqss.length !== 0) {
    return fail(course, `Missing prerequisites: ${missingPrqss.join(", ")} for ${course}`);
  }
  let conflicts = await getTimeConflicts(db, course, mySchedule);
  if (conflicts.length !== 0) {
    return fail(course, `Time conflict with ${conflicts.join(", ")}`);
  }

  await db.run(SQL.INSERT_REGISTRATION, [username, course]);
  let newCourseInfo = await db.get(SQL.GET_COURSE_IN_CART_TIME, [course]);
  if (newCourseInfo) {
    mySchedule.push({
      "course_num": course,
      "start_time": newCourseInfo.start_time,
      "end_time": newCourseInfo.end_time,
      "weekdays": newCourseInfo.weekdays
    });
  }
  return {course: course, status: "Success", action: "Registered"};
}

function fail(course, reason) {
  return {
    course: course,
    status: "Failed",
    reason: reason
  };
}

async function getMissingPrereqs(db, course, pastList) {
  let prqss = await db.all(SQL.GET_PREREQUISITES, [course]);
  let missing = [];
  for (let prqs of prqss) {
    if (!pastList.includes(prqs.pre_course_num)) {
      missing.push(prqs.pre_course_num);
    }
  }
  return missing;
}

async function getTimeConflicts(db, course, mySchedule) {
  let courseInCart = await db.get(SQL.GET_COURSE_IN_CART_TIME, [course]);
  let newDays = JSON.parse(courseInCart.weekdays);
  let conflicts = [];

  for (let reg of mySchedule) {
    let regDays = JSON.parse(reg.weekdays);
    let isOverlap = newDays.some(day => regDays.includes(day));
    if (isOverlap &&
        courseInCart.start_time < reg.end_time &&
        courseInCart.end_time > reg.start_time) {
      conflicts.push(reg.course_num);
    }
  }
  return conflicts;
}

function generateTransactionCode() {
  let chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function parseCourses(course) {
  course.weekday = JSON.parse(course.weekday);
  course.prerequisite = JSON.parse(course.prerequisite);
  course.general = JSON.parse(course.general);
  return course;
}

function parseUserInfo(userCourseInfo) {
  let registered = JSON.parse(userCourseInfo.registered);
  let past = JSON.parse(userCourseInfo.past);
  if (!registered[0]) {
    userCourseInfo.registered = [];
  } else {
    userCourseInfo.registered = registered;
  }
  if (!past[0] || !past[0].course) {
    userCourseInfo.past = [];
  } else {
    userCourseInfo.past = past;
  }
  return userCourseInfo;
}

async function getDBConnection() {
  const db = await sqlite.open({
    filename: "course.db",
    driver: sqlite3.Database
  });
  return db;
}

app.use(express.static("public"));
const PORT = process.env.PORT || 8000;
app.listen(PORT);
