/**
 * Name: Lucy, Yorika
 * Section: AB, AC
 * course-detail.js for the course detail page, displaying detailed information
 * and ratings for a selected course and supporting cart interactions.
 */
"use strict";
(function() {
  const COURSE_INFO_URL = "/lurika/detail/";
  const RATINGS_INFO_URL = "/lurika/rating/";
  const COURSE = window.localStorage.getItem("courseName");
  const FIELDS = ["Entertainment", "Difficulty", "Usefulness", "Workload"];

  window.addEventListener("load", init);

  /**
   * Initializes the course cart page and loads information and ratings
   * for the selected course.
   */
  function init() {
    id("cart-btn").addEventListener("click", showCart);
    getRequest(COURSE_INFO_URL + COURSE)
      .then(result => {
        showCourseDetail(result.information);
        showRatingDetail(result.rating);
        setCart();
      })
      .catch(err => {
        window.open("not-found.html", "_self");
      });
  }

  /**
   * Toggles the visibility of the cart sidebar and shifts the main content.
   */
  function showCart() {
    id("cart").classList.toggle("open");
    qs("main").classList.toggle("shifted");
  }

  /**
   * Populates the DOM with the detailed information of the specific course.
   * @param {Object} info - The object containing course details
   *                        (name, professor, description, etc.).
   */
  function showCourseDetail(info) {
    id("course-name").textContent = info.number + " " + info.name + " (" + info.credit + ")";
    id("professor").textContent = info.professor;
    id("description").textContent = info.description;
    id("prerequisite").textContent =
      info.prerequisite === null ? info.prerequisite.join(", ") : "None";
    id("time").textContent = info.time + " " + info.weekday.join(", ");
    id("location").textContent = info.location;
    id("location").href += info.location.split(" ")[0];
    id("gen-edu").textContent = info.general ? info.general.join(", ") : "None";
  }

  /**
   * displays the ratings overview section. Handles the case where no ratings exist.
   * @param {Object|null} result - The ratings object or null if no ratings exist.
   */
  function showRatingDetail(result) {
    if (result === null) {
      id("ratings-overview").innerHTML = "";
      let message = gen("h2");
      message.textContent = "No ratings yet.";
      message.id = "no-ratings";
      id("ratings-overview").appendChild(message);
    } else {
      FIELDS.forEach ((field) => {showRatings(result, field.toLowerCase());});
      qs("#average-rating h2").textContent = result.overall;
      id("average-wta").textContent = result.again + "%";
      id("student-reviews").innerHTML = "";
      getRequest(RATINGS_INFO_URL + COURSE)
        .then(result => displayReviews(result.ratings));
    }
  }

  /**
   * Updates the specific rating field (donut chart and percentage) in the DOM.
   * @param {Object} result - The result object containing rating numbers.
   * @param {string} field - The specific field to display (e.g., "difficulty", "usefulness").
   */
  function showRatings(result, field) {
    let percent = result[field]/5 * 100;
    qs("." + field + ".percentage").textContent = Math.round(percent * 10) / 10 + "%";
    qs("." + field + ".donut-ring").style.setProperty("--percent", percent);
  }

  /**
   * Iterates through the list of reviews and appends them to the review section.
   * @param {Array<Object>} reviews - Array of review objects.
   */
  function displayReviews(reviews) {
    for (let i = 0; i < reviews.length; i++) {
      let curr = reviews[i];
      let block = gen("article");

      let student = gen("section");
      let name = gen("p");
      let date = gen("p");
      name.textContent = curr.name;
      date.textContent = curr.date;
      student.appendChild(name);
      student.appendChild(date);
      student.classList.add("student-info");

      let rating = gen("section");
      FIELDS.forEach ((field) => { rating.appendChild(createRate(curr, field)); });
      rating.classList.add("rating");

      let review = gen("section");
      let comment = gen("p");
      let again = gen("p");
      comment.textContent = reviews[i].review;
      again.textContent = "Would take again: " + (curr.again ? "Yes" : "No");
      review.appendChild(comment);
      review.appendChild(again);
      review.classList.add("review");

      block.appendChild(student);
      block.appendChild(rating);
      block.appendChild(review);
      block.classList.add("review-block");
      id("student-reviews").appendChild(block);
    }
  }

  /**
   * Helper function to create a DOM element for a specific rating category within a review.
   * @param {Object} reviews - The review object containing specific scores.
   * @param {string} field - The category name (e.g., "Workload").
   * @returns {HTMLElement} The paragraph element containing the field name and score.
   */
  function createRate(reviews, field) {
    let fieldDOM = gen("p");
    let rate = gen("span");
    fieldDOM.textContent = field;
    rate.textContent = reviews[field.toLowerCase()];
    rate.classList.add("rate");
    fieldDOM.appendChild(rate);
    return fieldDOM;
  }

  /**
   * Fetches data from the given URL using the GET method.
   * @param {string} url - The URL to request data from.
   * @returns {Promise<Object>} A promise that resolves to the JSON response data.
   * @throws {Error} Throws an error if the network request fails or status is not ok.
   */
  async function getRequest(url) {
    try {
      let res = await fetch(url);
      await statusCheck(res);
      let data = await res.json();
      return data;
    } catch (error) {
      handleError(error);
      throw error;
    }
  }

  /**
   * Helper function to return the response"s result text if successful, otherwise
   * returns the rejected Promise result with an error status and corresponding text
   * @param {object} res - response to check for success/error
   * @return {object} - valid response if response was successful, otherwise rejected
   *                    Promise result
   */
  async function statusCheck(res) {
    if (!res.ok) {
      let message = await res.text();
      let error = new Error(message);
      error.status = res.status;
      throw error;
    }
    return res;
  }

  /**
   * Handles errors during fetch requests by logging them and displaying a user-friendly message.
   * @param {Error} error - The error object thrown.
   */
  function handleError(error) {
    id("error").textContent = error.message || "An error occurred.";
    id("error").classList.remove("hidden");
  }

  /**
   * id helper function
   * @param {String} idName name of id
   * @return {Object} element with id name
   */
  function id(idName) {
    return document.getElementById(idName);
  }

  /**
   * Returns first element matching selector.
   * @param {string} selector - CSS query selector.
   * @returns {object} - DOM object associated selector.
   */
  function qs(selector) {
    return document.querySelector(selector);
  }

  /**
   * Returns a new DOM element with the given tag name.
   * @param {string} tagName - The HTML tag name to create
   * @returns {HTMLElement} - The newly created HTML element
   */
  function gen(tagName) {
    return document.createElement(tagName);
  }
})();
