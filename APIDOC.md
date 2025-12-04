# University of Lurika API Documentation
This API provides access to user (student) information, class details, and class ratings for the
University of Lurika. All endpoints return data in JSON format and use GET requests.
If you submit an invalid request, the server will return an HTTP error code of 400. For any other
errors that are independent of any client input, the server will return an error code of 500 with
the plain text message: `An error occurred on the server. Try again later.`


## Endpoint 1: Class information
**Request Format:** `/lurika/courses`

**Query Parameter:** `search` (optional)

**Request Type:** `GET`

**Returned Data Formate:** JSON

**Descrition 1:** If the `search` parameter is not included in the request, returns all the courses
in ascending order of `course_num`. Each course contains the following information:
- `course_num`, `course_name`, `credit`, `location` and `time` from the `Courses` table
- `weekday` from the `Weekday` table
- `prerequisite` from the `Prerequisite` table
- `gen_edu` from the `GeneralEducation` table
- `average_rating` calculated from the Ratings table

**Example Request 1:** `/lurika/courses`

**Example Output 1:** (abbreviated)
```json
{
  "courses": [
    {
      "course_num": "BIOL 220",
      "course_name": "Introductory Biology",
      "credit": 5,
      "location": "GUG 220",
      "time": "11:30~12:20",
      "weekday": ["MON","TUE","WED","THU","FRI"],
      "prerequisite": ["BIOL 200"],
      "gen_edu": ["Nsc"],
      "average_rating": 3.2
    },
    {
      "course_num": "CSE 154",
      "course_name": "Web Programming",
      "credit": 5,
      "location": "GWN 201",
      "time": "15:30~16:50",
      "weekday": ["MON","WED"],
      "prerequisite": ["CSE 123"],
      "gen_edu": null,
      "average_rating": 4.6
    }
  ]
  ...
}
```

**Description 2:** If the `search` parameter is included in the request, returns all the courses
matching the term passed in the `search` query parameter in the same format above. A "match" would
be any course that has the search term in any position of either `course_num` or `course_name`

**Example Request 2:** /lurika/courses?search=intro

**Example Response:**
```json
{
  "courses": [
    {
      "course_num": "BIOL 220",
      "course_name": "Introductory Biology",
      "credit": 5,
      "location": "GUG 220",
      "time": "11:30~12:20",
      "weekday": ["MON","TUE","WED","THU","FRI"],
      "prerequisite": ["BIOL 200"],
      "gen_edu": ["Nsc"],
      "average_rating": 3.2
    },
    {
      "course_num": "CSE 416",
      "course_name": "Introduction to Machine Learning",
      "credit": 4,
      "location": "CSE2 G20",
      "time": "15:30~16:20",
      "weekday": ["WED"],
      "prerequisite": ["CSE 123", "STAT 390"],
      "gen_edu": ["Nsc"],
      "average_rating": 4.1
    },

  ]
  ...
}
```

**Error Handling:**
If the class does not exist, the server responds with 400 error code
with the following message: `No such class exists.`



## Endpoint 2: Course Detail
**Request Format:** `/lurika/detail/:course`

**Body Parameters:** none

**Request Type:** `GET`

**Returned Data Formate:** JSON

**Description:** Returns specific class information based on the class name. There are two fields:
`general_information`, and `rating`. `general_information` field includes:
- `course_num`, `course_name`, `credit`, `location` and `time` from the `Courses` table
- `weekday` from the `Weekday` table
- `prerequisite` from the `Prerequisite` table
- `gen_edu` from the `GeneralEducation` table

`rating` field json includes data calculated from the Ratings table:
- `average_rating`: AVG(rating)
- `average_entertainment`: AVG(entertainment)
- `average_usefulness`: AVG(usefulness)
- `average_time_commitment`: AVG(time_commitment)

**Example Request:** /lurika/detail/CSE154

**Example Response:**
```json
{
  "general-information": {
    "course_num": "CSE 154",
    "course_name": "Web Programming",
    "credit": 5,
    "professor": "Tal Wolman",
    "description": "This is a fun class for web programming.",
    "location": "GWN 201",
    "time": "15:30~16:50",
    "weekday": ["MON","WED"],
    "prerequisite": ["CSE 123"],
    "gen_edu": null,
  },
  "rating": {
    "average_rating": 4.6,
    "average_entertainment": 4.8,
    "average_usefulness": 3.3,
    "average_time_commitment": 4.6,
    "average_would_take_again": 0.6
  }
}
```

