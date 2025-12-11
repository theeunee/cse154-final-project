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
  const GRAD_YEAR = 27;
  const HISTORY_URL = "/lurika/user/course";
  const COURSE_DETAIL_URL = "/lurika/detail";

  function init() {
    id("left").addEventListener("click", left);
    id("right").addEventListener("click", right);
    id("cart-btn").addEventListener("click", showCart);
    updateYearVisibility();
    getRequest(HISTORY_URL)
      .then(showHistory)
  }

  async function showHistory(data) {
    let pastCourses = data.past;
    for (let pastCourse of pastCourses) {
      let [quarter, year] = item.quarter.split(" ");
      let yearSection = id(year);
      let classContainer = yearSection.qs(`.${quarter} .classes`);
      let noCoursesMsg = yearSection.qs(`.${quarter} > p`);
      if (noCoursesMsg) {
        noCoursesMsg.classList.add("hidden");
      }

      await generateCourseBlock(pastCourse.course, classContainer);
    }
    updateCredits();
  }

  async function generateCourseBlock(courseNumStr, container) {
    let url = COURSE_DETAIL_URL + "/" + courseNumStr.replaceAll(" ", "");
    let data = await getRequest(url);
    let info = data.information;
    let article = gen('article');
    let pNum = gen('p');
    pNum.textContent = `${info.number} (${info.credit})`;
    let pName = gen('p');
    pName.textContent = info.name;

    article.appendChild(pNum);
    article.appendChild(pName);
    container.appendChild(article);
  }

  function showCart() {
    id("cart").classList.toggle("open");
    qs("main").classList.toggle("shifted");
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
