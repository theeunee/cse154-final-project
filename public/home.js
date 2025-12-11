/**
 * Name: Lucy, Yorika
 * Section: AB, AC
 * This file manages the login flow and initial page state for the Lurika site.
 */
"use strict";
(function (){
  const API_URL = "/lurika/user/login";

  window.addEventListener("load", init);


  /**
   * Initializes the login page and sets up event handlers for user interactions.
   */
  function init() {
    id("login").addEventListener("click", signIn);
    id("show-password").addEventListener("click", showPassword);
    if (getCookie("username")) {
      display();
    }
  }

  /**
   * Handles a login attempt by sending the form data to the server.
   * @param {Event} event - The click event for the login button.
   */
  function signIn(event) {
    event.preventDefault();
    let info = new FormData(id("login-form"));
    postRequest(API_URL, info).then(display);
  }

  /**
   * Toggles whether the password input is shown or hidden to the user.
   */
  function showPassword() {
    let password = id("password")
    if (password.type === "password") {
      password.type = "text";
    } else {
      password.type = "password";
    }
  }

  /**
   * Updates the page to reflect that the user is logged in.
   */
  function display() {
    id("username").textContent = getCookie("username");
    qs("title").textContent = "Home";
    id("nav-bar").classList.remove("hidden");
    id("navigation").classList.remove("hidden");
    id("login-page").classList.add("hidden");
    id("error").classList.add("hidden");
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
   * Sends data to a backend endpoint and returns a Promise for the parsed response.
   * @param {string} url - The endpoint to send the data to.
   * @param {FormData|string} info - The data to send with the request.
   * @returns {Promise<Object>} A Promise that resolves to the parsed response data.
   * @throws {Error} If the request cannot be completed successfully.
   */
  async function postRequest(url, info) {
    try {
      let res = await fetch(url, {method: "POST", body: info});
      await statusCheck(res);
      let data = await res.json();
      return data;
    } catch (error) {
      handleError(error);
      throw error;
    }
  }


  /**
   * Validates a network response and throws an error if the response indicates failure.
   * @param {Response} res - The response object to validate.
   * @returns {Response} The same response object if it is successful.
   * @throws {Error} If the response status is not successful.
   */
  async function statusCheck(res) {
    if (!res.ok) {
      let message = await res.text();
      let error = new Error(message);
      error.status = res.status;
      throw error;
    }
    return res;
  }

  /**
   * Displays a user-facing error message when a request or action fails.
   * @param {Error} error - The error that was thrown.
   */
  function handleError(error) {
    console.error(error)
    id("error").textContent = error.message || "An error occurred.";
    id("error").classList.remove("hidden");
  }

  /**
   * Returns the DOM element with the given id.
   * @param {string} idName - The id of the element to select.
   * @returns {HTMLElement|null} The DOM element with the matching id, or null if none exists.
   */
  function id(idName) {
    return document.getElementById(idName);
  }

  /**
   * Returns the first DOM element that matches the given CSS selector.
   * @param {string} selector - The CSS selector to query.
   * @returns {Element|null} The first matching element, or null if none exist.
   */
  function qs(selector) {
    return document.querySelector(selector);
  }
})();