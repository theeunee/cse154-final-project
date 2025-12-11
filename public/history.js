/**
 * Name: Lucy, Yorika
 * Date: November 1st, 2025
 * Section: AB, AC
 * History.js for the history page, allowing the user to view their past enrolled courses.
 */
"use strict";
(function() {
  window.addEventListener("load", init);
  const START_YEAR = 24;
  const YEAR_NOW = 25;
  const QUARTER_NOW = "AU";
  const GRAD_YEAR = 27;
  const USER_INFO_URL = "/lurika/user/course";
  const COURSE_DETAIL_URL = "/lurika/detail/";
  let currYear = 25;

  /**
   * Initializes the history page and sets up navigation and cart controls.
   */
  function init() {
    id("left").addEventListener("click", left);
    id("right").addEventListener("click", right);
    id("cart-btn").addEventListener("click", showCart);
    initialize();
    changeYear();
  }

  /**
   * Prepares the year/quarter sections and loads the user's past and current
   * course information to display in the history view.
   */
  async function initialize() {
    qsa(".no-course").forEach(item => {
      item.classList.remove("hidden");
    })
    let quarters = qsa(".quarter");
    for (let i = 0; i < quarters.length; i++) {
      quarters[i].id = "year-" + (START_YEAR + i);
    }
    let data = await getRequest(USER_INFO_URL);
    showHistory(data.past);
    showRegister(data.register);
  }

  /**
   * Displays the user's completed courses in the appropriate year and quarter
   * sections of the history timeline.
   * @param {Array<Object>} data - A list of records describing past courses.
   */
  function showHistory(data) {
    data.forEach(courseData => {
      let container = getQuarterYear(courseData.quarter);
      getRequest(COURSE_DETAIL_URL + courseData.course)
        .then(info => addCourseBlock(info.information, container));
    });
    // updateCredits();
  }

  /**
  * Displays the user's currently registered courses in the timeline for
  * the current year and quarter.
  * @param {Array<string>} data - A list of course identifiers for current registration.
  */
  function showRegister(data) {
    data.forEach(courseNum => {
      let container = id("year-" + YEAR_NOW).querySelector("." + QUARTER_NOW + " .classes");
      getRequest(COURSE_DETAIL_URL + courseNum)
        .then(info => addCourseBlock(info.information, container));
    });
  }

  /**
   * Returns the container element that corresponds to a given quarter and year
   * string in the format "QUARTER YY".
   * @param {string} item - The quarter and year label (for example, "WI 25").
   * @returns {HTMLElement} The container where courses for that term are shown.
   */
  function getQuarterYear(item) {
    let [quarter, year] = item.split(" ");
    let yearSection = id(`year-${year}`);
    let classContainer = yearSection.querySelector(`.${quarter} .classes`);
    let noCoursesMsg = yearSection.querySelector(`.${quarter} .no-course`);
    if (noCoursesMsg) {
      noCoursesMsg.classList.add("hidden");
    }
    return classContainer;
  }

  /**
   * Adds a course entry to the given container in the history timeline.
   * @param {Object} info - Information about the course to display.
   * @param {HTMLElement} container - The element that will hold the course entry.
   */
  function addCourseBlock(info, container) {
    let article = gen('article');
    let pNum = gen('p');
    pNum.textContent = `${info.number} (${info.credit})`;
    let pName = gen('p');
    pName.textContent = info.name;

    article.appendChild(pNum);
    article.appendChild(pName);
    container.appendChild(article);
  }

  /**
   * Shows or hides the cart sidebar and updates the main content layout accordingly.
   */
  function showCart() {
    id("cart").classList.toggle("open");
    qs("main").classList.toggle("shifted");
  }

  /**
   * Moves the history view to the previous year, if available, and updates
   * the year display.
   */
  function left() {
    id("right").classList.add("able");
    currYear--;
    changeYear();
  }

  /**
   * Moves the history view to the next year, if available, and updates
   * the year display.
   */
  function right() {
    id("left").classList.add("able");
    currYear++;
    changeYear();
  }

  /**
   * Updates the visible year section and enables or disables the year
   * navigation controls based on the current year selection.
   */
  function changeYear() {
    qs("span#year").textContent = currYear;

    if (currYear <= START_YEAR) {
      id("left").removeEventListener("click", left);
      id("left").classList.remove("able");
    } else {
      id("left").addEventListener("click", left);
    }

    if (currYear >= GRAD_YEAR) {
      id("right").removeEventListener("click", right);
      id("right").classList.remove("able");
    } else {
      id("right").addEventListener("click", right);
    }

    qsa(".quarter").forEach(section => {
      let year = parseInt(section.id.replace("year-", ""), 10);
      section.classList.toggle("hidden", year !== currYear);
    });
  }
})();
