/**
 * Name: Lucy, Yorika
 * Date: November 1st, 2025
 * Section: AB, AC
 * The index.js for the homepage that allows existing users to sign in
 * and access their personal course enrollment account.
 */
"use strict";
(function (){
  const API_URL = "/lurika/user/login";

  window.addEventListener("load", init);

  /**
   * Initializes the homepage, checks for existing login cookies, and sets up listeners.
   */
  function init() {
    id("login").addEventListener("click", signIn);
    id("show-password").addEventListener("click", showPassword);
    if (getCookie("username")) {
      display();
    }
  }

  /**
   * Handles the sign-in form submission.
   * Prevents default submission, gathers form data, and sends a POST request.
   * @param {Event} event - The click event.
   */
  function signIn(event) {
    event.preventDefault();
    let info = new FormData(id("login-form"));
    postRequest(API_URL, info).then(display);
  }

  /**
   * Toggles the password input field type between "password" and "text".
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
   * Updates the UI to show the logged-in state (hides login form, shows nav bar).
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
   * Sends data to the given URL using the POST method.
   * @param {string} url - The URL to send data to.
   * @param {FormData|string} info - The body of the request (e.g., FormData).
   * @returns {Promise<Object>} A promise that resolves to the JSON response data.
   * @throws {Error} Throws an error if the network request fails.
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
   * Helper function to return the response"s result text if successful, otherwise
   * returns the rejected Promise result with an error status and corresponding text
   * @param {object} res - response to check for success/error
   * @return {object} - valid response if response was successful, otherwise rejected
   *                    Promise result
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
   * Handles errors during fetch requests by logging them and displaying a user-friendly message.
   * @param {Error} error - The error object thrown.
   */
  function handleError(error) {
    console.error(error)
    id("error").textContent = error.message || "An error occurred.";
    id("error").classList.remove("hidden");
  }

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
})();