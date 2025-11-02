/**
 * Name: Lucy, Yorika
 * Date: November 1st, 2025
 * Section: AB, AC
 * The index.js for the homepage that allows existing users to sign in
 * and access their personal course enrollment account.
 */
"use strict";
(function (){

  window.addEventListener('load', init);

  /** Acticate the sidebar button and adv-search-btn */
  function init() {
    id('sidebar').addEventListener('click', toggleCart);
    id('adv-search-btn').addEventListener('click', toggleSearch);
  }
  /** Toggle cart when sidebar are clicked */
  function toggleCart() {
    id('cart').classList.toggle('open');
    qs('main').classList.toggle('shifted');
  }

  /** display more info when advanced search button are clicked */
  function toggleSearch() {
    id('advanced-search').classList.toggle('adv-search-hidden');
  }

  /*------------------------- Helper function -------------------------*/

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

  // /**
  //  * Returns an array of elements matching the given query.
  //  * @param {string} query - CSS query selector.
  //  * @returns {array} - Array of DOM objects matching the given query.
  //  */
  // function qsa(query) {
  //   return document.querySelectorAll(query);
  // }

  // /**
  //  * Returns a new DOM element with the given tag name.
  //  * @param {string} tagName - The HTML tag name to create
  //  * @returns {HTMLElement} - The newly created HTML element
  //  */
  // function gen(tagName) {
  //   return document.createElement(tagName);
  // }
})();