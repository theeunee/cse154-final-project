/**
 * Name: Lucy, Yorika
 * Date: November 1st, 2025
 * Section: AB, AC
 * The index.js for the homepage that allows existing users to sign in
 * and access their personal course enrollment account.
 */
"use strict";
(function (){

  const API_URL = "/lurika/user";
  const username = document.cookie.split('=')[1];

  window.addEventListener('load', init);

  /** Acticate the sidebar button and adv-search-btn */
  function init() {
    id("login").addEventListener("click", signIn);
    id('cart-btn').addEventListener('click', toggleCart);
    if (!username)  {
      id("username").textContent = "Guest";
    } else {
      id("username").textContent = username;
    }
  }

  function signIn(event) {
    event.preventDefault();
    let info = new FormData(id("login-form"));

    fetch(API_URL, {method: "POST", body: info})
      .then(statusCheck)
      .then(res => res.json())
      .then(display)
      .catch(function() {
        id("error").classList.remove("hidden");
    })
  }

  function display() {
    qs("title").textContent = "Home";
    id("username").textContent = username;
    id("nav-bar").classList.remove("hidden");
    id("navigation").classList.remove("hidden");
    id("login-page").classList.add("hidden");
    id("error").classList.add("hidden");
  }

  /** Toggle cart when sidebar are clicked */
  function toggleCart() {
    id('cart').classList.toggle('open');
    qs('main').classList.toggle('shifted');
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