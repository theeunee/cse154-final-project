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
  }

  function warn() {
    id("warning").classList.remove("hidden");
  }

  function confirm() {
    id("register-btn").removeEventListener("click", warn);
    resetCart()
  }

  function resetCart() {
    // TODO
    id("warning").classList.add("hidden");
    id("success").classList.remove("hidden");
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
})();
