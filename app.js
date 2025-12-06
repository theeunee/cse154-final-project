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

//TODO change APIDOC based on this app.js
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
		let parsedCourses = courses.map(c => parseCourses(c));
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
			res.status(404).type("text").send("No Course detail Found!");
		} else {
			let ratings = await db.get(getRating, [courseWithSpace]);
			await db.close();
			if (!ratings) {
				res.type("json").send({ "general_information": parsedInfo, "average_rating": null })
			} else {
				res.type("json").send({ "general_information": parsedInfo, "average_rating": ratings });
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

//TODO cart should be an array of course_num in cart that you want to register
//TODO drop should be an array of course_num that we want to drop from registered courses
//TODO client side we can't put things in cart if we already have it in cart or alreadyregistered
	// TODO check if the user can register or not
	// 1) check if user is login オッケー
	// 2) check if user fulfill all prerequisites
	// 3) check if time conflicts
	// 4) make a
app.post("/lurika/register", async function(req,res) {
	let cart = req.body.register;
	let drop = req.body.drop;
	let username = req.cookies.username;
	let results = [];

	try {
		if (!username) {
   		res.status(400).type("text").send("You must be logged in to register.");
  	} else if (cart.length === 0 && drop.length === 0) {
			res.status(400).type("text").send("No changes made.");
		} else {
			let db = await getDBConnection();
			if (drop.length !== 0) {
				for (let dropCourse of drop) {
					let deleteQuery = "DELETE FROM RegisteredCourses WHERE username = ? AND course_num = ?";
					await db.run(deleteQuery, [username, dropCourse]);
					results.push({ "course": dropCourse, status: "Success", action: "Dropped" });
				}
			}
			if (cart.length !== 0) {
				// get Past courses
				let getPastCourses = "SELECT course_num AS pastCourse FROM PastCourses WHERE username = ?";
				let pastCourses = await db.all(getPastCourses, [username]);
				let pastList = pastCourses.map(p => p.pastCourse);

				// get the schedule of registered courses
				let myScheduleQuery = `
						SELECT
							R.course_num,
							C.start_time,
							C.end_time,
							json_group_array(W.weekday) as weekdays
						FROM RegisteredCourses R
						JOIN Courses C ON R.course_num = C.course_num
						JOIN Weekday W ON C.course_num = W.course_num
						WHERE R.username = ?
						GROUP BY R.course_num`;
				let mySchedule = await db.all(myScheduleQuery, [username]);
				// check things in cart one at a time
				let failReason = null
				for (let course of cart) {
					let canProceed = true;

					// 1) check if already registered
					let checkReg = "SELECT * FROM RegisteredCourses WHERE username = ? AND course_num = ?";
					let isRegistered = await db.get(checkReg, [username, course]);
					if (isRegistered) {
						canProceed = false;
						failReason = `Already registered ${course}`;
          }

					// 2) check prerequisite
					if (canProceed) {
						let getPrqs = "SELECT pre_course_num FROM Prerequisite WHERE course_num = ?";
						let prqss = await db.all(getPrqs, [course]);
						let missing = prqss.find(prqs => !pastList.includes(prqs.pre_course_num));
						if (missing) {
              canProceed = false;
              failReason = `Missing prerequisite: ${missing.pre_course_num} for ${course}`;
            }
					}

					// 3) check time conflict
					if (canProceed) {
						let getCourseInCartTime = `
							SELECT C.start_time, C.end_time, json_group_array(W.weekday) as weekdays
							FROM Courses C
							JOIN Weekday W ON C.course_num = W.course_num
							WHERE C.course_num = ?
							GROUP BY C.course_num
							`;
						let courseInCart = await db.get(getCourseInCartTime, [course]);

						let courseInCartDays = JSON.parse(courseInCart.weekdays);
						//check with your own schedule
						let conflict = null;
						for (let registeredCourse of mySchedule) {
							if (conflict === null) {
								let myScheduleWeekdays = JSON.parse(registeredCourse.weekdays);
								let isDayOverlap = courseInCartDays.some(day => myScheduleWeekdays.includes(day));
								if (isDayOverlap) {
									if (courseInCart.start_time < registeredCourse.end_time && courseInCart.end_time > registeredCourse.start_time) {
										conflict = registeredCourse;
									}
								}
							}
						}
						if (conflict) {
							canProceed = false;
							failReason = `Time conflict with ${conflict.course_num}`;
						}
					}

					// All requirments fullfilled → register
					if (canProceed) {
						let register = "INSERT INTO RegisteredCourses (username, course_num) VALUES (?, ?)";
						await db.run(register, [username, course])
						results.push({ course: course, status: "Success", action: "Registered" });
					} else {
						results.push({ "course": course, status: "Failed", "reason": failReason });
					}
				}
			}
			await db.close();
			res.type("json").send({ "results": results });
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