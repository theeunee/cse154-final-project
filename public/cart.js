/**
 * Name: Lucy, Yorika
 * Section: AB, AC
 * Shared cart utilities for loading, displaying, and updating the course cart
 * across pages.
 */

"use strict";
(function() {
  const CROSS = "images/delete-button-in-cart.svg";
  const GET_COURSE_DETAIL = "/lurika/detail/";
  window.setCart = setCart;
  window.addToCart = addToCart;
  window.removeFromCart = removeFromCart;

  /**
   * Restores saved cart items and displays them in the cart sidebar when the page loads.
   */
  function setCart() {
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems.forEach(courseNum => {
      getRequest(GET_COURSE_DETAIL + courseNum)
        .then(data => displayNewItem(data.information));
    });
    id("cart-arrow").addEventListener("click", () => {
      window.open("registration.html", "_blank");
    });
  }

  /**
   * Adds the selected course to local storage "cart" if not already present.
   * Triggered by button clicks on other pages.
   */
  function addToCart() {
    let course = this.dataset.course;
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    if (cartItems.length === 0) {
      id("cart-container").innerHTML = "";
    }
    let alreadyInCart = cartItems.includes(course);
    if (!alreadyInCart) {
      cartItems.push(course);
      localStorage.setItem("cart", JSON.stringify(cartItems));
      getRequest(GET_COURSE_DETAIL + course)
        .then(data => displayNewItem(data.information));
    }
  }

  /**
   * Removes the specified course from the local storage "cart" array.
   * @param {string} course - The course number to remove.
   */
  function removeFromCart(course) {
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems = cartItems.filter(item => item !== course);
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }

  /**
   * Creates and appends a DOM element for a new item in the cart sidebar.
   * @param {Object} item - The course information object.
   */
  function displayNewItem(item) {
    let newItemBlock = gen("article");
    newItemBlock.classList.add("cart-block");
    newItemBlock.dataset.course = item.number;

    let title = gen("p");
    let name = gen("p");
    let time = gen("p");
    title.textContent = item.number + " " + item.credit;
    name.textContent = item.name;
    time.textContent = item.weekday + " " + item.time;

    let cross = gen("img");
    cross.src = CROSS;
    cross.alt = "delete button";
    cross.classList.add("del-btn");
    cross.addEventListener("click", () => {
      removeFromCart(item.number);
      newItemBlock.remove();
    });

    newItemBlock.appendChild(cross);
    newItemBlock.appendChild(title);
    newItemBlock.appendChild(name);
    newItemBlock.appendChild(time);
    id("cart-container").appendChild(newItemBlock);
  }

  /**
   * Fetches data from the given URL using the GET method.
   * @param {string} url - The URL to request data from.
   * @returns {Promise<Object>} A promise that resolves to the JSON response data.
   * @throws {Error} Throws an error if the network request fails or status is not ok.
   */
  async function getRequest(url) {
    try {
      let res = await fetch(url);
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
   * Returns a new DOM element with the given tag name.
   * @param {string} tagName - The HTML tag name to create
   * @returns {HTMLElement} - The newly created HTML element
   */
  function gen(tagName) {
    return document.createElement(tagName);
  }
})();
