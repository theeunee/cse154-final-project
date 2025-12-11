/**
 * Name: Lucy, Yorika
 * Date: November 1st, 2025
 * Section: AB, AC
 * The index.js for the homepage that allows existing users to sign in
 * and access their personal course enrollment account.
 */
"use strict";
(function (){
  window.addEventListener("load", init);

  /**
   * Initializes the page by retrieving the username from cookies and displaying it.
   * Defaults to "Guest" if no username cookie is found.
   */
  function init() {
    let username = getCookie("username");
    if (!username)  {
      id("username").textContent = "Guest";
    } else {
      id("username").textContent = username;
    }
  }
  /**
   * Retrieves the value of a cookie by its name.
   * @param {string} name - The name of the cookie to retrieve.
   * @returns {string|null} The value of the cookie if found, otherwise null.
   */
  function getCookie(name) {
    return document.cookie
      .split("; ")
      .find(row => row.startsWith(name + "="))
      ?.split("=")[1] || null;
  }

  /**
   * id helper function
   * @param {String} idName name of id
   * @return {Object} element with id name
   */
  function id(idName) {
    return document.getElementById(idName);
  }
})();