**Error Handling:**
If the class does not exist, the server responds with 400 error code
with the following message: `No such class exists.`



## Endpoint 3: Class rating
**Request Format:** `/lurika/rating/:course`

**Query Parameter:** none

**Request Type:** `GET`

**Returned Data Formate:** JSON

**Description:** Returns all course ratings from the `Ratings` table where the `course` parameter
matches the `course_num` in ascending order of `date`. Each rating includes:
- `anonymous_name`: any name the student chose for themselves (anonymous).
- `review`: a short sentence written by the student.
- `date`: a date the student wrote this review.
- `rating`: an overall rating done by the student out of 5.
- `entertainment`: a rating for entertainment out of 5.
- `diffulty`: a rating for difficulty out of 5.
- `usefulness`: a rating for usefulness out of 5.
- `time_commitment`: a rating for time-commitment out of 5.
- `would_take_again`: a rating for time-commitment out of 5.

**Example Request:** /classInfo/name=CSE154

**Example Response:**
```json
{
  "ratings": [
    {
      "anonymous_name": "I love Lurika",
      "review": "A lot of time commitment, but definitely useful and engaging classwork",
      "date": "2025-11-15",
      "rating": 5,
      "entertainment": 5,
      "difficulty": 4,
      "usefulness": 5,
      "time_commitment": 5,
      "would_take_again": true
    },
    {
      "anonymous_name": "Anonymous Turtle",
      "review": "I did not very much like this class",
      "date": "2025-01-04",
      "rating": 1,
      "entertainment": 0,
      "difficulty": 5,
      "usefulness": 3,
      "time_commitment": 5,
      "would_take_again": false
    },
    {
      "anonymous_name": "Not Rasmus",
      "review": "I want to TA for this class! It was so fun!",
      "date": "2023-06-13",
      "rating": 5,
      "entertainment": 5,
      "difficulty": 2,
      "usefulness": 4,
      "time_commitment": 3,
      "would_take_again": true
    },
  ]
}
```

**Error Handling:**
If the class does not exist, the server responds with 400 error code
with the following message: `No such class exists.`


## Endpoint 4: Get user information
**Request Format:** `/lurika/user`

**Body Parameters:** `username`, `password`, and `save`

**Request Type:** `POST`

**Returned Data Formate:** JSON

**Description:** Returns the following user information:
- `username`, `perferred_name` from the `Users` table
- `cart` from the `Carts` table
- `registered` from the `RegisteredCourses` table
- `past_courses` from the `PastCourses` table
The `username` and the `password` from the body parameter should match the data from the
`Users` table. If the `save` body parameter is true, the login information is saved as a cookie.

**Example Request:** /lurika/user/lucy623

**Example Response:**
```json
{
  "username": "lucy623",
  "preferred_name": "Lucy",
  "cart": [
    "CSE 373",
    "CSE 311",
    "SPC 101"
  ],
  "registered": [
    "CSE 154",
    "AMATH 352",
    "NEUSCI 450"
  ],
  "past_courses": [
    "CSE 121",
    "CSE 122",
    "CSE 123",
    ...
  ]
}
```

**Error Handling:**
If the username does not exist in the data, the server responds with 400 error code with the
following message: `No such username exists.` If any of the body parameters are missing, the server
 also responds with 400 error code with the following message: `Missing username or password`.


## Endpoint 5: Class Registration
**Request Format:** `/lurika/register`

**Body Parameter:** `register`, and `drop`

**Request Type:** `POST`

**Returned Data Formate:** JSON

**Description:** Add new course to the `RegisterdCourses` database and send back and output the
new JSON list of registered courses `course_num` in ascending order. All the courses passed in
the `register` parameter will be registered, and all the courses passed in the `drop` parameter
will be dropped. If the user tries to register for a course that has been registered already, or
drop for a course that does not exist, no changes happen and no error occurs.

**Example Request:** /lurika/register

**Example Response:**
```json
{
  "registered": [
    "AMATH 352",
    "CSE 154",
    "NEUSCI 450"
    "SPEC 101"
  ],
}
```

**Error Handling:**
If the username does not exist, the server responds with 400 error code with the following message:
`No such username exists.` If any of the body parameters are missing, the server also responds
with 400 error code with the following message: `Missing username or course`.