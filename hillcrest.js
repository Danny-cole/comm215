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
    var saved = JSON.parse(localStorage.getItem("hillcrest_sms") || "{}");
    saved.contacts = saved.contacts || [];
    saved.contacts.unshift({
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      message: messageInput.value.trim(),
      date: new Date().toISOString().slice(0, 10)
    });
    localStorage.setItem("hillcrest_sms", JSON.stringify(saved));
    statusMessage.textContent = "Message saved. The school office can review it in the portal.";
    form.reset();
  }
});

var admissionForm = document.getElementById("admissionForm");
admissionForm.addEventListener("submit", function (event) {
  event.preventDefault();
  var values = {};
  new FormData(admissionForm).forEach(function (value, key) { values[key] = value; });
  var admissionError = document.getElementById("admissionError");
  var admissionStatus = document.getElementById("admissionStatus");
  admissionError.textContent = "";
  admissionStatus.textContent = "";

  if (!values.name || !values.dob || !values.gender || !values.className || !values.guardian || !values.phone || !values.email) {
    admissionError.textContent = "Please complete all required application fields.";
    return;
  }

  var saved = JSON.parse(localStorage.getItem("hillcrest_sms") || "{}");
  saved.admissions = saved.admissions || [];
  var reference = "ADM-" + new Date().getFullYear() + "-" + String(Date.now()).slice(-6);
  saved.admissions.unshift({
    id: reference,
    name: values.name,
    dob: values.dob,
    gender: values.gender,
    className: values.className,
    previousSchool: values.previousSchool,
    guardian: values.guardian,
    phone: values.phone,
    email: values.email,
    status: "Pending",
    date: new Date().toISOString().slice(0, 10),
    documentName: admissionForm.elements.document.files[0] ? admissionForm.elements.document.files[0].name : ""
  });
  localStorage.setItem("hillcrest_sms", JSON.stringify(saved));
  admissionStatus.textContent = "Application submitted. Your reference is " + reference + ".";
  admissionForm.reset();
});


// PART 3: Footer year
// Put the current year into the footer, so it never goes out of date
document.getElementById("year").textContent = new Date().getFullYear();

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

var publicNews = document.getElementById("publicNews");
if (publicNews) {
  try {
    var schoolData = JSON.parse(localStorage.getItem("hillcrest_sms") || "{}");
    var announcements = schoolData.announcements || [];
    announcements.forEach(function (announcement) {
      var date = new Date(announcement.date + "T00:00:00");
      var card = document.createElement("article");
      card.className = "news-card";

      var dateBox = document.createElement("div");
      dateBox.className = "news-date";
      var day = document.createElement("strong");
      day.textContent = String(date.getDate()).padStart(2, "0");
      var month = document.createElement("span");
      month.textContent = date.toLocaleString("en", { month: "short" });
      dateBox.append(day, month);

      var content = document.createElement("div");
      var category = document.createElement("p");
      category.className = "news-category";
      category.textContent = announcement.audience || "School announcement";
      var title = document.createElement("h3");
      title.textContent = announcement.title;
      var description = document.createElement("p");
      description.textContent = "Published school update from the Hillcrest management portal.";
      content.append(category, title, description);
      card.append(dateBox, content);
      publicNews.prepend(card);
    });
  } catch (_) {}
}

var subscribeForm = document.getElementById("subscribeForm");
if (subscribeForm) {
  subscribeForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var emailInput = document.getElementById("subscribeEmail");
    var status = document.getElementById("subscribeStatus");
    var email = emailInput.value.trim();
    if (!email.includes("@") || !email.includes(".")) {
      status.textContent = "Enter a valid email address.";
      return;
    }
    var subscriptions = JSON.parse(localStorage.getItem("hillcrest_subscribers") || "[]");
    if (subscriptions.indexOf(email) === -1) {
      subscriptions.push(email);
      localStorage.setItem("hillcrest_subscribers", JSON.stringify(subscriptions));
    }
    status.textContent = "You are subscribed to Hillcrest updates.";
    subscribeForm.reset();
  });
}

document.querySelectorAll(".social-links a").forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();
  });
});

var backToTop = document.querySelector(".back-to-top");
if (backToTop) {
  function updateBackToTop() {
    backToTop.classList.toggle("visible", window.scrollY > 420);
  }
  window.addEventListener("scroll", updateBackToTop);
  updateBackToTop();
}
