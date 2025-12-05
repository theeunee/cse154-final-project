"use strict";

let guessedTruth = new Set();
let guessedLie = new Set();
let totalRounds = 0;
let totalCorrect = 0;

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


app.use(express.static("public"));
const PORT = process.env.PORT || 8000;
app.listen(PORT);