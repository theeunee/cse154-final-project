/**
 * Name: Lucy, Yorika
 * Section: AB, AC
 * Registration.js for managing course registration changes and building
 * a visual weekly schedule.
 */

"use strict";
(function() {
  const TRASH_IMG = "images/trash-can.png";
  const DROP_IMG = "images/drop.png";
  const TOTAL_COLORS = 10;
  const GET_COURSE_DETAIL = "/lurika/detail/"
  const REGISTERED_INFO_URL = "/lurika/user/course";
  const HISTORY_INFO_URL = "/lurika/user/history";
  const GET_REGISTER_DETAIL = "/lurika/user/course"
  const REGISTER_URL = "/lurika/register";

  let wishToRegister = new Set();
  let wishToDrop = new Set();
  let coursesInSchedule = [];

  window.addEventListener("load", init);

  /**
   * Sets up the registration page, clears any previous state, and prepares controls
   * for managing courses and viewing the schedule.
   */
  function init() {
    reset();
    initialize();
    id("register-btn").addEventListener("click", attemptRegister);
    id("confirm").addEventListener("click", confirm);
    id("decline").addEventListener("click", reset);
    let btns = qsa(".go-back");
    for (let i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function() {
        id("no-change").classList.add("hidden");
        id("time-conflict").classList.add("hidden");
        id("failed-classes").innerHTML = "";
        reset();
      });
    }

    id("to-schedule-builder").addEventListener("click", moveToScheduleBiulder);
    id("to-cart").addEventListener("click", moveToCart);
    id("error-del-btn").addEventListener("click", () => {
      id("schedule-conflict").classList.add("hidden");
    });
  }

  /**
   * Refreshes the registration view by clearing prior selections and loading current
   * cart, registration, and transaction history information.
   */
  async function initialize() {
    id("cart-table").innerHTML = "";
    id("tran-history").innerHTML = "";
    id("register-table").innerHTML = "";
    wishToRegister = new Set();
    wishToDrop = new Set();

    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems.forEach(course => addChanges(course, "cart"));
    cartItems.forEach(course => {
      fetchAndDisplayCourse(course, "#in-cart ul", false);
    });

    let info = await getRequest(REGISTERED_INFO_URL);
    info.register.forEach(course => addChanges(course, "register"));

    getRequest(HISTORY_INFO_URL).then(showHistory);
    refreshSchedule();
  }

  /**
   * Displays the transaction history in the history section.
   * @param {Array<Object>} data - Array of transaction history groups.
   */
  function showHistory(data) {
    id("tran-history").innerHTML = "";
    if (!data || data.length === 0) {
      let msg = gen("p");
      msg.textContent = "No transaction history.";
      id("tran-history").appendChild(msg);
    } else {
      for (let group of data) {
        let article = gen("article");
        let h3 = gen("h3");
        h3.textContent = group.date;
        article.appendChild(h3);
        let ul = gen("ul");
        for (let tran of group.transactions) {
          let li = gen("li");
          li.textContent = `${tran.action} ${tran.course}.`;
          ul.appendChild(li);
        }
        article.appendChild(ul);
        id("tran-history").appendChild(article);
      }
    }
  }

  /**
   * Updates the set of courses marked to register or drop based on a user's selection.
   * @param {string} wishTo - Which action is being updated ("register" or "drop").
   * @param {HTMLElement} element - The control element that was interacted with.
   */
  function toRegisterDrop(wishTo, element) {
    let course = element.closest("tr").dataset.course;
    let isClicked = element.classList.toggle("clicked");
    if (wishTo === "register") {
      if (isClicked) {
        wishToRegister.add(course);
      } else {
        wishToRegister.delete(course);
      }
    } else if (wishTo === "drop") {
      if (isClicked) {
        wishToDrop.add(course);
      } else {
        wishToDrop.delete(course);
      }
    }
  }

  /**
   * Checks whether there are any pending registration or drop requests and either
   * shows a confirmation warning or indicates that no changes were selected.
   */
  function attemptRegister() {
    if (wishToRegister.size !== 0 || wishToDrop.size !== 0) {
      warning();
    } else {
      id("no-change").classList.remove("hidden");
    }
  }

  /**
   * Populates and displays the confirmation view listing courses to register and drop.
   */
  function warning() {
    if (wishToRegister.size === 0) {
      id("register-section").classList.add("hidden");
    } else {
      wishToRegister.forEach(register => {
        let item = gen("ul");
        item.textContent = register;
        id("register-list").appendChild(item);
      })
      id("register-section").classList.remove("hidden");
    }
    if (wishToDrop.size === 0) {
      id("drop-section").classList.add("hidden");
    } else {
      wishToDrop.forEach(drop => {
        let item = gen("ul");
        item.textContent = drop;
        id("drop-list").appendChild(item);
      })
      id("drop-section").classList.remove("hidden");
    }
    id("warning").classList.remove("hidden");
  }

  /**
   * Updates the saved cart so that the given course is no longer included.
   * @param {string} course - The course identifier to remove from the cart.
   */
  function removeFromCart(course) {
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems = cartItems.filter(item => item !== course);
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }

  /**
   * Submits the selected registration and drop changes and resets the confirmation state.
   */
  function confirm() {
    let info = new URLSearchParams();
    if (wishToRegister.size === 0) {
      info.append("register", "");
    } else {
      wishToRegister.forEach(course => {
        info.append("register[]", course);
      });
    }

    if (wishToDrop.size === 0) {
      info.append("drop", "");
    } else {
      wishToDrop.forEach(course => {
        info.append("drop[]", course);
      });
    }

    postRequest(REGISTER_URL, info)
      .then(registration)
    reset();
  }

  /**
   * Reloads and displays the list of currently registered courses in the schedule builder.
   */
  function refreshSchedule() {
    getRequest(GET_REGISTER_DETAIL)
      .then(data => {
        let registeredCourses = data.register;
        let ul = id("in-register").querySelector("ul");
        registeredCourses.forEach(course => {
            fetchAndDisplayCourse(course, ul, true);
        });
      })
  }

  /**
   * Applies the results of a registration request and refreshes related views.
   * @param {Object} data - The response object describing registration outcomes.
   */
  function registration(data) {
    data.results.forEach(object => makeAction(object));
    getRequest(HISTORY_INFO_URL).then(showHistory);
    refreshSchedule();
  }

  /**
   * Applies an individual registration outcome by updating course lists on success
   * or recording an error when the change fails.
   * @param {Object} object - A record describing the result for a single course.
   */
  function makeAction(object) {
    if (object.status === "Success") {
      if (object.action === "Registered") {
        removeFromDisplay(object.course, "cart");
        addChanges(object.course, "register");
      } else if (object.action === "Dropped"){
        removeFromDisplay(object.course, "register");
      }
    } else {
      let li = gen("li");
      li.textContent = object.course + ": " + object.reason;
      id("failed-classes").appendChild(li);
      id("time-conflict").classList.remove("hidden");
    }
  }

  /**
   * Removes a course from the appropriate list and clears any pending actions for it.
   * @param {string} course - The course identifier to remove.
   * @param {string} position - The list context (for example, "cart" or "register").
   */
  function removeFromDisplay(course, position) {
    qs(`#${position}-table tr[data-course="${course}"]`).remove();
    if (wishToRegister.has(course)) {
      wishToRegister.delete(course);
    }
    if (wishToDrop.has(course)) {
      wishToDrop.delete(course);
    }
  }

  /**
   * Clears pending registration and drop selections, hides the warning dialog,
   * and reloads the transaction history.
   */
  function reset() {
    id("register-list").innerHTML = "";
    id("drop-list").innerHTML = "";
    id("warning").classList.add("hidden");
    getRequest(HISTORY_INFO_URL).then(showHistory);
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
   * Looks up course details and adds a row representing the course to either the
   * cart or registration list.
   * @param {string} course - The course identifier.
   * @param {string} action - The list context ("cart" or "register").
   */
  function addChanges(course, action) {
    getRequest(GET_COURSE_DETAIL + course)
      .then(data => createRow(data.information, action))
      .then(row => id(action + "-table").appendChild(row));
  }

  /**
   * Builds a row describing a course for display in the cart or registration list.
   * @param {Object} data - Information about the course.
   * @param {string} type - Which list the row belongs to ("cart" or "register").
   * @returns {HTMLTableRowElement} A table row element representing the course.
   */
  function createRow(data, type) {
    let row = gen("tr");
    row.dataset.course = data.number;

    if (type === "cart") {
      addCheckboxCell(row);
    }
    addCourseInfoCells(row, data);
    addActionCell(row, type);
    return row;
  }

  /**
   * Adds a selection checkbox cell to a course row so the user can mark it for registration.
   * @param {HTMLTableRowElement} row - The row to augment with a checkbox.
   */
  function addCheckboxCell(row) {
    let checkboxCell = gen("td");
    let checkbox = gen("input");
    checkbox.type = "checkbox";
    checkbox.name = "select";
    checkbox.classList.add("register");

    checkbox.addEventListener("click", function() {
      toRegisterDrop("register", this);
    });

    checkboxCell.appendChild(checkbox);
    row.appendChild(checkboxCell);
  }

  /**
   * Adds an action control to a course row for deleting a course from the cart
   * or marking it to drop from the schedule.
   * @param {HTMLTableRowElement} row - The row to augment with an action control.
   * @param {string} type - The list context ("cart" or "register").
   */
  function addActionCell(row, type) {
    let lastRow = gen("td");
    let image = gen("img");

    if (type === "cart") {
      image.src = TRASH_IMG;
      image.classList.add("delete");
      image.addEventListener("click", () => {
        let course = row.dataset.course;
        removeFromCart(course);
        removeFromDisplay(course, "cart");
      });
    } else {
      image.src = DROP_IMG;
      image.classList.add("drop");
      image.addEventListener("click", function() {
        toRegisterDrop("drop", this);
      });
    }
    lastRow.appendChild(image);
    row.appendChild(lastRow);
  }

  /**
   * Appends standard course information cells to a row, such as number, location,
   * meeting time, days, and credits.
   * @param {HTMLTableRowElement} row - The row to receive the information cells.
   * @param {Object} data - The course information used to populate the cells.
   */
  function addCourseInfoCells(row, data) {
    row.appendChild(makeCell(data.number));
    row.appendChild(makeCell(data.location));
    row.appendChild(makeCell(data.time));
    row.appendChild(makeCell(data.weekday.join(", ")));
    row.appendChild(makeCell(data.credit));
  }

  /**
   * Creates a table cell containing the provided text.
   * @param {string} text - The text to display in the cell.
   * @returns {HTMLTableCellElement} A table cell element containing the text.
   */
  function makeCell(text) {
    let td = gen("td");
    td.textContent = text;
    return td;
  }

  /**
   * Requests data from the given URL and returns a Promise for the parsed response body.
   * @param {string} url - The endpoint to request data from.
   * @returns {Promise<Object>} A Promise that resolves to the parsed response.
   * @throws {Error} If the request cannot be completed successfully.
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
   * Sends data to the given URL and returns a Promise for the parsed response body.
   * @param {string} url - The endpoint to send data to.
   * @param {URLSearchParams|FormData|Object} info - The data to include with the request.
   * @returns {Promise<Object>} A Promise that resolves to the parsed response.
   * @throws {Error} If the request cannot be completed successfully.
   */
  async function postRequest(url, info) {
    try {
      let res = await fetch(url, {method: "POST", body: info});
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
   * Shows a user-facing error message when a request or action fails.
   * @param {Error} error - The error that was encountered.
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

  /**
   * Returns all elements matching the given selector.
   * @param {string} selector - CSS query selector.
   * @returns {object} - NodeList of DOM objects matching selector.
   */
  function qsa(selector) {
    return document.querySelectorAll(selector);
  }
})();