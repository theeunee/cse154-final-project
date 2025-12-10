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

**Descrition 1:** If the `search` parameter is not included in the request, returns all the courses in ascending order of `course_num` (course number). Each course contains the following information:
- `course_num` as course number, `course_name` as course name, `credit`, `location` and `time` from the `Courses` table
- `weekday` from the `Weekday` table
- `prerequisite` from the `Prerequisite` table
- `general` from the `GeneralEducation` table
- `rating` overall rating calculated from the Ratings table

**Example Request 1:** `/lurika/courses`

**Example Output 1:**
```json
{
  "courses": [
    {
      "number": "BIOL 220",
      "name": "Introductory Biology",
      "credit": 5,
      "location": "GUG 220",
      "time": "11:30~12:20",
      "weekday": ["MON","TUE","WED","THU","FRI"],
      "prerequisite": ["BIOL 200"],
      "general": ["Nsc"],
      "rating": 3.2
    },
    {
      "number": "CSE 154",
      "name": "Web Programming",
      "credit": 5,
      "location": "GWN 201",
      "time": "15:30~16:50",
      "weekday": ["MON","WED"],
      "prerequisite": ["CSE 123"],
      "general": null,
      "rating": 4.6
    }
  ]
  ...
}
```

**Description 2:** If the `search` parameter is included in the request, returns all the courses matching the term passed in the `search` query parameter in the same format above. A "match" would
be any course that has the search term in any position of either `course_num` or `course_name`. It will return [null] if no prerequisite exists.

**Example Request 2:** /lurika/courses?search=intro

**Example Response:**
```json
{
  "courses": [
    {
      "number": "BIOL 220",
      "name": "Introductory Biology",
      "credit": 5,
      "location": "GUG 220",
      "time": "11:30~12:20",
      "weekday": ["Mon","Tue","Wed","Thu","Fri"],
      "prerequisite": [null],
      "general": ["Nsc"],
      "rating": 3.2
    },
    {
      "number": "CSE 416",
      "name": "Introduction to Machine Learning",
      "credit": 4,
      "location": "CSE2 G20",
      "time": "15:30~16:20",
      "weekday": ["WED"],
      "prerequisite": ["CSE 123", "STAT 390"],
      "general": ["Nsc"],
      "rating": 4.1
    },
  ]
  ...
}
```

**Error Handling:**
If the class does not exist, the server responds with 400 error code with the following message: `No Course Found!`. For any other errors that are independent of any client input, the server will return an error code of 500 with the message `An error occurred on the server. Try again later.`


## Endpoint 2: Course Detail
**Request Format:** `/lurika/detail/:course`

**Parameters:** `:course` (the course num that you want to get details)

**Request Type:** `GET`

**Returned Data Formate:** JSON

**Description:** Returns specific class information based on the class name. There are two fields: `information`, and `rating`.

#### `information` field includes:
- `number` (string): course number
- `name` (string): course name
- `professor` (string): instructor name
- `description` (string): course description
- `location` (string): classroom location
- `time` (string): meeting time
- `credit` (number): course credit
- `weekday` (string[]): meeting days
- `prerequisite` (string[]): prerequisite course numbers
- `general` (string[]): general education categories

#### `rating` field includes:
- `overall` (number): average overall rating
- `entertainment` (number): average entertainment rating
- `difficulty` (number): average difficulty rating
- `usefulness` (number): average usefulness rating
- `workload` (number): average workload rating
- `again` (number): average "would take again" percentage
- Note: if no ratings exist, the field will return `null`

**Example Request:** /lurika/detail/CSE154

**Example Response:**
```json
{
  "information": {
    "number": "CSE 154",
    "name": "Web Programming",
    "credit": 5,
    "professor": "Tal Wolman",
    "description": "Covers languages, tools, and techniques for developing interactive and dynamic web pages. Topics include page styling, design, and layout; client and server side scripting; web security; and interacting with data sources.",
    "location": "GWN 201",
    "time": "3:30 PM - 4:50 PM",
    "weekday": [
      "Mon",
      "Wed"
    ],
    "prerequisite": [
      "CSE 122"
    ],
    "general": [
      "NSc",
      "RSN"
    ]
  },
  "rating": {
    "overall": 4.3,
    "entertainment": 4.7,
    "difficulty": 4,
    "usefulness": 4.7,
    "workload": 4,
    "again": 70
  }
}
```

