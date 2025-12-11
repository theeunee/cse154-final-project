/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
"use strict";
(function() {
  const CLASS_INFO_URL = "/lurika/courses";
  const MIN_GAP = 10; // minutes
  const MIN_TIME = 480; // 8:00 AM
  const MAX_TIME = 1080; // 6:00 PM

  window.addEventListener("load", init);

  /**
   * Sets up initial view, event listeners for search, filters, and layout toggles.
   */
  function init() {
    showCourses();
    fillColor();
    initialize();
  }

  /**
   * Helper to bind specific event listeners for UI elements like the slider and search bar.
   */
  function initialize() {
    id("search-button").addEventListener("click", showCourses);
    id("cart-btn").addEventListener("click", showCart);
    qsa(".layout-btn").forEach(button => {
      button.addEventListener("click", showLayout);
    });
    id("search").addEventListener("keydown", function(event) {
      if (event.key === "Enter") {
        showCourses();
      }
    });
    qsa(".filter button").forEach(button => {
      button.addEventListener("click", function() {
        this.classList.toggle("clicked");
        applyFilters();
      });
    });
    qsa("#time-slider input").forEach(slider => slider.addEventListener("input", () => {
      slide();
      applyFilters();
    }));
  }

  /**
   * Toggles between list view and grid view layouts.
   */
  function showLayout() {
    id("courses-container").classList.toggle("list-view");
    qsa(".layout-btn").forEach(btn => {
      btn.classList.toggle("hidden");
    });
  }

  /**
   * Toggles the visibility of the cart sidebar and shifts the main content area.
   */
  function showCart() {
    id("cart").classList.toggle("open");
    qs("main").classList.toggle("shifted");
  }

  /**
   * Fetches courses based on the search input and updates the display.
   * If the search bar is empty, fetches all courses.
   */
  function showCourses() {
    id("courses-container").innerHTML = "";
    let search = id("search").value;
    let url = !search ?
      CLASS_INFO_URL :
      CLASS_INFO_URL + "?search=" + search;
    getRequest(url)
      .then(data => {
        displayCourses(data.courses);
        setCart();
      });
    }

  /**
   * Filters the currently displayed course blocks based on selected tags (GenEd, Weekday)
   * and the time slider range. Toggles the 'hidden' class on unmatched courses.
   */
  function applyFilters() {
    let genEdSelected = [];
    let weekdaySelected = [];
    let startTime = parseInt(id("time-slider1").value);
    let endTime = parseInt(id("time-slider2").value);

    qsa("#general-education .clicked").forEach(button => {
      genEdSelected.push(button.textContent.trim());
    });
    qsa("#weekday .clicked").forEach(button => {
      weekdaySelected.push(button.textContent.trim());
    });
    qsa(".course-block").forEach(course => {
      let matchesGenEd =
        genEdSelected.length === 0 ||
        genEdSelected.some(key => course.classList.contains(key));
      let matchesWeekday =
        weekdaySelected.length === 0 ||
        weekdaySelected.some(key => course.classList.contains(key));

      let courseStart = Number(course.dataset.startMinutes);
      let courseEnd = Number(course.dataset.endMinutes);
      let matchesTime = courseStart >= startTime && courseEnd <= endTime;
      if (matchesGenEd && matchesWeekday && matchesTime ) {
        course.classList.remove("hidden");
      } else {
        course.classList.add("hidden");
      }
    });
  }

  /**
   * Handles the dual-handle slider logic, ensuring handles don't cross each other
   * and maintaining a minimum gap. Updates the slider UI.
   */
  function slide() {
    let startTime = parseInt(id("time-slider1").value);
    let endTime = parseInt(id("time-slider2").value);
    if (endTime - startTime <= MIN_GAP) {
      if (this === id("time-slider1")) {
        startTime = endTime - MIN_GAP;
        id("time-slider1").value = startTime;
      } else {
        endTime = startTime + MIN_GAP;
        id("time-slider2").value = endTime;
      }
    }
    fillColor();
  }

  /**
   * Iterates through the provided list of courses and appends them to the course container.
   * @param {Array<Object>} courses - The array of course objects to display.
   */
  function displayCourses(courses) {
    for (let i = 0; i < courses.length; i++) {
      let courseBlock = createCourseBlock(courses[i]);
      id("courses-container").appendChild(courseBlock);
    }
  }

  /**
   * Creates a DOM element representing a single course block.
   * @param {Object} data - The data object for a specific course.
   * @returns {HTMLElement} The constructed article element for the course.
   */
  function createCourseBlock(data) {
    let block = gen("article");
    addCourseMetadata(block, data);

    let section = gen("section");
    appendCourseContent(section, data);
    let stars = createStar(data.rating);
    section.appendChild(stars);
    section.classList.add("click-to-detail");
    section.addEventListener("click", function() {
      localStorage.setItem("courseName", this.parentElement.id);
      window.open("course-detail.html", "_blank");
    });
    block.appendChild(section);

    let button = createButton(data.number);
    block.appendChild(button);
    return block;
  }

  /**
   * Creates and appends the detailed text content (title, prerequisites, time, etc.)
   * to the course block section.
   * @param {HTMLElement} block - The section element to append content to.
   * @param {Object} data - The course information object.
   */
  function appendCourseContent(block, data) {
    let title = gen("h2");
    title.textContent = data.number + " ";
    let name = gen("span");
    name.classList.add("course-name");
    name.textContent = data.name;
    let credit = gen("span");
    credit.classList.add("credit");
    credit.textContent = " (" + data.credit + ")";
    title.appendChild(name);
    title.appendChild(credit);

    let prerequisite = gen("p");
    prerequisite.textContent = "Prerequisites: ";
    prerequisite.textContent += data.prerequisite === null ? data.prerequisite.join(", ") : "None";

    let timeLocation = gen("p");
    timeLocation.textContent = "Time & Location: ";
    let weekday = gen("span");
    weekday.classList.add("weekday");
    weekday.textContent = data.weekday.join(", ");
    let time = gen("span");
    time.classList.add("time");
    time.textContent = " " + data.time;
    let location = gen("span");
    location.classList.add("location");
    location.textContent = " [" + data.location + "]";
    timeLocation.appendChild(weekday);
    timeLocation.appendChild(time);
    timeLocation.appendChild(location);

    let genEdu = gen("p");
    genEdu.textContent = ("General Education: " + data.general) ? data.general.join(", ") : "None";

    block.appendChild(title);
    block.appendChild(gen("hr"));
    block.appendChild(prerequisite);
    block.appendChild(timeLocation);
    block.appendChild(genEdu);
  }

  /**
   * Adds metadata (start/end times, classification tags) to the course block's
   * dataset and class list to enable filtering.
   * @param {HTMLElement} block - The course article element.
   * @param {Object} data - The course information object.
   * @returns {HTMLElement} The modified course block.
   */
  function addCourseMetadata(block, data) {
    let [startTime, endTime] = data.time.split(" - ");
    let startMinutes = timeStrToMinutes(startTime);
    let endMinutes = timeStrToMinutes(endTime);
    block.dataset.startMinutes = startMinutes;
    block.dataset.endMinutes = endMinutes;
    data.general.forEach(general => { block.classList.add(general) });
    data.weekday.forEach(weekday => { block.classList.add(weekday) });
    block.classList.add("course-block");
    block.id = data.number;
    return block;
  }

  /**
   * Generates a visual star rating component based on the course's rating.
   * @param {number|null} rating - The numerical rating (0-5) or null if no ratings exist.
   * @returns {HTMLElement} The DOM element containing the star visualization.
   */
  function createStar(rating) {
    let block = gen("article");
    if (rating === null) {
      let noRating = gen("p");
      noRating.textContent = "No ratings yet.";
      block.appendChild(noRating);
      return block;
    }

    let ratingRounded = gen("span");
    ratingRounded.textContent = Math.round(rating) + "/5";

    let outerStar = gen("div");
    outerStar.id = "star-outer";
    let innerStar = gen("div");
    innerStar.id = "star-inner";
    innerStar.style.width = (rating / 5) * 100 + "%";
    outerStar.appendChild(innerStar);

    block.appendChild(outerStar);
    block.appendChild(ratingRounded);
    return block;
  }

  /**
   * Creates an "Add to Cart" button for a specific course.
   * @param {string} course - The course number/ID.
   * @returns {HTMLButtonElement} The created button element.
   */
  function createButton(course) {
    let button = gen("button");
    button.textContent = "Add to Cart";
    button.type = "button";
    button.id = "add-cart";
    button.dataset.course = course;
    button.addEventListener("click", addToCart);
    return button;
  }

  /**
   * Updates the visual fill color and text labels of the dual-handle time slider
   * based on the current values.
   */
  function fillColor() {
    let startTime = parseInt(id("time-slider1").value);
    let endTime = parseInt(id("time-slider2").value);
    let percentStart = ((startTime - MIN_TIME) / (MAX_TIME - MIN_TIME)) * 100;
    let percentEnd = ((endTime - MIN_TIME) / (MAX_TIME - MIN_TIME)) * 100;
    id("slider-range").style.left = percentStart + "%";
    id("slider-range").style.width = percentEnd - percentStart + "%";
    id("start-time").textContent = formatTime(id("time-slider1").value);
    id("end-time").textContent = formatTime(id("time-slider2").value);
  }

  /**
   * Formats a time value (in minutes from midnight) into a 12-hour string (e.g., "1:30 PM").
   * @param {number} val - The time in minutes.
   * @returns {string} The formatted time string.
   */
  function formatTime(val) {
    let hour24 = Math.floor(val / 60);
    let minute = val % 60;
    let ampm = hour24 >= 12 ? "PM" : "AM"
    let hour12 = hour24 % 12;
    if (hour12 === 0) {
      hour12 = 12;
    }
    let time = hour12 + ":" + minute.toString().padStart(2,"0") + " " + ampm;
    return time
  }

  /**
   * Converts a time string (e.g., "2:30 PM") into total minutes from midnight.
   * Handles 12-hour AM/PM conversion.
   * @param {string} string - The time string to convert.
   * @returns {number} Time in minutes.
   */
  function timeStrToMinutes(string) {
    let [time, ampm] = string.split(" ");
    let [hour, minute] = time.split(":");
    hour = Number(hour)
    minute = Number(minute)
    if (ampm === "PM" && hour !== 12) { hour += 12; }
    if (ampm === "AM" && hour === 12) { hour = 0; }
    return hour * 60 + minute;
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
