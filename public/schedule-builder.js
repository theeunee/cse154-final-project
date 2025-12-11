/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
"use strict";
(function() {
  const GET_COURSE_DETAIL = "/lurika/detail/"
  window.addEventListener("load", init);

  function init() {
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems.forEach(course => {
      getRequest(GET_COURSE_DETAIL + course)
        .then(data => createScheduleListElement(data.information))
        .then(listItem => qs("#inCart ul").appendChild(listItem));
    })
    id("to-schedule-builder").addEventListener("click", moveToScheduleBiulder);
    id("to-cart").addEventListener("click", moveToCart);
  }

  function createScheduleListElement(data) {
    let li = gen("li");
    let checkbox = gen("input");
    checkbox.type = "checkbox";
    checkbox.id = data.number;
    checkbox.addEventListener("change", function() {
      toggleCourseOnSchedule(data, this.checked);
    });
    let span = gen("span");
    span.textContent = `${data.number} ${data.weekday.join(", ")} ${data.time}`;
    li.appendChild(checkbox);
    li.appendChild(span);
    return li;
  }

  function toggleCourseOnSchedule(course, isChecked) {
      addCourseBlocks(course);
    if (isChecked) {
      // let conflictingCourse = findConflict(course);
      addCourseBlocks(course);
    } else {
      removeCourseBlocks(course);
    }
  }

  function findConflict(newCourse) {

  }

  function removeCourseBlocks(course) {
    let className = `.block-${course.number.replace(/\s+/g, '')}`;
    let blocks = qsa(className);
    blocks.forEach(block => block.remove());
  }

  function addCourseBlocks(course) {
    let timeRange = parseTimeRange(course.time);
    if (timeRange) {
      course.weekday.forEach(day => {
        showBlock(day, timeRange, course.number);
      });
    }
  }

  function showBlock(day, timeRange, courseNumber) {
    let dayIndex = getDayIndex(day);
    let block = gen("div");
    block.textContent = courseNumber;
    block.classList.add("course-block");
    block.classList.add(`block-${courseNumber.replace(/\s+/g, '')}`);
    let startMinutesFrom8am = timeRange.start - 480;
    block.style.left = (dayIndex * 20) + "%";
    block.style.width = "20%";
    block.style.top = (startMinutesFrom8am / 600 * 100) + "%";
    block.style.height = (timeRange.duration / 600 * 100) + "%";
    id("schedule-overlay").appendChild(block);
  }

  function getDayIndex(dayString) {
    let days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    return days.findIndex(d => dayString.includes(d));
  }

  function parseTimeRange(timeStr) {
    let parts = timeStr.split("-");
    let start = parseToMinutes(parts[0].trim());
    let end = parseToMinutes(parts[1].trim());
    let duration =  end - start
    return { "start": start, "duration": duration };
  }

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

  function moveToCart() {
    qs(".content-wrapper").classList.remove("pressed");
    id("to-cart").classList.add("hidden");
    id("register-btn").classList.remove("hidden");
    id("to-schedule-builder").classList.remove("hidden");
    setTimeout(() => {
      id("tran-history").classList.remove("hidden");
    }, 150);
  }

  function moveToScheduleBiulder() {
    qs(".content-wrapper").classList.add("pressed");
    id("to-schedule-builder").classList.add("hidden");
    id("to-cart").classList.remove("hidden");
    id("register-btn").classList.add("hidden");
    id("tran-history").classList.add("hidden");
  }
})();
//TODO DATABASE taken course quarter in pastCourses& new table RegisteredCourses
