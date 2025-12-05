/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
'use strict';
(function() {
  window.addEventListener('load', init);

  function init() {
    // get courses
    // makeRequestCourseDetail();

    //activate advance search button
    let days = qsa('#weekday button');
    let genEdu = qsa('#general-education button');
    for (let i = 0; i < days.length; i++) {
      days[i].addEventListener('click', toggleColor);
    }
    for (let i = 0; i < genEdu.length; i++) {
      genEdu[i].addEventListener('click', toggleColor);
    }
    let sliderStart = id('time-slider1');
    let sliderEnd = id('time-slider2');
    sliderStart.addEventListener('input', slideOne);
    sliderEnd.addEventListener('input', slideTwo);
    fillColor();
  }

  function slideOne() {
    let sliderStart = id('time-slider1');
    let sliderEnd = id('time-slider2');
    let minGap = 10;
    if (parseInt(sliderEnd.value) - parseInt(sliderStart.value) <= minGap) {
      sliderStart.value = parseInt(sliderEnd.value) - minGap;
    }
    fillColor();
  }

  function slideTwo() {
    let sliderStart = id('time-slider1');
    let sliderEnd = id('time-slider2');
    let minGap = 10;
    if (parseInt(sliderEnd.value) - parseInt(sliderStart.value) <= minGap) {
      sliderEnd.value = parseInt(sliderStart.value) + minGap;
    }
    fillColor();
  }

  function fillColor() {
    let sliderRange = id('slider-range');
    let sliderStart = id('time-slider1');
    let sliderEnd = id('time-slider2');
    let max = parseInt(sliderStart.max);
    let min = parseInt(sliderStart.min);
    let percentStart = ((parseInt(sliderStart.value) - min) / (max - min)) * 100;
    let percentEnd = ((parseInt(sliderEnd.value) - min) / (max - min)) * 100;
    sliderRange.style.left = percentStart + '%';
    sliderRange.style.width = percentEnd - percentStart + '%';

    id('start-time').textContent = formatTime(sliderStart.value);
    id('end-time').textContent = formatTime(sliderEnd.value);
  }

  function formatTime(val) {
    let ampm;
    let hour = Math.floor(val / 60);
    let minute = val % 60;
    if (hour >= 12) {
      ampm = 'PM';
      hour = hour - 12;
    } else {
      ampm = 'AM';
    }
    if (hour === 0) {
      hour = 12;
    }
    let time = hour + ':' + minute.toString().padStart(2,'0') + ' ' + ampm;
    return time
  }

  function toggleColor(evt) {
    evt.currentTarget.classList.toggle('clicked')
  }

  //TODO make request for all courses data
  function makeRequestCourseDetail() {
    fetch('???')
      .then(statusCheck)
      .then(res => res.json())
      .then(showCourseBlock)
      .catch()
  }





  // function showCourseBlock(Info) {
  //   let courseBlock = gen('article');
  //   courseBlock.classList.add('course-block');
  //   let courseName = gen('h2');
  //   let stick = gen('hr');
  //   let prerequisites = generatePrerequisites(Info);
  //   let timeLocation= gen('p');
  //   let genEdu = gen('p');
  //   let rating = generateRatings(Info);

  //   courseBlock.appendChild(courseName);
  //   courseBlock.appendChild(stick);
  //   courseBlock.appendChild(prerequisites);
  //   courseBlock.appendChild(timeLocation);
  //   courseBlock.appendChild(genEdu);
  //   courseBlock.appendChild(rating);
  // }

  // function generatePrerequisites(Info) {
  //   let prqsPar = gen('p');
  //   let prqsSpan = gen('span');
  //   prqsSpan.classList.add('prqs');
  //   prqsPar.textContent = 'Pre-requisites: ';
  //   prqsPar.appendChild(prqsSpan);
  //   let prerequisites = Info.prerequisite;
  //   prqsSpan.textContent = '';
  //   for (let i = 0; i < prerequisites.length; i++) {
  //     prqsSpan.textContent += prerequisites[i]
  //     if (prerequisites.length - 1 !== i) {
  //       prqsSpan.textContent += ', ';
  //     }
  //   }
  //   return prqsPar;
  // }

  // function generateTimeLocation(Info) {
  //   let par = gen('p');
  // }

  // function generateRatings(Info) {
  //   let rating = gen('article');
  //   let star1 = gen('img');
  //   let star2 = gen('img');
  //   let star3 = gen('img');
  //   let star4 = gen('img');
  //   let star5 = gen('img');
  //   let totalRate = gen('span');
  //   rating.appendChild(star1);
  //   rating.appendChild(star2);
  //   rating.appendChild(star3);
  //   rating.appendChild(star4);
  //   rating.appendChild(star5);
  //   rating.appendChild(totalRate);
  //   //TODO if sth sth
  //   star1.src = 'images/star-filled.png';
  //   star2.src = 'images/star-filled.png';
  //   star3.src = 'images/star-filled.png';
  //   star4.src = 'images/star-empty.png';
  //   star5.src = 'images/star-empty.png';
  //   star1.alt = 'filled star';
  //   star2.alt = 'filled star';
  //   star1.alt = 'filled star';
  //   star4.src = 'filled star';
  //   star5.src = 'filled star';
  //   totalRate.textContent = Info.rating;
  //   return rating;
  // }


  /* ------------------------------ Helper Functions  ------------------------------ */

  /**
   * Helper function to return the response's result text if successful, otherwise
   * returns the rejected Promise result with an error status and corresponding text
   * @param {object} res - response to check for success/error
   * @return {object} - valid response if response was successful, otherwise rejected
   *                    Promise result
   */
  async function statusCheck(res) {
    if (!res.ok) {
      throw new Error(await res.text());
    }
    return res;
  }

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

//TODO '' and ""
//TODO DATABASE taken course quarter in pastCourses& new table RegisteredCourses
