"use strict";
(function() {
  const CROSS = "images/delete-button-in-cart.svg";
  window.setCart = setCart;
  window.addToCart = addToCart;
  window.removeFromCart = removeFromCart;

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
    if (cartItems.size === 0) {
      id("cart-container").innerHTML = "";
    } else {
      let alreadyInCart = cartItems.some(item => item.number === course)
      if (!alreadyInCart) {
        let courseBlock = id(course);
        let item = {
          number: course,
          credit: courseBlock.querySelector(".credit").textContent.trim(),
          name: courseBlock.querySelector(".course-name").textContent.trim(),
          weekday: courseBlock.querySelector(".weekday").textContent.trim(),
          time: courseBlock.querySelector(".time").textContent.trim(),
          location: courseBlock.querySelector(".location").textContent.trim()
        };
        cartItems.push(item);
        localStorage.setItem("cart", JSON.stringify(cartItems));
        displayNewItem(item);
      }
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