**Error Handling:**
If the class does not exist, the server responds with 400 error code with the message `No such class exists.` For any other errors that are independent of any client input, the server will return an error code of 500 with the message `An error occurred on the server. Try again later.`



## Endpoint 3: Class rating
**Request Format:** `/lurika/rating/:course`

**Query Parameter:** none

**Request Type:** `GET`

**Returned Data Formate:** JSON

**Description:** Returns all course ratings from the `Ratings` table where the `course` parameter matches the `course_num` in ascending order of `date`. Each rating includes:
- `name`(string): any name the student chose for themselves (anonymous).
- `review`(string): a short sentence written by the student.
- `date`(string): a date the student wrote this review.
- `rating`(number): an overall rating done by the student out of 5.
- `entertainment`(number): a rating for entertainment out of 5.
- `diffulty`(number): a rating for difficulty out of 5.
- `usefulness`(number): a rating for usefulness out of 5.
- `workload`(number): a rating for time-commitment out of 5.
- `again`(number): 1 indicates students want to retake the class, and 0 indicates they do not.

**Example Request:** /lurika/rating/CSE154

**Example Response:**
```json
{
  "ratings": [
    {
      "name": "I love Lurika",
      "review": "A lot of time commitment, but definitely useful and engaging classwork",
      "date": "2025-11-15 11:00:00",
      "rating": 5,
      "entertainment": 5,
      "difficulty": 4,
      "usefulness": 5,
      "time": 5,
      "again": 1
    },
    {
      "name": "Anonymous Turtle",
      "review": "I did not very much like this class",
      "date": "2025-01-04 15:03:00",
      "rating": 1,
      "entertainment": 0,
      "difficulty": 5,
      "usefulness": 3,
      "workload": 5,
      "again": 1
    },
    {
      "anonymous_name": "Not Rasmus",
      "review": "I want to TA for this class! It was so fun!",
      "date": "2023-06-13 17:24:55",
      "rating": 5,
      "entertainment": 5,
      "difficulty": 2,
      "usefulness": 4,
      "workload": 3,
      "again": 1
    },
  ]
}
```

**Error Handling:**
If the class does not exist, the server responds with 400 error code with the following message: `No Course Found!`. If the class does exist, but has no rating, the server responds with 400 error code with the following message: `No Rating Found!`. For any other errors that are independent of any client input, the server will return an error code of 500 with the message `An error occurred on the server. Try again later.`


## Endpoint 4: login
**Request Format:** `/lurika/user/login`

**Body Parameters:** `username`, `password`, and `save`

**Request Type:** `POST`

**Returned Data Formate:** JSON

**Description:** If the `save` body parameter is true, the login information will be saved as a cookie. If the `username` and the `password` from the body parameter matched the data from the `Users` table, the server returns `username`, `perferred_name` from the `Users` table.

**Example Request:** /lurika/user/login

**Example Response:**
```json
{
  "userInfo": {
    "username": "lucy623",
    "prefername": "Lucy"
  }
}
```

**Error Handling:**
If any of the body parameters are missing, the server responds with 400 error code with the message `Missing username or password`. If the username does not exist in the data, the server responds with 400 error code with the message `No such username exists.` If username exists but the password does not match the one in the data, the server responds with 400 error code with the message `Incorrect password.` For any other errors that are independent of any client input, the server will return an error code of 500 with the message `An error occurred on the server. Try again later.`

## Endpoint 5: Get user past courses and current registerd courses
**Request Format:** `/lurika/user/course`

**Cookie Parameters:** `username`
- `username`: current login user's username.

**Request Type:** `GET`

**Returned Data Formate:** JSON

**Description:** If the `username` exixts in the database, it returns user's past courses as `past` and current register courses as `register` in array from database.

