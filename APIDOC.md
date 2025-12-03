# University of Lurika API Documentation
This API provides access to user (student) information, class details, and class ratings for the University of Lurika. All endpoints return data in JSON format and use GET requests. If you submit an invalid request, the server will return an HTTP error code of 400. For any other errors that are independent of any client input, the server will return an error code of 500 with the plain text message: `An error occurred on the server. Try again later.`

## Endpoint 1: Get user information
**Request Format:** `/lurika/user`

**Body Parameters:** `username` and `password`

**Request Type:** `POST`

**Returned Data Formate:** JSON

**Description:** Returns the followoing user information:
- `username`, `perferred_name` from the `Users` table
- `cart` from the `Carts` table
- `past_courses` from the `PastCourses` table
The `username` and the `password` from the body parameter should match the data
from the `Users` table

**Example Request:** /lurika/user/lucy623

**Example Response:**
```json
{
  "username": "lucy623",
  "preferred_name": "Lucy",
  "cart": [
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
If the username does not exist in the data, the server responds with 400 error code
with the following message: `No such username exists.`


## Endpoint 2: Class information
**Request Format:** `/lurika/courses`

**Query Parameter:** `course` (optional)

**Request Type:** `GET`

**Returned Data Formate:** JSON

**Descrition 1:** If the `course` parameter is not included in the request, returns all the courses in the order of `course_num` in descending order. Each course is in JSON format containing the following information:
- `course_num`, `course_name`, credit, `prerequisite`, `time` and `location` from the `Courses` table
- `weekday` from the `Weekday` table
- `gen_edu` from the `GeneralEducation` table
- `average_rating` calculated from the Ratings table

**Example Request 1:** `/lurika/courses`

**Example Output 1:** (abbreviated)
```json
{
  "courses": [
    {
      "course_num": "CSE 154",
      "course_name": "Web Programming",
      "credit": 5,
      "prerequisite": ["CSE 123"],
      "time": "15:30~16:50",
      "location": "GWN 201",
      "weekday": ["MON","WED"],
      "gen_edu": null,
      "average_rating": 4.6
    },
    {
      "course_num": "BIOL 220",
      "course_name": "Introductory Biology",
      "credit": 5,
      "prerequisite": ["BIOL 200"],
      "time": "11:30~12:20",
      "location": "GUG 220",
      "weekday": ["MON","TUE","WED","THU","FRI"],
      "gen_edu": ["Nsc"],
      "average_rating": 3.2
    }
  ]
  ...
}
```

**Description 2:** If the `course` parameter is included in the request, returns
that specific class information based on the class name. There are two json fields:
`general_information`, and `rating`.
`general_information` field json includes:
- `course_num` `course_name`, credit, `professor`, `description`, `prerequisite`, `time` and `location` from the `Courses` table
- `weekday` from the `Weekday` table
- `gen_edu` from the `GeneralEducation` table

`rating` field json includes data calculated from the Ratings table:
- `average_rating`: AVG(rating)
- `average_entertainment`: AVG(entertainment)
- `average_usefulness`: AVG(usefulness)
- `average_time_commitment`: AVG(time_commitment)

**Example Request 2:** /lurika/courses?course=CSE154

**Example Response:**
```json
{
  "general-information": {
    "course_num": "CSE 154",
    "course_name": "Web Programming",
    "credit": 5,
    "professor": "Tal Wolman",
    "description": "This is a fun class for web programming.",
    "prerequisite": ["CSE 123"],
    "time": "15:30~16:50",
    "location": "GWN 201",
    "weekday": ["MON","WED"],
    "gen_edu": null,
    "average_rating": 4.6
  },
  "rating": {
    "average_rating": 4.6,
    "average_entertainment": 4.8,
    "average_usefulness": 3.3,
    "average_time_commitment": 4.6,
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

**Description:** Returns all course ratings from the `Ratings` table where the
`course`parameter matches the `course_num`. Each rating includes:
- `anonymous_name`: any name the student chose for themselves (anonymous).
- `review`: a short sentence written by the student.
- `date`: a date the student wrote this review.
- `rating`: an overall rating done by the student out of 5.
- `entertainment`: a rating for entertainment out of 5.
- `diffulty`: a rating for difficulty out of 5.
- `usefulness`: a rating for usefulness out of 5.
- `time_commitment`: a rating for time-commitment out of 5.

**Example Request:** /classInfo/name=CSE154

**Example Response:**
```json
{
  "ratings": [
    {
      "anonymous_name": "Anonymous Turtle",
      "review": "I did not very much like this class",
      "date": "2025-01-04",
      "rating": 1,
      "entertainment": 0,
      "difficulty": 5,
      "usefulness": 3,
      "time_commitment": 5,
    },
    {
      "anonymous_name": "Not Rasmus",
      "review": "I want to TA for this class! It was fun!",
      "date": "2023-06-13",
      "rating": 5,
      "entertainment": 5,
      "difficulty": 2,
      "usefulness": 4,
      "time_commitment": 3,
    },
    {
      "anonymous_name": "I love Lurika",
      "review": "A lot of time commitment, but definitely useful and engaging classwork",
      "date": "2025-11-15",
      "rating": 5,
      "entertainment": 5,
      "difficulty": 4,
      "usefulness": 5,
      "time_commitment": 5,
    },
  ]
}
```

**Error Handling:**
If the class does not exist, the server responds with 400 error code
with the following message: `No such class exists.`

