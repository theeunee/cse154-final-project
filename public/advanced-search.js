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
    activateAdvancedSearch();
  }

  function activateAdvancedSearch() {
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
})();

//TODO '' and ""
//TODO DATABASE taken course quarter in pastCourses& new table RegisteredCourses
