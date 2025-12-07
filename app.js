"use strict";

const express = require("express");
const app = express();
const multer = require("multer");
const sqlite3 = require("sqlite3");
const sqlite = require("sqlite");
const cookie = require("cookie-parser");

// learned json_array from google AI overview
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
      U.username AS username,
      U.preferred_name AS prefername,
      U.password AS password,
      json_group_array(DISTINCT R.course_num) AS registered,
      json_group_array(
        DISTINCT json_object('course', P.course_num, 'quarter', P.quarter)
      ) AS past
    FROM Users U
      LEFT JOIN RegisteredCourses R ON U.username = R.username
      LEFT JOIN PastCourses P ON U.username = P.username
    WHERE U.username = ?;`,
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
  INSERT_REGISTRATION: "INSERT INTO RegisteredCourses (username, course_num) VALUES (?, ?)"
};

app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(multer().none());
app.use(cookie());

app.get("/lurika/courses", async function(req,res) {
	let search = req.query.search || "";
	let weekday = req.query.weekday || "Mon-Tue-Wed-Thu-Fri";
  let generalEducation = req.query.general || "A&H-C-DIV-I&S-NSc-RSN-SSc-W";
  let start = req.query.start || 480;
	let end = req.query.end || 1080;
	let courses;
	let baseQueryAndParams = buildSearchQuery(search, weekday, generalEducation, start, end);
	let baseQuery = baseQueryAndParams[0];
	let params = baseQueryAndParams[1];

	try {
		let db = await getDBConnection();
		courses = await db.all(baseQuery, params);
		let parsedCourses = courses.map(course => parseCourses(course));
		await db.close();
		if (parsedCourses.length === 0) {
			res.status(400).type("text").send("No Course Found!");
		} else {
			res.type("json").send({ "courses": parsedCourses });
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

app.get("/lurika/courses/:search", async function(req,res) {
	let search = req.params.search;
	let baseQuery = SQL.SEARCH_COURSES_BASE;
	let variables = [];
	if (search) {
		baseQuery += " AND (C.course_num LIKE ? OR C.course_name LIKE ?)"
		variables.push(`${search}%`);
		variables.push(`%${search}%`);
	}
	baseQuery += " GROUP BY C.course_num ORDER BY C.course_num;";
	try {
		let db = await getDBConnection();
		let courses = await db.all(baseQuery, variables);
		let parsedCourses = courses.map(course => parseCourses(course));
		await db.close();
		if (parsedCourses.length === 0) {
			res.status(400).type("text").send("No Course Found!");
		} else {
			res.type("json").send({ "courses": parsedCourses });
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

app.get("/lurika/detail/:course", async function(req,res) {
	let course = req.params.course;
	let courseWithSpace = course.replace(/([A-Z])([0-9])/g, "$1 $2");
	try {
		let db = await getDBConnection();
		let info = await db.get(SQL.GET_COURSE_DETAIL, [courseWithSpace]);
		let parsedInfo = parseCourses(info);
		if (!info || !course) {
			await db.close();
			res.status(404).type("text").send("No such class exists.");
		} else {
			let ratings = await db.get(SQL.GET_COURSE_RATINGS_AVG, [courseWithSpace]);
			await db.close();
			if (!ratings) {
				res.type("json").send({ "information": parsedInfo, "rating": null });
			} else {
				res.type("json").send({ "information": parsedInfo, "rating": ratings });;
			}
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

//TODO change APIDOC based on this app.js
//TODO searbar placholder example change client side
//TODOendpoint example /lurika/courses?search=CSE&weekday=Mon-Fri&general=Nsc-RSn&?start=900&end=1020
app.get("/lurika/courses", async function(req,res) {
	let search = req.query.search || "";
	let weekday = req.query.weekday || "Mon-Tue-Wed-Thu-Fri";
  let generalEducation = req.query.general || "A&H-C-DIV-I&S-NSc-RSN-SSc-W";
  let start = req.query.start || 480;
	let end = req.query.end || 1080;
	let courses;
	let baseQueryAndParams = buildSearchQuery(search, weekday, generalEducation, start, end);
	let baseQuery = baseQueryAndParams[0];
	let params = baseQueryAndParams[1];

	try {
		let db = await getDBConnection();
		courses = await db.all(baseQuery, params);
		let parsedCourses = courses.map(course => parseCourses(course));
		await db.close();
		if (parsedCourses.length === 0) {
			res.status(400).type("text").send("No Course Found!");
		} else {
			res.type("json").send({ "courses": parsedCourses });
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

app.get("/lurika/detail/:course", async function(req,res) {
	let course = req.params.course;
	let courseWithSpace = course.replace(/([A-Z])([0-9])/g, "$1 $2");
	try {
		let db = await getDBConnection();
		let info = await db.get(SQL.GET_COURSE_DETAIL, [courseWithSpace]);
		let parsedInfo = parseCourses(info);
		if (!info || !course) {
			await db.close();
			res.status(404).type("text").send("No Course detail Found!");
		} else {
			let ratings = await db.get(SQL.GET_COURSE_RATINGS_AVG, [courseWithSpace]);
			await db.close();
			if (!ratings) {
				res.type("json").send({ "general_information": parsedInfo, "average_rating": null });
			} else {
				res.type("json").send({ "general_information": parsedInfo, "average_rating": ratings });;
			}
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

//TODOexample endpoint: localhost:8000/lurika/rating/CSE154
app.get("/lurika/rating/:course", async function(req,res) {
	let course = req.params.course;
	try {
		let db = await getDBConnection();
		let courseWithSpace = course.replace(/([A-Z])([0-9])/g, "$1 $2");
		let courseValid = await db.get(SQL.CHECK_COURSE_EXISTS, [courseWithSpace])
		if (!courseValid || !course) {
			await db.close();
			res.status(400).type("text").send("No Course Found!");
		} else {
			let ratings = await db.all(SQL.GET_REVIEWS, [courseWithSpace]);
			await db.close();
			if (ratings.length === 0) {
  			res.status(400).type("text").send("No Rating Found!");
			} else {
				res.type("json").send({ "ratings": ratings });
			}
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

app.post("/lurika/user", async function(req,res) {
	let username = req.body.username;
	let password = req.body.password;
	let save = req.body.save;
	try {
		if (!username || !password) {
			res.status(400).type("text").send("Missing username or password.");
		} else {
			let db = await getDBConnection();
			let userInfo = await db.get(SQL.GET_USER_INFO, [username]);
			await db.close();
			if (!userInfo.username || !userInfo) {
				res.status(400).type("text").send("No such username exists.");
			} else if (userInfo.password !== password) {
				res.status(400).type("text").send("Incorrect password.");
			} else {
				delete userInfo.password;
				let parsedUserInfo = parseUserInfo(userInfo);
				if (save) {
					res.cookie("username", username, { expires: new Date("December 31, 9999") });
				} else {
					res.cookie("username", username);
				}
				res.type("json").send({ parsedUserInfo });
			}
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

//TODO cart should be an array of course_num in cart that you want to register
//TODO drop should be an array of course_num that we want to drop from registered courses
//TODO client side we can't put things in cart if we already have it in cart or alreadyregistered
app.post("/lurika/register", async function(req,res) {
	let cart = req.body.register;
	let drop = req.body.drop;
	let username = req.cookies.username;

	try {
		if (!username) {
   		res.status(400).type("text").send("You must be logged in to register.");
  	} else if (cart.length === 0 && drop.length === 0) {
			res.status(400).type("text").send("No changes made.");
		} else {
			let db = await getDBConnection();
			let dropResults = [];
    	let registerResults = [];
			if (drop.length !== 0) {
				dropResults = await processDrops(db, username, drop);
			}
			if (cart.length !== 0) {
				registerResults = await processRegistrations(db, username, cart);
			}
			await db.close();
			res.type("json").send({ "results": [...dropResults, ...registerResults] });
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

async function processDrops(db, username, dropList) {
  let results = [];
  for (let dropCourse of dropList) {
    await db.run(SQL.DELETE_REGISTERED_COURSE, [username, dropCourse]);
    results.push({ "course": dropCourse, "status": "Success", "action": "Dropped" });
  }
  return results;
}

async function processRegistrations(db, username, cartList) {
  let results = [];
  let pastCourses = await db.all(SQL.GET_PAST_COURSES, [username]);
  let pastList = pastCourses.map(p => p.pastCourse);
  let mySchedule = await db.all(SQL.GET_MY_SCHEDULE, [username]);

  for (let course of cartList) {
    let result = await validateAndRegister(db, username, course, pastList, mySchedule);
    results.push(result);
  }
  return results;
}

async function validateAndRegister(db, username, course, pastList, mySchedule) {
	if (pastList.includes(course)) {
		return fail(course, `Already taken ${course}`)
  }
  let isRegistered = await db.get(SQL.CHECK_ALREADY_REGISTERED, [username, course]);
  if (isRegistered) {
		return fail(course, `Already registered ${course}`)
  }
  let missingPrqss = await getMissingPrereqs(db, course, pastList);
	if (missingPrqss.length !== 0) {
    return fail(course, `Missing prerequisites: ${missingPrqss.join(", ")} for ${course}`)
  }
  let conflicts = await getTimeConflicts(db, course, mySchedule)
  if (conflicts.length !== 0) {
		return fail(course, `Time conflict with ${conflicts.join(", ")}`)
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
  return { "course": course, "status": "Success", "action": "Registered" };
}

function fail(course, reason) {
	return {
      "course": course,
      "status": "Failed",
      "reason": reason
    };
}

async function getMissingPrereqs(db, course, pastList) {
  let prqss = await db.all(SQL.GET_PREREQUISITES, [course]);
  let missing = [];
  for (let prqs of prqss) {
    if (!pastList.includes(prqs.pre_course_num)) missing.push(prqs.pre_course_num);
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
    if (isOverlap && courseInCart.start_time < reg.end_time && courseInCart.end_time > reg.start_time) {
      conflicts.push(reg.course_num);
    }
  }
  return conflicts;
}

function buildSearchQuery(search, weekday, generalEducation, start, end) {
	let baseQuery = SQL.SEARCH_COURSES_BASE;
	let variables = [];
	if (search) {
		baseQuery += " AND (C.course_num LIKE ? OR C.course_name LIKE ?)"
		variables.push(`${search}%`);
		variables.push(`%${search}%`);
	}
	if (weekday) {
		let weekdays = weekday.split("-");
		let placeholders = "";
		for (let i = 0; i < weekdays.length; i++) {
			variables.push(weekdays[i]);
			placeholders += "?";
			if (i < weekdays.length - 1) {
				placeholders += ",";
			}
		}
		baseQuery += ` AND EXISTS (
      SELECT 1 FROM Weekday W2
      WHERE W2.course_num = C.course_num
      AND W2.weekday IN (${placeholders})
    )`;
	}
	if (generalEducation) {
		let generalEducations = generalEducation.split("-");
		let placeholders = "";
		for (let i = 0; i < generalEducations.length; i++) {
			variables.push(generalEducations[i]);
			placeholders += "?";
			if (i < generalEducations.length - 1) {
				placeholders += ",";
			}
		}
		baseQuery += ` AND EXISTS (
      SELECT * FROM GeneralEducation G2
      WHERE G2.course_num = C.course_num
      AND G2.gen_edu IN (${placeholders})
    )`;
	}
	if (start) {
		baseQuery += " AND C.start_time >= ?";
		variables.push(start);
	}
	if (end) {
		baseQuery += " AND C.end_time <= ?";
		variables.push(end);
	}
	baseQuery += " GROUP BY C.course_num ORDER BY C.course_num;";
	return [baseQuery, variables];
}

function parseCourses(course) {
	course.weekday = JSON.parse(course.weekday);
	course.prerequisite = JSON.parse(course.prerequisite);
	course.general = JSON.parse(course.general);
	return course;
}

function parseUserInfo(userInfo) {
	userInfo.registered = JSON.parse(userInfo.registered);
	userInfo.past = JSON.parse(userInfo.past);
	return userInfo;
}

/**
 * Establishes a database connection to the database and returns the database object.
 * Any errors that occur should be caught in the function that calls this one.
 * @returns {sqlite3.Database} - The database object for the connection.
 */
async function getDBConnection() {
    const db = await sqlite.open({
        filename: 'course.db', // replace this with your db file name NOT table name
        driver: sqlite3.Database
    });

    return db;
}

app.use(express.static("public"));
const PORT = process.env.PORT || 8000;
app.listen(PORT);