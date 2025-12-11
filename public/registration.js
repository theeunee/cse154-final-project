
"use strict";
(function() {
  const TRASH_IMG = "images/trash-can.png";
  const DROP_IMG = "images/drop.png";
  const GET_COURSE_DETAIL = "/lurika/detail/"
  const REGISTERED_INFO_URL = "/lurika/user/course";
  const HISTORY_INFO_URL = "/lurika/user/history";
  const REGISTER_URL = "/lurika/register";
  let wishToRegister = new Set();
  let wishToDrop = new Set();

  window.addEventListener("load", init);

  /**
   * Initializes the page, resets states, and sets up event listeners.
   */
  function init() {
    reset();
    initialize();
    id("register-btn").addEventListener("click", attemptRegister);
    id("confirm").addEventListener("click", confirm);
    id("decline").addEventListener("click", reset);
    let btns = qsa(".go-back");
    for (let i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function() {
        id("no-change").classList.add("hidden");
        id("time-conflict").classList.add("hidden");
        id("failed-classes").innerHTML = "";
        reset();
      });
}
  }

  /**
   * Clears current tables and refetches data for the cart, registered courses, and history.
   * Resets the local "wish" sets.
   */
  async function initialize() {
    id("cart-table").innerHTML = "";
    id("tran-history").innerHTML = "";
    id("register-table").innerHTML = "";
    wishToRegister = new Set();
    wishToDrop = new Set();

    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems.forEach(course => addChanges(course, "cart"))

    let info = await getRequest(REGISTERED_INFO_URL);
    info.register.forEach(course => addChanges(course, "register"));

    getRequest(HISTORY_INFO_URL).then(showHistory);
  }

  /**
   * Displays the transaction history in the history section.
   * @param {Array<Object>} data - Array of transaction history groups.
   */
  function showHistory(data) {
    id("tran-history").innerHTML = "";
    if (!data || data.length === 0) {
      let msg = gen("p");
      msg.textContent = "No transaction history.";
      id("tran-history").appendChild(msg);
    } else {
      for (let group of data) {
        let article = gen("article");
        let h3 = gen("h3");
        h3.textContent = group.date;
        article.appendChild(h3);
        let ul = gen("ul");
        for (let tran of group.transactions) {
          let li = gen("li");
          li.textContent = `${tran.action} ${tran.course}.`;
          ul.appendChild(li);
        }
        article.appendChild(ul);
        id("tran-history").appendChild(article);
      }
    }
  }

  function toRegisterDrop(wishTo, element) {
    let course = element.closest("tr").dataset.course;
    let isClicked = element.classList.toggle("clicked");
    if (wishTo === "register") {
      if (isClicked) {
        wishToRegister.add(course);
      } else {
        wishToRegister.delete(course);
      }
    } else if (wishTo === "drop") {
      if (isClicked) {
        wishToDrop.add(course);
      } else {
        wishToDrop.delete(course);
      }
    }
  }

  function attemptRegister() {
    if (wishToRegister.size !== 0 || wishToDrop.size !== 0) {
      warning();
    } else {
      id("no-change").classList.remove("hidden");
    }
  }

  function warning() {
    if (wishToRegister.size === 0) {
      id("register-section").classList.add("hidden");
    } else {
      wishToRegister.forEach(register => {
        let item = gen("ul");
        item.textContent = register;
        id("register-list").appendChild(item);
      })
      id("register-section").classList.remove("hidden");
    }
    if (wishToDrop.size === 0) {
      id("drop-section").classList.add("hidden");
    } else {
      wishToDrop.forEach(drop => {
        let item = gen("ul");
        item.textContent = drop;
        id("drop-list").appendChild(item);
      })
      id("drop-section").classList.remove("hidden");
    }
    id("warning").classList.remove("hidden");
  }

  function removeFromCart(course) {
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems = cartItems.filter(item => item !== course);
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }

  function confirm() {
    let info = new URLSearchParams();
    if (wishToRegister.size === 0) {
      info.append("register", "");
    } else {
      wishToRegister.forEach(course => {
        info.append("register[]", course);
      });
    }

    if (wishToDrop.size === 0) {
      info.append("drop", "");
    } else {
      wishToDrop.forEach(course => {
        info.append("drop[]", course);
      });
    }

    console.log("sending params:", [...info.entries()]);

    postRequest(REGISTER_URL, info)
      .then(registration)
      .catch(err => console.error(err));
    reset();
    // setTimeout(() => {
    //   id("success").classList.add("hidden");
    // }, 2000);
  }

  function refreshSchedule() {
    getRequest(GET_REGISTER_DETAIL)
      .then(data => {
        let registeredCourses = data.register;
        let ul = id("in-register").querySelector("ul");
        registeredCourses.forEach(course => {
            fetchAndDisplayCourse(course, ul, true);
        });
      })
  }

  function fetchAndDisplayCourse(courseName, element, startChecked) {
    getRequest(GET_COURSE_DETAIL + courseName)
      .then(data => {
          appendCourse(data, element, startChecked);
      })
  }

  function registration(data) {
    data.results.forEach(object => makeAction(object));
    getRequest(HISTORY_INFO_URL).then(showHistory);
    refreshSchedule();
  }

  function makeAction(object) {
    if (object.status === "Success") {
      if (object.action === "Registered") {
        removeFromDisplay(object.course, "cart");
        addChanges(object.course, "register");
      } else if (object.action === "Dropped"){
        removeFromDisplay(object.course, "register");
      }
    } else {
      let li = gen("li");
      li.textContent = object.course + ": " + object.reason;
      id("failed-classes").appendChild(li);
      id("time-conflict").classList.remove("hidden");
    }
  }

  function removeFromDisplay(course, position) {
    qs(`#${position}-table tr[data-course="${course}"]`).remove();
    console.log(`#${position}-table tr[data-course="${course}"]`)
    if (wishToRegister.has(course)) {
      wishToRegister.delete(course);
    }
    if (wishToDrop.has(course)) {
      wishToDrop.delete(course);
    }
  }

  function reset() {
    id("register-list").innerHTML = "";
    id("drop-list").innerHTML = "";
    id("warning").classList.add("hidden");
    getRequest(HISTORY_INFO_URL).then(showHistory);
  }

  function addChanges(course, action) {
    getRequest(GET_COURSE_DETAIL + course)
      .then(data => createRow(data.information, action))
      .then(row => id(action + "-table").appendChild(row));
  }

  function createRow(data, type) {
    let row = gen("tr");
    row.dataset.course = data.number;

    if (type === "cart") {
      addCheckboxCell(row);
    }
    addCourseInfoCells(row, data);
    addActionCell(row, type);
    return row;
  }

  function addCheckboxCell(row) {
    let checkboxCell = gen("td");
    let checkbox = gen("input");
    checkbox.type = "checkbox";
    checkbox.name = "select";
    checkbox.classList.add("register");

    checkbox.addEventListener("click", function() {
      toRegisterDrop("register", this);
    });

    checkboxCell.appendChild(checkbox);
    row.appendChild(checkboxCell);
  }

  function addActionCell(row, type) {
    let lastRow = gen("td");
    let image = gen("img");

    if (type === "cart") {
      image.src = TRASH_IMG;
      image.classList.add("delete");
      image.addEventListener("click", () => {
        let course = row.dataset.course;
        removeFromCart(course);
        removeFromDisplay(course, "cart");
      });
    } else {
      image.src = DROP_IMG;
      image.classList.add("drop");
      image.addEventListener("click", function() {
        toRegisterDrop("drop", this);
      });
    }
    lastRow.appendChild(image);
    row.appendChild(lastRow);
  }

  function addCourseInfoCells(row, data) {
    row.appendChild(makeCell(data.number));
    row.appendChild(makeCell(data.location));
    row.appendChild(makeCell(data.time));
    row.appendChild(makeCell(data.weekday.join(", ")));
    row.appendChild(makeCell(data.credit));
  }

  function makeCell(text) {
    let td = gen("td");
    td.textContent = text;
    return td;
  }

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

  /**
   * Returns a new DOM element with the given tag name.
   * @param {string} tagName - The HTML tag name to create
   * @returns {HTMLElement} - The newly created HTML element
   */
  function gen(tagName) {
    return document.createElement(tagName);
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