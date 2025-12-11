/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
"use strict";
(function() {
  const GET_COURSE_DETAIL = "/lurika/detail/"
  const GET_REGISTER_DETAIL = "/lurika/user/course"
  const TOTAL_COLORS = 10;
  window.addEventListener("load", init);

  let coursesInSchedule = [];

  /**
   * initialize the page by adding eventlisiner to each check box and show things
   * that are in cart or already registerd.
   */
  function init() {
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems.forEach(course => {
      fetchAndDisplayCourse(course, "#in-cart ul", false);
    })
    getRequest(GET_REGISTER_DETAIL)
      .then(data => {
        let registeredCourses = data.register;
        let ul = id("in-register").querySelector("ul");
        registeredCourses.forEach(course => {
            fetchAndDisplayCourse(course, ul, true);
        });
      })
    id("to-schedule-builder").addEventListener("click", moveToScheduleBiulder);
    id("to-cart").addEventListener("click", moveToCart);
    id("error-del-btn").addEventListener("click", () => {
      id("schedule-conflict").classList.add("hidden");
    })
  }

  /**
   * Fetches course details and appends the course to the schedule display.
   * @param {string} courseName - The identifier/number of the course.
   * @param {HTMLElement|string} element - The DOM element (or selector) to append the list item to.
   * @param {boolean} startChecked - Whether the course checkbox should be checked by default.
   */
  function fetchAndDisplayCourse(courseName, element, startChecked) {
    getRequest(GET_COURSE_DETAIL + courseName)
      .then(data => {
          appendCourse(data, element, startChecked);
      })
  }

  /**
   * Processes course time information, creates a list element, and appends it to the DOM.
   * Also handles initial checkbox state if required.
   * @param {Object} data - The full course data object containing information.
   * @param {HTMLElement|string} element - The parent element or selector to append the course to.
   * @param {boolean} startChecked - Whether to check the course's checkbox immediately.
   */
  function appendCourse(data, element, startChecked) {
    let timeInfo = parseTimeRange(data.information.time);
    data.information.start = timeInfo.start;
    data.information.end = timeInfo.start + timeInfo.duration;
    data.information.duration = timeInfo.duration;

    let listItem = createScheduleListElement(data.information);
    if (typeof element === "string") {
        qs(element).appendChild(listItem);
    } else {
        element.appendChild(listItem);
    }
    if (startChecked) {
        let checkbox = listItem.querySelector("input");
        checkbox.checked = true;
        toggleCourseOnSchedule(data.information, true, checkbox);
    }
  }

  /**
   * Creates a list item element for the schedule sidebar with a checkbox.
   * @param {Object} data - The course information object.
   * @returns {HTMLLIElement} The created list item element.
   */
  function createScheduleListElement(data) {
    let li = gen("li");
    let checkbox = gen("input");
    checkbox.type = "checkbox";
    checkbox.id = data.number.replace(" ", "-");
    checkbox.addEventListener("change", function() {
      toggleCourseOnSchedule(data, this.checked, this);
    });
    let span = gen("span");
    span.textContent = `${data.number} ${data.weekday.join(", ")} ${data.time}`;
    li.appendChild(checkbox);
    li.appendChild(span);
    return li;
  }

  /**
   * Toggles a course's visual blocks on the schedule overlay based on checkbox state.
   * Handles conflict detection and error messaging.
   * @param {Object} course - The course object containing time and schedule info.
   * @param {boolean} isChecked - The state of the checkbox (true if adding, false if removing).
   * @param {HTMLInputElement} checkboxEl - The checkbox element itself (to uncheck on conflict).
   */
  function toggleCourseOnSchedule(course, isChecked, checkboxEl) {
    if (isChecked) {
      let conflictingCourse = findConflict(course);
      if (!conflictingCourse) {
        addCourseBlocks(course);
        coursesInSchedule.push(course);
      } else {
        let oldMsg = qs("#schedule-conflict p");
        if (oldMsg) {
          oldMsg.remove();
        }
        let errMsg = gen("p");
        errMsg.textContent = `Time conflict with ${conflictingCourse.join(", ")}. `;
        id("schedule-conflict").appendChild(errMsg);
        id("schedule-conflict").classList.remove("hidden");
        checkboxEl.checked = false;
      }
    } else {
      removeCourseBlocks(course);
      coursesInSchedule = coursesInSchedule.filter(cou => cou.number !== course.number);
    }
  }

  /**
   * Checks if the new course conflicts with any currently scheduled courses.
   * @param {Object} newCourse - The course object to check for conflicts.
   * @returns {boolean|Array<string>} False if no conflict, or an array of conflicting course numbers.
   */
  function findConflict(newCourse) {
    let confictCourses = [];
    for (let course of coursesInSchedule) {
      if (course.number !== newCourse.number) {
        let isOverlap = newCourse.weekday.some(day => course.weekday.includes(day));
        if (isOverlap) {
          if (course.start < newCourse.end && course.end > newCourse.start) {
            confictCourses.push(course.number);
          }
        }
      }
    }
    if (confictCourses.length === 0) {
      return false;
    } else {
      return confictCourses;
    }
  }

  /**
   * Removes the visual blocks associated with a specific course from the schedule.
   * @param {Object} course - The course object containing the number/ID.
   */
  function removeCourseBlocks(course) {
    let className = `.block-${course.number.replace(/\s+/g, '')}`;
    let blocks = qsa(className);
    blocks.forEach(block => block.remove());
  }

  /**
   * Adds visual blocks to the schedule overlay for a specific course.
   * Assigns a unique color to the course if possible.
   * @param {Object} course - The course object to add to the visual schedule.
   */
  function addCourseBlocks(course) {
    let usedColors = coursesInSchedule.map(course => course.assignedColor);
    let assignedColor = "color1";
    for (let i = 1; i <= TOTAL_COLORS; i++) {
        let candidate = `color${i}`;
        if (!usedColors.includes(candidate)) {
          assignedColor = candidate;
          break;
        }
    }
    course.assignedColor = assignedColor;

    let timeRange = { start: course.start, duration: course.duration };
    if (timeRange) {
      course.weekday.forEach(day => {
        showBlock(day, timeRange, course.number, assignedColor);
      });
    }
  }

  /**
   * Renders a single time block on the schedule grid.
   * @param {string} day - The day of the week (e.g., "Mon").
   * @param {Object} timeRange - Object containing 'start' (minutes from midnight) and 'duration'.
   * @param {string} courseNumber - The course number to display on the block.
   * @param {string} color - The CSS class for the background color.
   */
  function showBlock(day, timeRange, courseNumber, color) {
    let dayIndex = getDayIndex(day);
    let block = gen("div");
    block.textContent = courseNumber;
    block.classList.add("course-block");
    block.classList.add(`block-${courseNumber.replace(/\s+/g, '')}`);
    block.classList.add(color);
    let startMinutesFrom8am = timeRange.start - 480;
    block.style.left = (dayIndex * 20) + "%";
    block.style.width = "20%";
    block.style.top = (startMinutesFrom8am / 600 * 100) + "%";
    block.style.height = (timeRange.duration / 600 * 100) + "%";
    id("schedule-overlay").appendChild(block);
  }

  /**
   * Helper to get the index (0-4) of a day string (e.g., "Mon" -> 0).
   * @param {string} dayString - The day string.
   * @returns {number} The index of the day.
   */
  function getDayIndex(dayString) {
    let days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    return days.findIndex(d => dayString.includes(d));
  }

  /**
   * Parses a time range string (e.g., "10:30 AM - 11:20 AM") into minute values.
   * @param {string} timeStr - The time string to parse.
   * @returns {Object} An object containing 'start' (minutes) and 'duration' (minutes).
   */
  function parseTimeRange(timeStr) {
    let parts = timeStr.split("-");
    let start = parseToMinutes(parts[0].trim());
    let end = parseToMinutes(parts[1].trim());
    let duration =  end - start
    return { "start": start, "duration": duration };
  }

  /**
   * Converts a 12-hour time string into minutes from midnight.
   * @param {string} timeString - The time string (e.g., "1:30 PM").
   * @returns {number} The time in minutes from 00:00.
   */
  function parseToMinutes(timeString) {
    if (!timeString) return 0;
    let parts = timeString.split(":");
    let hour = parseInt(parts[0]);
    let minute = parseInt(parts[1]);
    let isPM = timeString.toUpperCase().includes("PM");
    let isAM = timeString.toUpperCase().includes("AM");
    if (isPM && hour !== 12) hour += 12;
    if (isAM && hour === 12) hour = 0;
    return (hour * 60) + minute;
  }

  /**
   * Transitions the UI view to the Cart/Register mode.
   */
  function moveToCart() {
    qs(".content-wrapper").classList.remove("pressed");
    id("to-cart").classList.add("hidden");
    id("register-btn").classList.remove("hidden");
    id("to-schedule-builder").classList.remove("hidden");
    setTimeout(() => {
      id("tran-history").classList.remove("hidden");
    }, 150);
  }

  /**
   * Transitions the UI view to the Schedule Builder mode.
   */
  function moveToScheduleBiulder() {
    qs(".content-wrapper").classList.add("pressed");
    id("to-schedule-builder").classList.add("hidden");
    id("to-cart").classList.remove("hidden");
    id("register-btn").classList.add("hidden");
    id("tran-history").classList.add("hidden");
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
    console.error(error)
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
