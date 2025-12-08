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

  function init() {
    showCourses();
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
    qsa("#general-education button").forEach(button => {
      button.addEventListener("click", function() {
        this.classList.toggle("clicked");
        applyFilters();
      });
    });
    qsa("#weekday button").forEach(button => {
      button.addEventListener("click", function () {
        this.classList.toggle("clicked");
        applyFilters();
      });
    });
    id("time-slider1").addEventListener("input", function() {
      slide();
      applyFilters();
    });
    id("time-slider2").addEventListener("input", function() {
      slide();
      applyFilters();
    });
    fillColor();
  }

  function showLayout() {
    id("courses-container").classList.toggle("list-view");
    qsa(".layout-btn").forEach(btn => {
      btn.classList.toggle("hidden");
    });
  }

  function showCart() {
    id("cart").classList.toggle("open");
    qs("main").classList.toggle("shifted");
  }

  function showCourses() {
    id("courses-container").innerHTML = "";
    let search = id("search").value;
    let url = !search
      ? CLASS_INFO_URL
      : CLASS_INFO_URL + "?search=" + search;
    getRequest(url)
      .then(data => {
        displayCourses(data.courses);
      });
  }

  function applyFilters() {
    let genEdSelected = [];
    let weekdaySelected = [];
    let startTime = parseInt(id("time-slider1").value);
    let endTime = parseInt(id("time-slider2").value);

    qsa("#general-education .clicked").forEach(button => {
      genEdSelected.push(button.textContent.trim());
    })
    qsa("#weekday .clicked").forEach(button => {
      weekdaySelected.push(button.textContent.trim());
    })

    console.log("genEdSelected: " + genEdSelected)
    console.log("weekdaySelected: " + weekdaySelected)
    console.log("startTime: " + startTime)
    console.log("endTime: " + endTime)

    qsa(".course-block").forEach(course => {
      let matchesGenEd =
        genEdSelected.length === 0 ||
        genEdSelected.some(key => course.classList.contains(key));
      let matchesWeekday =
        weekdaySelected.length === 0 ||
        weekdaySelected.some(key => course.classList.contains(key));

      let courseStart = Number(course.dataset.startMinutes);
      let courseEnd = Number(course.dataset.endMinutes);
      let matchesTime = courseEnd >= startTime && courseStart <= endTime;
        console.log("Does " + course.id + " matchesGenEd: " + matchesGenEd)
        console.log("Does " + course.id + " matchesWeekday: " + matchesWeekday)
        console.log("Does " + course.id + " matchesTime: " + matchesTime)
        console.log(course.id + " courseStart: " + courseStart)
        console.log(course.id + " courseEnd: " + courseEnd)

      if (matchesGenEd && matchesWeekday && matchesTime ) {
        course.classList.remove("hidden");
      } else {
        course.classList.add("hidden");
      }
    });
  }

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

  function displayCourses(courses) {
    for (let i = 0; i < courses.length; i++) {
      let courseBlock = createCourseBlock(courses[i]);
      courseBlock.classList.add("course-block");
      courseBlock.addEventListener("click", openCourseDetail);
      id("courses-container").appendChild(courseBlock);
    }
  }

  function createCourseBlock(data) {
    let block = gen("article");
    let title = gen("h2");
    title.textContent = data.name + " (" + data.credit + ")";
    let prerequisite = gen("p");
    prerequisite.textContent = "Prerequisites: ";
    prerequisite.textContent += data.prerequisite === null ? data.prerequisite.join(", ") : "None";
    let timeLocation = gen("p");
    timeLocation.textContent = "Time & Location: "
      + data.time + " " + data.weekday.join(", ") + " [" + data.location + "]";
    let genEdu = gen("p");
    genEdu.textContent = "General Education: " + data.general ? data.general.join(", ") : "None";

    let stars = createStar(data.rating);
    let button = createButton();
    block.appendChild(title);
    block.appendChild(gen("hr"));
    block.appendChild(prerequisite);
    block.appendChild(timeLocation);
    block.appendChild(genEdu);
    block.appendChild(stars);
    block.appendChild(button);

    let [startTime, endTime] = data.time.split(" - ");
    let startMinutes = timeStrToMinutes(startTime);
    let endMinutes = timeStrToMinutes(endTime);
    block.dataset.startMinutes = startMinutes;
    block.dataset.endMinutes = endMinutes;
      console.log(data.number + " startTime: " + startTime)
      console.log(data.number + " endTime: " + endTime)
      console.log(data.number + " startMinutes: " + startMinutes)
      console.log(data.number + " endMinutes: " + endMinutes)
      console.log("===============================")
    data.general.forEach(general => { block.classList.add(general) });
    data.weekday.forEach(weekday => { block.classList.add(weekday) });
    block.id = data.number;
    return block;
  }

  function openCourseDetail() {
    localStorage.setItem("courseName", this.id);
    window.open("course-detail.html", "_blank");
  }

  function createButton() {
    let button = gen("button");
    button.textContent = "Add to Cart";
    button.type = "button";
    button.id = "add-cart";
    // button.addEventListener("click", addToCart); // TODO
    return button;
  }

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
    block.appendChild(ratingRounded)
    return block;
  }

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

  function timeStrToMinutes(string) {
      console.log("string: " + string)
    let [time, ampm] = string.trim().split(" ")[0];
    let [hour, minute] = time.split(":");
      console.log("- time: " + time);
      console.log("- ampm: " + ampm)
      console.log("- hour: " + hour)
      console.log("- minute: " + minute)
    if (ampm === "PM" && hour !== 12) { hour += 12; }
    if (ampm === "AM" && hour === 12) { hour = 0; }
      console.log("- hour after: " + hour);
    return hour * 60 + minute;
  }
})();
