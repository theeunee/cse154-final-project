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
	let search = req.query.search;

	try {
		let db = await getDBConnection();
		if (!search) {
			let courses = await db.all("SELECT course_num, course_name, credit, location, time FROM Courses");
			let weeday = await db.get("SELECT weekday FROM Weekday"); // {}
			// - course_num
			// - course_name
			// - credit
			// - location
			// - time
			// - weekday from the Weekday table
			// - prerequisite from the Prerequisite table
			// - gen_edu from the GeneralEducation table
			// - average_rating calculated from the Ratings table
		} else {
			let courses = await db.all("SQL STUFF");
			// - course_num
			// - course_name
			// - credit
			// - location
			// - time
			// - weekday from the Weekday table
			// - prerequisite from the Prerequisite table
			// - gen_edu from the GeneralEducation table
			// - average_rating calculated from the Ratings table
		}
		await db.close();
		if (courses.length === 0) {
			res.type("text").send("No Course Found!");
		} else {
			res.json({ "courses": courses });
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

app.get("/lurika/detail/:course", async function(req,res) {
	let course = req.params.course;

	if (course !== course) { // SQL Stuff
		res.status(400).type("text").send("No Course Found!");
	}

	try {
		let db = await getDBConnection();
		let courses = await db("SQL STUFF");
		let info = {
		// 	- course_num
		// 	- course_name
		// 	- credit
		// 	- professor
		// 	- description
		// 	- location
		// 	- time
		// 	- weekday from the Weekday table
		// 	- prerequisite from the Prerequisite table
		// 	- gen_edu from the GeneralEducation table
		}
		let ratings = {
			// - average_rating calculated from the Ratings table
			// - average_entertainment calculated from the Ratings table
			// - average_usefulness calculated from the Ratings table
			// - average_time_commitment calculated from the Ratings table
			// - average_would_take_again calculated from the Ratings table
		}
		await db.close();
		res.json({ "general_information": info, "rating": ratings });
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

app.get("/lurika/rating/:course", async function(req,res) {
	let course = req.params.course;

	if (course !== course) {
		res.status(400).type("text").send("No Course Found!");
	}

	try {
		let db = await getDBConnection();
		let ratings = await db("SQL STUFF");
			// - anonymous_name
			// - review
			// - date
			// - rating
			// - entertainment
			// - difficulty
			// - usefulness
			// - time_commitment
			// - would_take_again
			// - do we want to add major and grade?
		await db.close();
		if (ratings.length === 0) {
			res.type("text").send("No Rating Found!");
		} else {
			res.json({ "ratings": ratings });
		}
	} catch(err) {
		res.status(500).type("text").send("An error occurred on the server. Try again later.");
	}
})

app.post("/lurika/user", function(req,res) {
	let username = req.body.username;
	let password = req.body.password;
	let save = req.body.save;

  	if (!username || !password) {
		  res.status(400).type("text").send("Missing username or password.");
  	}

	if (username !== username) {
		res.status(400).type("text").send("No such username exists");
	} else if (password !== password) {
		res.status(400).type("text").send("Incorrect password");
  }

	if (save) {
		res.cookie("username", username, {expires: new Date("December 31, 9999")});
	} else {
		res.cookie("username", username);
	}
})

app.post("/lurika/register", async function(req,res) {
	let register = req.body.register;
	let drop = req.body.drop;

  	if (!register || !drop) {
		res.status(400).type("text").send("No changes are made.");
  	}

	try {
		let db = await getDBConnection();
		let previouslyRegistered = await db("SQL STUFF");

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

/**
 * Establishes a database connection to the database and returns the database object.
 * Any errors that occur should be caught in the function that calls this one.
 * @returns {sqlite3.Database} - The database object for the connection.
 */
async function getDBConnection() {
    const db = await sqlite.open({
        filename: 'cse154roster.db', // replace this with your db file name NOT table name
        driver: sqlite3.Database
    });

    return db;
}


app.use(express.static("public"));
const PORT = process.env.PORT || 8000;
app.listen(PORT);