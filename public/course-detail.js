/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
'use strict';
(function() {
  const COURSE_INFO_URL = "/lurika/detail";
  const RATINGS_INFO_URL = "/lurika/rating";
  const COURSE = window.localStorage.getItem("courseName");

  window.addEventListener('load', init);

  function init() {
    showCourseDetail();
  }

  async function showCourseDetail() {
    let result = await getCourseDetail();
    let info = result.general_information;
    id("course-name").textContent = info.name + " (" + info.credit + ")";
    id("professor").textContent = info.professor;
    id("description").textContent = info.description;
    id("prerequisite").textContent = info.prerequisite ? info.prerequisite.join(", ") : "None";
    id("time").textContent = info.time + " " + info.Weekday.join(", ");
    id("location").textContent = info.location;
    id("location").href += info.location.split(" ")[0];
    id("gen-edu").textContent = info.gen_edu ? info.gen_edu.join(", ") : "None";

    let rating = result.rating;
    if (rating === undefined) {
      id("ratings-overview").innerHTML = "";
      let message = gen("h2").textContent = "No ratings yet.";
      message.id = "no-ratings";
      id("ratings-overview").appendChild(message);
    } else {
      for (let field in rating) {
        showRatings(rating, field);
      }
      qs("#average-rating h2").textContent = rating.overall;
      id("average-wta").textContent = rating.again + "%";
    }
  }

  function showRatings(rating, field) {
    let percent = rating[field]/5 * 100;
    qs("." + field + " .percentage").textContent = percent + "%";
    qs("." + field + " .donut-ring").style.setProperty = ("--percent", percent);
  }

  async function getCourseDetail() {
    try {
      result = await fetch(COURSE_INFO_URL + "/" + COURSE);
      await statusCheck(result);
      let data = await result.json();
      if (!data || data.length === 0) {
        window.open("public/error-page.html", "_self");
      }
      return data;
    } catch (error) {
      handleError(error);
    }
  }

  /* ------------------------------ Helper Functions  ------------------------------ */

  /**
   * Helper function to return the response's result text if successful, otherwise
   * returns the rejected Promise result with an error status and corresponding text
   * @param {object} res - response to check for success/error
   * @return {object} - valid response if response was successful, otherwise rejected
   *                    Promise result
   */
  async function statusCheck(res) {
    if (!res.ok) {
      throw new Error(await res.text());
    }
    return res;
  }

  /**
   * Returns the element that has the ID attribute with the specified value.
   * @param {string} id - element ID
   * @return {object} DOM object associated with id.
   */
  function id(id) {
    return document.getElementById(id);
  }

  /**
   * Returns the element that has the matches the selector passed.
   * @param {string} selector - selector for element
   * @return {object} DOM object associated with selector.
   */
  function qs(selector) {
    return document.querySelector(selector);
  }

  /**
   * Returns all elements matching the given selector.
   * @param {string} selector - CSS query selector.
   * @returns {object} - NodeList of DOM objects matching selector.
   */
  function qsa(selector) {
    return document.querySelectorAll(selector);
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

//TODO '' and ""
//TODO DATABASE taken course quarter in pastCourses& new table RegisteredCourses
