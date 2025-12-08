"use strict";
(function() {
  const CROSS = "images/delete-button-in-cart.svg";
  window.addToCart = addToCart;
  window.displayNewItem = displayNewItem;

  function addToCart() {
    let course = this.dataset.course;
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    if (!cartItems.includes(course)) {
      cartItems.push(course);
      localStorage.setItem("cart", JSON.stringify(cartItems));
      displayNewItem(course);
    }
  }

  function displayNewItem(course) {
    let newItemBlock = gen("article");
    newItemBlock.classList.add("cart-block");
    newItemBlock.dataset.course = course;

    let courseBlock = id(course);
    let courseTitle = course + courseBlock.querySelector(".credit").textContent;
    let courseName = courseBlock.querySelector(".course-name").textContent;
    let courseTime = courseBlock.querySelector(".time").textContent;

    let title = gen("p");
    let name = gen("p");
    let time = gen("p");
    title.textContent = courseTitle;
    name.textContent = courseName;
    time.textContent = courseTime;

    let cross = gen("img");
    cross.src = CROSS;
    cross.alt = "delete button";
    cross.classList.add("del-btn");
    cross.addEventListener("click", removeFromCart);

    newItemBlock.appendChild(cross);
    newItemBlock.appendChild(title);
    newItemBlock.appendChild(name);
    newItemBlock.appendChild(time);
    id("cart-container").appendChild(newItemBlock);
  }

  function removeFromCart() {
    let course = this.parentElement.dataset.course;
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems = cartItems.filter(item => item !== course);
    localStorage.setItem("cart", JSON.stringify(cartItems));
    this.parentElement.remove();
  }

})();