**Example Request:** /lurika/user/course

**Example Response:**
```json
{
  "register": [
    "INFO 180",
    "INFO 330",
    "PSYCH 306"
  ],
  "past": [
    {
      "course": "ART H 203",
      "quarter": "WI 24"
    },
    {
      "course": "CSE 121",
      "quarter": "SU 25"
    },
    {
      "course": "CSE 154",
      "quarter": "AU 25"
    },
    {
      "course": "ENGL 131",
      "quarter": "AU 24"
    },
    ・・・
  ]
}
```

**Error Handling:**
If user not logged in, the server responds with 400 error code with the message `Please login first.`. If the username does not exist in the data, the server responds with 400 error code with the message `No such username exists.` For any other errors that are independent of any client input, the server will return an error code of 500 with the message `An error occurred on the server. Try again later.`


## Endpoint 6: Class Registration
**Request Format:** `/lurika/register`

**Body Parameter:** `register` and `drop`
- `register`: An array of the courses in the cart user wants to register.
- `drop`: An array of the courses user wants to drop from registered courses.

**Cookie Parameter:** `username`
- `username`: Current login user's username.

**Request Type:** `POST`

**Returned Data Formate:** JSON

**Description:** This endpoint processes course registration for the logged in user. It drops all the courses in `drop` parameter and removing them from the user's schedule in database. Also, it register the courses listed in the `register` parameter. During registration, the system validates whether the user has already taken or registered for the course, whether all prerequisites are met, and whether there are any time conflicts with the user's current schedule (including courses just registered in the same request). The response is a JSON object. Each object indicates the course, status ("Success" or "Failed"), and the action taken or the fail reason. Other than that, it also returns a transaction code which we can track our transaction history in `transaction-code` field.

**Example Request:** /lurika/register

**Example Response:**
```json
{
  "results": [
    {
      "course": "ENGL 131",
      "status": "Success",
      "action": "Dropped"
    },
    {
      "course": "CSE 154",
      "status": "Success",
      "action": "Registered"
    },
    {
      "course": "MATH 124",
      "status": "Failed",
      "reason": "Time conflict with CSE 154"
    },
    {
      "course": "CSE 484",
      "status": "Failed",
      "reason": "Missing prerequisites: CSE 154"
    },
    {
      "course": "CSE 122",
      "status": "Failed",
      "reason": "Already registered CSE 122"
    }
    {
      "course": "INFO 105",
      "status": "Failed",
      "reason": "Already taken INFO 105"
    }
  ],
  "transaction-code": "TKR53RRS"
}
```

**Error Handling:**
If the username user has not logged in, the server responds a 400 error code with the message `"You must logged in to register.` If the `register` and `drop` array are empty,  the server responds a 400 error code with the message `No changes made.`. For any other errors that are independent of any client input, the server will return an error code of 500 with the message `An error occurred on the server. Try again later.`.


## Endpoint 7: Get user's transactions history
**Request Format:** `/lurika/user/history`

**Cookie Parameters:**

**Request Type:** `GET`

**Returned Data Formate:** JSON

**Description:** If the `username` from cookie exists, the server returns transaction history based on the `date` in ascending order. It returns:
- `date`: The date and time user made the transaction.
- `action`: Droped or registered.
- `course`: The course number that is dropped or registered

**Example Request:** /lurika/user/history

**Example Response:**
```json
[
  {
    "date": "12/10/2025, 8:30:28 AM",
    "transactions": [
      {
        "action": "Dropped",
        "course": "CSE 446"
      }
    ]
  },
  {
    "date": "12/9/2025, 11:56:20 PM",
    "transactions": [
      {
        "action": "Dropped",
        "course": "CSE 446"
      },
      {
        "action": "Registered",
        "course": "CSE 160"
      }
    ]
  }
  ・・・
]
```

**Error Handling:**
If the username user has not logged in, the server responds a 400 error code with the message `You must be logged in to see transaction history.` For any other errors that are independent of any client input, the server will return an error code of 500 with the message `An error occurred on the server. Try again later.`.
