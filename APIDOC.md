# University of Lurika API Documentation
This API provides access to user (student) information, class details, and class ratings for the University of Lurika. All endpoints return data in JSON format and use GET requests. If you submit an invalid request, the server will return an HTTP error code of 400.

## Endpoint 1: Get user information
**Request Format:** /userInfo?username={username}

**Request Type:** GET

**Returned Data Formate:** json

**Description:** Returns a user information based on the username. It includes:
- username: unique combination of letters and numbers dedicated to one user.
- password: a password that the user set up in the first place.
- perferred-name: a perferred name the user set
- cart: array of courses that the user had in their cart.
- past-courses: array of courses that the suer took in their past.

**Example Request:** /userInfo?username={lucy23}

**Example Response:**
```json
{
  "username": "lucy23",
  "password": "letmein123",
  "preferred-name": "Lucy",
  "cart": [
    "CSE 154",
    "AMATH 352",
    "NEUSCI 450"
  ],
  "past-courses": [
    "CSE 121",
    "CSE 122",
    "CSE 123",
    ...
  ]
}
```

**Error Handling:**
If the username does not exist in the data, the server responds with 400 error code
with the following message:
```
No such username exists.
```


## Endpoint 2: Class information
**Request Format:** /classInfo?name={className}

**Request Type:** GET

**Returned Data Formate:** json

**Description:** Returns a class information based on the class name. There are two json fields:
general-information, and average-rating. general-information field json includes:
- course-name: couse name with the space in between the department and the number.
- credit: number of credits the course has.
- professor: full name of the professor with the space in between.
- course-description: short summary of what the course teaches.
- prerequisite: any required classes before enrolling this class.
- location: the building and the room number for where this class is taken a place.
- time: the time of the lecture.
- weekday: the weekday this class lecture is held on.
- general-education: any satisfying general education requirements, if any.

average-rating field json includes:
- average-rating: an average rating out of 5 in double.
- average-entertainment: an average entertainment score out of 5 in double.
- average-usefulness: an average usefulness score out of 5 in double.
- average-time-commitment: an average time-commitment score out of 5 in double.

**Example Request:** /classInfo?name=CSE154

**Example Response:**
```json
{
  "general-information": {
    "course-name": "CSE 154",
    "offered-quarter": "",
    "credit": 5,
    "professor": "Tal Wolman",
    "course-description": "This is a fun class for web programming.",
    "prerequisite": ["CSE 123"],
    "location": "GWN 201",
    "time": "15:00~16:50",
    "weekday": "MON,WED",
    "general-education": null,
  },
  "average-rating": {
    "average-rating": 4.6,
    "average-entertainment": 4.8,
    "average-usefulness": 3.3,
    "average-time-commitment": 4.6,
  }
}
```

**Error Handling:**
If the class does not exist, the server responds with 400 error code
with the following message:
```
No such class exists.
```


## Endpoint 3: Class rating
**Request Format:** /classRating?name={className}

**Request Type:** GET

**Returned Data Formate:** json

**Description:** Returns 3 class ratings based on the class name. Each rating includes:
- student: any name the student chose for themselves (anonymous).
- review: a short sentence written by the student.
- written-date: a date the student wrote this review.
- rating: an overall rating done by the student out of 5.
- entertainment: a rating for entertainment out of 5.
- diffulty: a rating for difficulty out of 5.
- usefulness: a rating for usefulness out of 5.
- time-commitment: a rating for time-commitment out of 5.

**Example Request:** /classInfo?name=CSE154

**Example Response:**
```json
{
  "ratings": [
    {
      "student": "Anonymous Turtle",
      "review": "I did not very much like this class",
      "written-date": "2025-01-04",
      "rating": 1,
      "entertainment": 0,
      "difficulty": 5,
      "usefulness": 3,
      "time-commitment": 5,
    },
    {
      "student": "Not Rasmus",
      "review": "I want to TA for this class! It was fun!",
      "written-date": "2023-06-13",
      "rating": 5,
      "entertainment": 5,
      "difficulty": 2,
      "usefulness": 4,
      "time-commitment": 3,
    },
    {
      "student": "I love Lurika",
      "review": "A lot of time commitment, but definitely useful and engaging classwork",
      "written-date": "2025-11-15",
      "rating": 5,
      "entertainment": 5,
      "difficulty": 4,
      "usefulness": 5,
      "time-commitment": 5,
    },
  ]
}
```

**Error Handling:**
If the class does not exist, the server responds with 400 error code
with the following message:
```
No such class exists.
```
