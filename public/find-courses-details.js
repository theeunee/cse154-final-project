/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
'use strict';
(function() {
  window.addEventListener('load', init);

  function init() {
    makeRequestCourseDetail();
  }

  function makeRequestCourseDetail() {
    fetch('???')
      .then(statusCheck)
      .then(res => res.json())
      .then(showCourseBlock)
      .catch()
  }

  function showCourseBlock(Info) {
    let courseBlock = gen('article');
    courseBlock.classList.add('course-block');
    let courseName = gen('h2');
    let prerequisites = gen('p');
    let timeLocation= gen('p');
    let genEdu = gen('p');
  }

  function generateRatings(Info) {
    let rating = gen('article');
    let star1 = gen('img');
    let star2 = gen('img');
    let star3 = gen('img');
    let star4 = gen('img');
    let star5 = gen('img');
    let totalRate = gen('span');

    rating.appendChild(star1);
    rating.appendChild(star2);
    rating.appendChild(star3);
    rating.appendChild(star4);
    rating.appendChild(star5);
    rating.appendChild(totalRate);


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
