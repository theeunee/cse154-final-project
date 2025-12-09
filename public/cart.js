"use strict";
(function() {
  const CROSS = "images/delete-button-in-cart.svg";
  window.setCart = setCart;
  window.addToCart = addToCart;
  window.displayNewItem = displayNewItem;

  function setCart() {
    let cartItems = JSON.parse(localStorage.getItem("cart"));
    if (cartItems) {
      cartItems.forEach(item => displayNewItem(item));
    }
    id("cart-arrow").addEventListener("click", () => {
      window.open("registration.html", "_blank");
    });
  }

  function addToCart() {
    let course = this.dataset.course;
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
    let alreadyInCart = cartItems.some(item => item.number === course)
    if (!alreadyInCart) {
      let courseBlock = id(course);
      let item = {
        number: course,
        credit: courseBlock.querySelector(".credit").textContent.trim(),
        name: courseBlock.querySelector(".course-name").textContent.trim(),
        time: courseBlock.querySelector(".time").textContent.trim()
      };
      cartItems.push(item);
      localStorage.setItem("cart", JSON.stringify(cartItems));
      displayNewItem(item);
    } else {
      id("cart-container").innerHTML = "";
    }
  }

  function displayNewItem(item) {
    let newItemBlock = gen("article");
    newItemBlock.classList.add("cart-block");
    console.log(item)
    newItemBlock.dataset.course = item.number;

    let title = gen("p");
    let name = gen("p");
    let time = gen("p");
    title.textContent = item.number + " " + item.credit;
    name.textContent = item.name;
    time.textContent = item.time;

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
      console.log(course)
    let cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
      console.log(cartItems)
    cartItems = cartItems.filter(item => item.number !== course);
      console.log(cartItems)
    localStorage.setItem("cart", JSON.stringify(cartItems));
      console.log(localStorage.getItem("cart"))
    this.parentElement.remove();
  }
})();
