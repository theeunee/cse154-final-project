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
    let url = !search
      ? CLASS_INFO_URL
      : CLASS_INFO_URL + "?search=" + search;
    getRequest(url)
      .then(data => displayCourses(data.courses));
  }

  function displayCourses(courses) {
    for (let i = 0; i < courses.length; i++) {
      let courseBlock = createCourseBlock(courses[i]);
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
    block.classList.add("course-block");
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
})();
