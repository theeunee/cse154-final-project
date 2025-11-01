/**
 * Name: Lucy, Yorika
 * Date: November 1st, 2025
 * Section: AB, AC
 * History.js for the history page, allowing the user to view their past enrolled courses.
 */

/**
 * TODO_DATABASE:
 * Bring the "classes taken" database in based on the user information
 * Filter by: academic year and quarters
 * Also display their rating
 *
 * QUESTION: How to change the year for quarters?
 */

'use strict';
(function() {
  window.addEventListener('load', init);
  const START_YEAR = 24;
  const GRAD_YEAR = 28;

  /**
   * Setup the login button on initial page load
   */
  function init() {
    id("left").addEventListener("click", left);
    id("right").addEventListener("click", right);
  }

  function left() {
    id("right").addEventListener("click", right);
    id("right").classList.add("able");

    let currYear = parseInt(id("year").textContent);
    id("year").textContent = currYear - 1;
    if (id("year").textContent <= START_YEAR) {
      id("left").removeEventListener("click", left);
      id("left").classList.remove("able");
    }
  }

  function right() {
    id("left").addEventListener("click", left);
    id("left").classList.add("able");

    let currYear = parseInt(id("year").textContent);
    id("year").textContent = currYear + 1;
    if (id("year").textContent >= GRAD_YEAR) {
      id("right").removeEventListener("click", right);
      id("right").classList.remove("able");
    }
  }

  /* ------------------------------ Helper Functions  ------------------------------ */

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
})();
