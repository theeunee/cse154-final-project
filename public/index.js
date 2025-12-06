"use strict";
(function () {
  window.getCookie = getCookie;
  window.getRequest = getRequest;
  window.postRequest = postRequest;
  window.id = id;
  window.qs = qs;
  window.qsa = qsa;
  window.gen = gen;

  function getCookie(name) {
    return document.cookie
      .split("; ")
      .find(row => row.startsWith(name + "="))
      ?.split("=")[1] || null;
  }

  async function getRequest(url) {
    id("loader").classList.remove("hidden");
    try {
      let res = await fetch(url);
      await statusCheck(res);
      let data = await res.json();
      id("loader").classList.add("hidden");
      return data;
    } catch (error) {
      handleError(error);
      id("loader").classList.add("hidden");
      throw error;
    }
  }

  async function postRequest(url, info) {
    id("loader").classList.remove("hidden");
    try {
      let res = await fetch(url, {method: "POST", body: info});
      await statusCheck(res);
      let data = await res.json();
      id("loader").classList.add("hidden");
      return data;
    } catch (error) {
      handleError(error);
      id("loader").classList.add("hidden");
      throw error;
    }
  }

  /**
   * Helper function to return the response's result text if successful, otherwise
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

  function handleError(error) {
    if (error.status === 404) {
      window.open("not-found.html", "_self");
    }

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

  /**
   * Returns all elements matching the given selector.
   * @param {string} selector - CSS query selector.
   * @returns {object} - NodeList of DOM objects matching selector.
   */
  function qsa(selector) {
    return document.querySelectorAll(selector);
  }

  /**
   * Returns a new DOM element with the given tag name.
   * @param {string} tagName - The HTML tag name to create
   * @returns {HTMLElement} - The newly created HTML element
   */
  function gen(tagName) {
    return document.createElement(tagName);
  }
})();