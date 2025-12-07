/**
 * Name: Lucy, Yorika
 * Date: November 1st, 2025
 * Section: AB, AC
 * The index.js for the homepage that allows existing users to sign in
 * and access their personal course enrollment account.
 */
"use strict";
(function (){
  const API_URL = "/lurika/user";

  window.addEventListener("load", init);

  function init() {
    if (getCookie("username")) {
      display();
    }
    id("login").addEventListener("click", signIn);
  }

  function signIn(event) {
    event.preventDefault();
    let info = new FormData(id("login-form"));
    postRequest(API_URL, info).then(display);
  }

  function display() {
    id("username").textContent = getCookie("username");
    qs("title").textContent = "Home";
    id("nav-bar").classList.remove("hidden");
    id("navigation").classList.remove("hidden");
    id("login-page").classList.add("hidden");
    id("error").classList.add("hidden");
  }
})();