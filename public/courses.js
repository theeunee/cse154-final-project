/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
'use strict';
(function() {
  const CLASS_INFO_URL = "/lurika/courses";
  window.addEventListener('load', init);

  function init() {
    showCourses();
    id("search").addEventListener("click", showCourses);
    id("search").addEventListener("keydown", showCourses);
  }

  function showCourses() {
    id("courses-container").innerHTML = "";
    let search = id("search").value;
    let courses;
    if (!search) {
      courses = getClassInfo("").courses;
    } else {
      courses = getClassInfo(search).courses;
    }

    if (!courses || courses.length === 0) {
      handleError(); // TODO: no courses found
    } else {
      for (let i = 0; i < courses.length; i++) {
        let course = createCourseBlock(courses[i]);
        id("courses-container").appendChild(course);
      }
    }
  }

  function createCourseBlock(courseData) {
    let block = gen("article");
    let title = gen("h2");
    title.textContent = courseData.name + " (" + courseData.credit + ")";

    let prerequisite = gen("p");
    prerequisite.textContent = "Prerequisites: ";
    if (courseData.prerequisite) {
      prerequisite.textContent += courseData.prerequisite.join(", ");
    } else {
      prerequisite.textContent += "None";
    }

    let timeLocation = gen("p");
    timeLocation.textContent = "Time & Location: " + courseData.time + " "
                                + courseData.Weekday.join(", ") + " " + courseData.location;

    let genEdu = gen("p");
    genEdu.textContent = "General Education: ";
    if (courseData.gen_edu) {
      prerequisite.textContent += courseData.gen_edu.join(", ");
    } else {
      prerequisite.textContent += "None";
    }

    let stars = createStar(courseData.average_rating);
    let button = createButton();
    block.appendChild(title);
    block.appendChild(gen("hr"));
    block.appendChild(prerequisite);
    block.appendChild(timeLocation);
    block.appendChild(genEdu);
    block.appendChild(stars);
    block.appendChild(button);
    block.classList.add("course-block");
    return block;
  }

  function createButton() {
    let button = gen("button");
    button.textContent = "Add to Cart";
    button.type = "button";
    button.id = "add-cart";
    button.addEventListener("click", addToCart);
  }

  function createStar(rating) {
    let block = gen("article");
    let ratingRounded = gen("span");
    ratingRounded.textContent = Math.round(rating) + "/5";

    let outerStar = gen("div");
    outerStar.id = "star-outer";
    let innerStar = gen("div");
    innerStar.id = "star-inner";
    innerStar.style.width = (rating / 5) * 100 + "%";
    outerStar.appendChild(innerStar);

    block.appendChild(outerStar);
    block.appendChild(ratingRounded)
    return block;
  }

  //TODO make request for all courses data
  async function getClassInfo(search) {
    try {
      let result;
      if (search === "") {
        result = await fetch(CLASS_INFO_URL);
      } else {
        result = await fetch(CLASS_INFO_URL+"?search="+search);
      }
      await statusCheck(result);
      let data = await result.json();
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
