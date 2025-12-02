/**
 * Name: Lucy, Yorika
 * Date: November 1st, 2025
 * Section: AB, AC
 * The home.js for the homepage that allows existing users to sign in
 * and access their personal course enrollment account.
 */
'use strict';
(function() {
  window.addEventListener('load', init);

  /**
   * Setup the login button on initial page load
   */
  function init() {
    id("login").addEventListener("click", signIn);
  }

  /**
   * signIn - Signs the user in based on username and password inputs
   */
  function signIn(event) {
    event.preventDefault();
    let info = new FormData(qs("form"));

    fetch(API_URL, {method: "POST", body: info})
      .then(statusCheck)
      .then(res => res.json())
      .then(display)
      .catch(function() {
        id("error").classList.remove("hidden");
    })
  }

  function display(res) {
    //TODO account → username
    qs('title').textContent = 'Home';
    id("nav-bar").classList.remove("hidden");
    id("navigation").classList.remove("hidden");
    id("login-page").classList.add("hidden");
    id("error").classList.add("hidden");
  }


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
})();
