/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
'use strict';
(function() {
  const MIN_GAP = 10; // minutes
  const MIN_TIME = 480; // 8:00 AM
  const MAX_TIME = 1080; // 6:00 PM

  window.addEventListener('load', init);

  function init() {
    qsa("#general-education button").forEach(button => {
      button.classList.toggle('clicked');
      button.addEventListener("click", filterByGenEd);
    });
    qsa("#weekday button").forEach(button => {
      button.classList.toggle('clicked');
      button.addEventListener("click", filterByWeekday);
    });
    id('time-slider1').addEventListener('input', slide);
    id('time-slider2').addEventListener('input', slide);
    fillColor();
  }

  function slide() {
    let startTime = parseInt(id('time-slider1').value);
    let endTime = parseInt(id('time-slider2').value);
    if (endTime - startTime <= MIN_GAP) {
      if (this === id('time-slider1')) {
        startTime = endTime - MIN_GAP;
        id('time-slider1').value = startTime;
      } else {
        endTime = startTime + MIN_GAP;
        id('time-slider2').value = endTime;
      }
    }
    fillColor();
  }

  function fillColor() {
    let startTime = parseInt(id('time-slider1').value);
    let endTime = parseInt(id('time-slider2').value);
    let percentStart = ((startTime - MIN_TIME) / (MAX_TIME - MIN_TIME)) * 100;
    let percentEnd = ((endTime - MIN_TIME) / (MAX_TIME - MIN_TIME)) * 100;
    id('slider-range').style.left = percentStart + '%';
    id('slider-range').style.width = percentEnd - percentStart + '%';
    id('start-time').textContent = formatTime(id('time-slider1').value);
    id('end-time').textContent = formatTime(id('time-slider2').value);
  }

  function formatTime(val) {
    let hour24 = Math.floor(val / 60);
    let minute = val % 60;
    let ampm = hour24 >= 12 ? "PM" : "AM"
    let hour12 = hour24 % 12;
    if (hour12 === 0) {
      hour12 = 12;
    }
    let time = hour12 + ':' + minute.toString().padStart(2,'0') + ' ' + ampm;
    return time
  }

  function filterByGenEd() {
    let genEd = this.textContent;
    console.log(genEd);
  }

  function filterByWeekday() {
    let weekday = this.textContent;
    console.log(weekday);
  }

  function filterByTime() {
    let time = this.textContent;
    console.log(weekday);
  }

})();

//TODO '' and ""
//TODO DATABASE taken course quarter in pastCourses& new table RegisteredCourses
