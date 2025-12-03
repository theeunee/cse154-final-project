/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
'use strict';
(function() {
  window.addEventListener('load', init);

  /**
   * Setup the login button on initial page load
   */
  function init() {
    id("register-btn").addEventListener("click", warn);
    id("confirm").addEventListener("click", confirm);
    id("decline").addEventListener("click", () => {
      id("warning").classList.add("hidden");
    });
    id('to-schedule-builder').addEventListener("click", moveToScheduleBiulder);
    id('to-cart').addEventListener("click", moveToCart);
    let trashcan = qsa('.delete');
    for (let i = 0; i < trashcan.length; i++) {
      trashcan[i].addEventListener('click', removeCart)
    }
    let drop = qsa('.drop');
    for (let i = 0; i < drop.length; i++) {
      drop[i].addEventListener('click', dropCourse)
    }
  }

  function moveToCart() {
    qs('.content-wrapper').classList.remove('pressed');
    id('to-cart').classList.add('hidden');
    id('register-btn').classList.remove('hidden');
    id('to-schedule-builder').classList.remove('hidden');
  }

  function moveToScheduleBiulder() {
    qs('.content-wrapper').classList.add('pressed');
    id('to-schedule-builder').classList.add('hidden');
    id('to-cart').classList.remove('hidden');
    id('register-btn').classList.add('hidden');
  }

  //localStorage
  function removeCart() {
    localStorage.removeItem()
  }

  //TODO need a post API
  function dropCourse(evt) {
    evt.currentTarget.classList.toggle('clicked');
  }

  function warn() {
    id("warning").classList.remove("hidden");
  }

  function confirm() {
    id("register-btn").removeEventListener("click", warn);
    resetCart()
  }

  function resetCart() {
  let inCart = qsa('#cart table tbody tr');

  for (let i = 0; i < inCart.length; i++) {
    if(!inCart[i].classList.contains('column')) {
      inCart[i].remove();
    }
  }

  id("warning").classList.add("hidden");
  id("success").classList.remove("hidden");

  setTimeout(() => {
    id("success").classList.add("hidden");
  }, 2000);
}
  /* ------------------------------ Helper Functions  ------------------------------ */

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
})();

//TODO '' and ""
//TODO DATABASE taken course quarter in pastCourses& new table RegisteredCourses
