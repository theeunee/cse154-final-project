"use strict";
(function() {
  const CROSS = "images/delete-button-in-cart.svg";
  const GET_COURSE_DETAIL = "/lurika/detail/"
  window.setCart = setCart;
  window.addToCart = addToCart;
  window.removeFromCart = removeFromCart;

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

  function removeFromCart(course) {
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    cartItems = cartItems.filter(item => item.number !== course);
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }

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
})();
