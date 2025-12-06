/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
'use strict';
(function() {
  const COURSE_INFO_URL = "/lurika/detail";
  const RATINGS_INFO_URL = "/lurika/rating";
  const COURSE = window.localStorage.getItem("courseName");
  const FIELDS = ["Entertainment", "Difficulty", "Usefulness", "Workload"];

  window.addEventListener('load', init);

  function init() {
    getRequest(COURSE_INFO_URL + "/" + COURSE)
      .then(result => {
        showCourseDetail(result.general_information);
        showRatingDetail(result.average_rating);
      });
  }

  function showCourseDetail(info) {
    id("course-name").textContent = info.name + " (" + info.credit + ")";
    id("professor").textContent = info.professor;
    id("description").textContent = info.description;
    id("prerequisite").textContent = info.prerequisite === null ? info.prerequisite.join(", ") : "None";
    id("time").textContent = info.time + " " + info.weekday.join(", ");
    id("location").textContent = info.location;
    id("location").href += info.location.split(" ")[0];
    id("gen-edu").textContent = info.general ? info.general.join(", ") : "None";
  }

  function showRatingDetail(result) {
    if (result === null) {
      id("ratings-overview").innerHTML = "";
      let message = gen("h2").textContent = "No ratings yet.";
      message.id = "no-ratings";
      id("ratings-overview").appendChild(message);
    } else {
      for (let field in result) { showRatings(result, field); }
      qs("#average-rating h2").textContent = result.overall;
      id("average-wta").textContent = result.again + "%";
      id("student-reviews").innerHTML = "";
      getRequest(RATINGS_INFO_URL + "/" + COURSE)
        .then(result => displayReviews(result.ratings));
    }
  }

  function showRatings(result, field) {
    let percent = result[field]/5 * 100;
    qs("." + field + " .percentage").textContent = percent + "%";
    qs("." + field + " .donut-ring").style.setProperty = ("--percent", percent);
  }

  function displayReviews(reviews) {
    for (let i = 0; i < reviews.length; i++) {
      let block = gen("article");

      let student = gen("section");
      let name = gen("p");
      let date = gen("p");
      name.textContent = reviews[i].anonymous_name;
      date.textContent = reviews[i].date;
      student.appendChild(name);
      student.appendChild(date);
      student.classList.add("student-info");

      let rating = gen("section");
      for (i = 0; i < FIELDS.length; i++) { rating.appendChild(createRate(i, reviews[i])); }
      rating.classList.add("rating");

      let review = gen("section");
      let comment = gen("p");
      let again = gen("p");
      comment.textContent = reviews[i].review;
      again.textContent = "Would take again: " + (reviews[i].would_take_again ? "Yes" : "No");
      review.appendChild(comment);
      review.appendChild(again);
      review.classList.add("review");

      block.appendChild(student);
      block.appendChild(rating);
      block.appendChild(review);
      block.classList.add("review-block");
      id("student-reviews").appendChild(block);
    }
  }

  function createRate(index, reviews) {
    let field = gen("p");
    let rate = gen("span");
    field.textContent = FIELDS[index];
    rate.textContent = reviews[field.toLowerCase()];
    rate.classList.add("rate");
    field.appendChild(rate);
    return field;
  }
})();
