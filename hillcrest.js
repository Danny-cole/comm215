// Hillcrest Secondary School - script.js
// This file adds behaviour to index.html. It has 3 small parts.


// PART 1: Mobile menu 
// Find the Menu button and the navigation links on the page
var menuButton = document.getElementById("navToggle");
var menu = document.getElementById("mainNav");

// When the button is clicked, show or hide the menu
menuButton.addEventListener("click", function () {
  menu.classList.toggle("open");
});

// When a menu link is clicked, close the menu again
var menuLinks = menu.getElementsByTagName("a");
for (var i = 0; i < menuLinks.length; i++) {
  menuLinks[i].addEventListener("click", function () {
    menu.classList.remove("open");
  });
}


// PART 2: Contact form check 
// Find the form and the three input boxes
var form = document.getElementById("contactForm");
var nameInput = document.getElementById("name");
var emailInput = document.getElementById("email");
var messageInput = document.getElementById("message");

// Find the places where error messages will be shown
var nameError = document.querySelector('[data-for="name"]');
var emailError = document.querySelector('[data-for="email"]');
var messageError = document.querySelector('[data-for="message"]');
var statusMessage = document.getElementById("formStatus");

// This runs when the person presses "Send message"
form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  var formIsGood = true;

  // Clear old messages first
  nameError.textContent = "";
  emailError.textContent = "";
  messageError.textContent = "";
  statusMessage.textContent = "";
  nameInput.classList.remove("invalid");
  emailInput.classList.remove("invalid");
  messageInput.classList.remove("invalid");

  // Check 1: the name must not be empty
  if (nameInput.value.trim() === "") {
    nameError.textContent = "Please enter your name.";
    nameInput.classList.add("invalid");
    formIsGood = false;
  }

  // Check 2: the email must contain @ and a dot
  var email = emailInput.value.trim();
  if (!email.includes("@") || !email.includes(".")) {
    emailError.textContent = "Please enter a valid email, like name@example.com.";
    emailInput.classList.add("invalid");
    formIsGood = false;
  }

  // Check 3: the message must be at least 10 characters long
  if (messageInput.value.trim().length < 10) {
    messageError.textContent = "Please write at least 10 characters.";
    messageInput.classList.add("invalid");
    formIsGood = false;
  }

  // If everything is fine, show a success message and clear the form
  if (formIsGood) {
    statusMessage.textContent = "Message sent. We will reply within two school days.";
    form.reset();
  }
});


// PART 3: Footer year
// Put the current year into the footer, so it never goes out of date
document.getElementById("year").textContent = new Date().getFullYear();


// PART 4: Parent and student portal demo
var portalForm = document.getElementById("portalForm");
var portalStatus = document.getElementById("portalStatus");
var portalUser = document.getElementById("portalUser");
var portalPin = document.getElementById("portalPin");

