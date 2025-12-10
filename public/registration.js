/**
 * Name: Lucy, Yorika
 * Date: November 3rd, 2025
 * Section: AB, AC
 * Cart.js for the cart page, allowing the user to register their courses.
 */
"use strict";
(function() {
  const TRASH_IMG = "images/trash-can.png";
  const HISTORY_INFO_URL = "/lurika/user/history";
  const REGISTERED_INFO_URL = "/lurika/user/course";
  const GET_COURSE_DETAIL = "/lurika/detail/"
  let wishToRegister = new Set();
  let wishToDrop = new Set();

  window.addEventListener("load", init);

  /**
   * Setup the login button on initial page load
   */
  function init() {
    initialize();
    qsa(".register").forEach(checkbox => checkbox.addEventListener("click", function() {
      toRegisterDrop(wishToRegister);
    }));
    qsa(".drop").forEach(checkbox => checkbox.addEventListener("click", function() {
      toRegisterDrop(wishToDrop);
    }));
    qsa(".delete").forEach(checkbox => checkbox.addEventListener("click", function() {
      let course = this.parentElement.parentElement.dataset.course;
      removeFromCart(course);
      removeFromDisplay(course);
    }));

    id("register-btn").addEventListener("click", attemptRegister);
    id("confirm").addEventListener("click", confirm);
    id("decline").addEventListener("click", reset);
    id("go-back").addEventListener("click", () => {
      id("no-change").classList.add("hidden");
    });

    id("to-schedule-builder").addEventListener("click", moveToScheduleBiulder);
    id("to-cart").addEventListener("click", moveToCart);
  }

  function initialize() {
    id("cart-table").innerHTML = "";
    id("tran-history").innerHTML = "";
    id("registered-table").innerHTML = "";
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems.forEach(course => {
      getRequest(GET_COURSE_DETAIL + course)
        .then(data => createRow(data.information))
        .then(row => id("cart-table").appendChild(row));
    })
    getRequest(HISTORY_INFO_URL).then(showHistory);
    getRequest(REGISTERED_INFO_URL).then(showRegistered);
  }

  function showHistory(data) {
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

  function showRegistered(data) {
    let registered = data.register;
    // registered.forEach(course => {
    //   let
    // })
  }

  function toRegisterDrop(wishTo) {
    this.classList.toggle("selected");
    let course = this.parentElement.parentElement.dataset.course;
    if (this.classList.contains("selected")) {
      wishTo.add(course);
    } else {
      wishTo.delete(course);
    }
  }

  function attemptRegister() {
    if (wishToRegister.size !== 0 || wishToDrop.size !== 0) {
      warn();
    } else {
      console.log("hello")
      id("no-change").classList.remove("hidden");
    }
  }

  function warn() {
    if (wishToRegister.size === 0) {
      id("register-section").classList.add("hidden");
    } else {
      wishToRegister.forEach(register => {
        let item = gen("ul");
        item.textContent = register;
        id("register-list").appendChild(item);
      })
    }
    if (wishToDrop.size === 0) {
      id("drop-section").classList.add("hidden");
    } else {
      wishToDrop.forEach(drop => {
        let item = gen("ul");
        item.textContent = drop;
        id("drop-list").appendChild(item);
      })
    }
    id("warning").classList.remove("hidden");
  }

  function confirm() {
    // TODO
    reset();
    id("cart-table").innerHTML = "";
    setTimeout(() => {
      id("success").classList.add("hidden");
    }, 2000);
  }

  function reset() {
    id("register-list").innerHTML = "";
    id("drop-list").innerHTML = "";
    id("warning").classList.add("hidden");
  }

  function removeFromDisplay(course) {
    qs(`tr[data-course="${course}"]`).remove();
  }

  function moveToCart() {
    qs(".content-wrapper").classList.remove("pressed");
    id("to-cart").classList.add("hidden");
    id("register-btn").classList.remove("hidden");
    id("to-schedule-builder").classList.remove("hidden");
    setTimeout(() => {
      id("tran-history").classList.remove("hidden");
    }, 150);
  }

  function moveToScheduleBiulder() {
    qs(".content-wrapper").classList.add("pressed");
    id("to-schedule-builder").classList.add("hidden");
    id("to-cart").classList.remove("hidden");
    id("register-btn").classList.add("hidden");
    id("tran-history").classList.add("hidden");
  }

  function createRow(data) {
    let row = gen("tr");
    let checkboxRow = gen("td")
    let checkbox = gen("input")
    checkbox.type = "checkbox";
    checkbox.name = "select";
    checkbox.classList.add("register");
    checkboxRow.appendChild(checkbox);

    let name = gen("td");
    name.textContent = data.number;
    let location = gen("td");
    location.textContent = data.location;
    let time = gen("td");
    time.textContent = data.time;
    let weekday = gen("td");
    weekday.textContent = data.weekday.join(", ");
    let credit = gen("td");
    credit.textContent = data.credit;

    let trashRow = gen("td");
    let trash = gen("img");
    trash.src = TRASH_IMG;
    trash.classList.add("delete");
    trashRow.appendChild(trash);

    row.appendChild(checkboxRow);
    row.appendChild(name);
    row.appendChild(location);
    row.appendChild(time);
    row.appendChild(weekday);
    row.appendChild(credit);
    row.appendChild(trashRow);
    row.dataset.course = data.number;
    return row;
  }
})();
//TODO DATABASE taken course quarter in pastCourses& new table RegisteredCourses
