"use strict";

const express = require("express");
const app = express();
const multer = require("multer");
const sqlite3 = require("sqlite3");
const sqlite = require("sqlite");
const cookie = require("cookie-parser");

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
	let variables = [];
	// learned json_array from google AI overview
	let baseQuery =`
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
				WHERE true`;
		//TODO add endpoint query param for weekday and time and general education
		//TODO databse add start time and endtime foreach course
		//TODO searbar placholder example change client side
		//TODO seperate it into helperfunction
		// endpoint example /lurika/courses?course-code=CSE&credit=CSE&weekday=Mon-Fri&general=Nsc-RSn&?start=900&end=1020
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
		baseQuery += ` AND W.weekday IN (${placeholders})`;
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
		baseQuery += ` AND G.gen_edu IN (${placeholders})`;
	}
	if (start) {
		baseQuery += " AND C.start_time >= ?";
		variables.push(start);
	}
	if (end) {
		baseQuery += " AND C.end_time <= ?";
		variables.push(end);
	}
	baseQuery += " GROUP BY C.course_num ORDER BY C.course_num;"
	try {
		let db = await getDBConnection();
		courses = await db.all(baseQuery, variables);
		for (let course in courses) {
			course = parseCourses(courses);
		}
		await db.close();
		if (parsedCourses.length === 0) {
			res.type("text").send("No Course Found!");
		} else {
			res.type("json").send({ "courses": courses });
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

app.get("/lurika/detail/:course", async function(req,res) {
	let course = req.params.course;
	let courseWithSpace = course.replace(/([A-Z])([0-9])/g, "$1 $2");
	let getInfo =`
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
		GROUP BY C.course_num;`;
	let getRating =`
		SELECT
			ROUND(AVG(rating), 1) AS overall,
			ROUND(AVG(entertainment), 1) AS entertainment,
			ROUND(AVG(difficulty), 1) AS difficulty,
			ROUND(AVG(usefulness), 1) AS usefulness,
			ROUND(AVG(time_commitment), 1) AS time,
			ROUND(AVG(would_take_again), 1) * 100 AS again
		FROM Ratings
		WHERE course_num = ?
		GROUP BY course_num;`;
	try {
		let db = await getDBConnection();
		let info = await db.get(getInfo, [courseWithSpace]);
		let parsedInfo = parseCourses(info);
		if (!info || !course) {
			await db.close();
			res.status(400).type("text").send("No Course detail Found!");
		} else {
			let ratings = await db.get(getRating, [courseWithSpace]);
			await db.close();
			if (!ratings) {
				res.status(400).type("text").send("No Rating Found!");
			} else {
				res.type("json").send({ "general_information": parsedInfo, "rating": ratings });
			}
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

//TODOexample endpoint: localhost:8000/lurika/rating/CSE154
app.get("/lurika/rating/:course", async function(req,res) {
	let course = req.params.course;
	let courseExistQuery = "SELECT * FROM Courses WHERE course_num = ?"
	let getRating =`
				SELECT
					anonymous_name AS name,
					review,
					date,
					rating,
					entertainment,
					difficulty,
					usefulness,
					time_commitment AS time,
					would_take_again AS again
				FROM Ratings
				WHERE course_num = ?
				ORDER BY date DESC;`;
	try {
		let db = await getDBConnection();
		let courseWithSpace = course.replace(/([A-Z])([0-9])/g, "$1 $2");
		let courseValid = await db.get(courseExistQuery, [courseWithSpace])
		if (!courseValid || !course) {
			await db.close();
			res.status(400).type("text").send("No Course Found!");
		} else {
			let ratings = await db.all(getRating, [courseWithSpace]);
			await db.close();
			if (ratings.length === 0) {
				res.type("text").send("No Rating Found!");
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

	let getUserInfo = `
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
		WHERE U.username = ?;
	`;
	try {
		if (!username || !password) {
			res.status(400).type("text").send("Missing username or password.");
		} else {
			let db = await getDBConnection();
			let userInfo = await db.get(getUserInfo, [username]);
			await db.close();
			if (!userInfo.username) {
				res.status(400).type("text").send("No such username exists");
			} else if (userInfo.password !== password) {
					res.status(400).type("text").send("Incorrect password");
			} else {
				delete userInfo.password;
				let parsedUserInfo = parseUserInfo(userInfo);
				res.type("json").send({ parsedUserInfo });
				// TODO idk what this is help
				if (save) {
					res.cookie("username", username, {expires: new Date("December 31, 9999")});
				} else {
					res.cookie("username", username);
				}
			}
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

app.post("/lurika/register", async function(req,res) {
	let register = req.body.register;
	let drop = req.body.drop;
	// TODO check if the user can register or not
	// 1) check if user is login
	// 2) check if user fulfill all prerequisites
	// 3) check if time conflicts
	// 4) make a

	try {
		let db = await getDBConnection();
		let previouslyRegistered = await db("SQL STUFF");
		if (!register || !drop) {
			res.status(400).type("text").send("No changes are made.");
		}
		if(register & !existing) {
      // insert into the table
    }

		if(drop & existing) {
      // delete from the table
    }

		let registered = await db("SQL STUFF");
		await db.close();
		if (registered.length === 0) {
			res.type("text").send("No Changes Done!");
		} else {
			res.json({ "registered": registered });
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}

})

function parseCourses(course) {
	course.weekday = JSON.parse(course.weekday);
	course.prerequisite = JSON.parse(course.prerequisite);
	course.general = JSON.parse(course.general);
	return course;
}

function parseUserInfo(userInfo) {
	userInfo.registered = JSON.parse(userInfo.registered);
	userInfo.past = JSON.parse(userInfo.past);
	return userInfo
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