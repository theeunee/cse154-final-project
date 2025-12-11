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

  function init() {
    id("left").addEventListener("click", left);
    id("right").addEventListener("click", right);
    id("cart-btn").addEventListener("click", showCart);
    initialize();
    changeYear();
  }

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

  function showHistory(data) {
    data.forEach(courseData => {
      let container = getQuarterYear(courseData.quarter);
      getRequest(COURSE_DETAIL_URL + courseData.course)
        .then(info => addCourseBlock(info.information, container));
    });
    // updateCredits();
  }
  function showRegister(data) {
    data.forEach(courseNum => {
      let container = id("year-" + YEAR_NOW).querySelector("." + QUARTER_NOW + " .classes");
      getRequest(COURSE_DETAIL_URL + courseNum)
        .then(info => addCourseBlock(info.information, container));
    });
  }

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

  function showCart() {
    id("cart").classList.toggle("open");
    qs("main").classList.toggle("shifted");
  }

  function left() {
    id("right").classList.add("able");
    currYear--;
    changeYear();
  }

  function right() {
    id("left").classList.add("able");
    currYear++;
    changeYear();
  }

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