// This front-end demo gives families clear feedback until the school connects it to its account system.
portalForm.addEventListener("submit", function (event) {
  event.preventDefault();
  var userError = document.querySelector('[data-for="portalUser"]');
  var pinError = document.querySelector('[data-for="portalPin"]');
  userError.textContent = "";
  pinError.textContent = "";
  portalStatus.textContent = "";

  if (portalUser.value.trim() === "") {
    userError.textContent = "Enter your admission number or email.";
  }
  if (portalPin.value.trim() === "") {
    pinError.textContent = "Enter your password or PIN.";
  }
  if (portalUser.value.trim() !== "" && portalPin.value.trim() !== "") {
    portalStatus.textContent = "Demo account opened below. Connect this form to the school database for live accounts.";
    document.getElementById("portalDashboard").scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

// Dashboard tabs
var tabButtons = document.querySelectorAll(".tab-button");
for (var t = 0; t < tabButtons.length; t++) {
  tabButtons[t].addEventListener("click", function () {
    var targetId = this.getAttribute("data-tab");
    for (var b = 0; b < tabButtons.length; b++) {
      tabButtons[b].classList.remove("active");
      tabButtons[b].setAttribute("aria-selected", "false");
    }
    var panels = document.querySelectorAll(".tab-panel");
    for (var p = 0; p < panels.length; p++) panels[p].hidden = true;
    this.classList.add("active");
    this.setAttribute("aria-selected", "true");
    document.getElementById(targetId).hidden = false;
  });
}

var tabLinks = document.querySelectorAll("[data-tab-target]");
for (var l = 0; l < tabLinks.length; l++) {
  tabLinks[l].addEventListener("click", function () {
    document.getElementById(this.getAttribute("data-tab-target")).click();
  });
}

document.getElementById("payFeesBtn").addEventListener("click", function () {
  alert("Payment setup: choose M-Pesa, card, or continue to eCitizen. A live payment gateway will be connected here.");
});

document.getElementById("ecitizenBtn").addEventListener("click", function () {
  alert("eCitizen prompt: the parent will be sent to the official eCitizen payment page with the student fee reference pre-filled.");
});

document.getElementById("printStatementBtn").addEventListener("click", function () {
  window.print();
});

document.getElementById("downloadStatement").addEventListener("click", function (event) {
  event.preventDefault();
  alert("The complete fee statement PDF will download here once the portal is connected to the school finance records.");
});

document.getElementById("teacherSignInBtn").addEventListener("click", function () {
  document.getElementById("teacherStatus").textContent = "Staff sign-in is ready for connection to the school’s secure staff account system.";
});

document.getElementById("allMeetingsBtn").addEventListener("click", function () {
  alert("The full staff calendar will open here once meetings are connected to the school calendar.");
});

// PART 5: School life slideshow
var lifeSlides = document.querySelectorAll(".life-feature");
var lifeSlider = document.getElementById("lifeSlider");
var dotsHolder = document.querySelector(".slider-dots");
var currentSlide = 0;
var slideTimer;

function showLifeSlide(index) {
  currentSlide = (index + lifeSlides.length) % lifeSlides.length;
  for (var s = 0; s < lifeSlides.length; s++) {
    lifeSlides[s].classList.toggle("active", s === currentSlide);
  }
  var dots = document.querySelectorAll(".slider-dot");
  for (var d = 0; d < dots.length; d++) {
    dots[d].classList.toggle("active", d === currentSlide);
    dots[d].setAttribute("aria-selected", d === currentSlide ? "true" : "false");
  }
}

for (var dotIndex = 0; dotIndex < lifeSlides.length; dotIndex++) {
  var dot = document.createElement("button");
  dot.className = "slider-dot";
  dot.type = "button";
  dot.setAttribute("role", "tab");
  dot.setAttribute("aria-label", "Show school life image " + (dotIndex + 1));
  dot.setAttribute("aria-selected", "false");
  dot.setAttribute("data-slide", dotIndex);
  dotsHolder.appendChild(dot);
}

document.querySelector(".slider-prev").addEventListener("click", function () { showLifeSlide(currentSlide - 1); });
document.querySelector(".slider-next").addEventListener("click", function () { showLifeSlide(currentSlide + 1); });
dotsHolder.addEventListener("click", function (event) {
  if (event.target.classList.contains("slider-dot")) showLifeSlide(Number(event.target.getAttribute("data-slide")));
});

function startLifeTimer() { slideTimer = setInterval(function () { showLifeSlide(currentSlide + 1); }, 5000); }
function stopLifeTimer() { clearInterval(slideTimer); }
lifeSlider.addEventListener("mouseenter", stopLifeTimer);
lifeSlider.addEventListener("mouseleave", startLifeTimer);
showLifeSlide(0);
startLifeTimer();

var backToTop = document.querySelector(".back-to-top");
if (backToTop) {
  function updateBackToTop() {
    backToTop.classList.toggle("visible", window.scrollY > 420);
  }
  window.addEventListener("scroll", updateBackToTop);
  updateBackToTop();
}
