(function () {
  "use strict";

  var existingRole = localStorage.getItem("hillcrest_session") || sessionStorage.getItem("hillcrest_session");
  if (existingRole && (document.getElementById("loginForm") || document.getElementById("signupForm"))) {
    window.location.replace("portal.html");
  }

  var accounts = {
    admin: { email: "admin@hillcrest.school", password: "admin123" },
    teacher: { email: "teacher@hillcrest.school", password: "teacher123" },
    student: { email: "student@hillcrest.school", password: "student123" },
    parent: { email: "parent@hillcrest.school", password: "parent123" },
    bursar: { email: "bursar@hillcrest.school", password: "bursar123" },
    librarian: { email: "librarian@hillcrest.school", password: "library123" }
  };

  var roleSelect = document.getElementById("loginRole");
  if (roleSelect) {
    roleSelect.addEventListener("change", function () {
      var account = accounts[this.value];
      document.getElementById("loginEmail").value = account.email;
      document.getElementById("loginPassword").value = account.password;
    });
  }

  var toggle = document.getElementById("togglePassword");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var password = document.getElementById("loginPassword");
      var showing = password.type === "text";
      password.type = showing ? "password" : "text";
      toggle.textContent = showing ? "Show" : "Hide";
    });
  }

  var loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var role = roleSelect.value;
      var account = accounts[role];
      var email = document.getElementById("loginEmail").value.trim().toLowerCase();
      var password = document.getElementById("loginPassword").value;
      var error = document.getElementById("loginError");
      error.textContent = "";
      if (!account || email !== account.email || password !== account.password) {
        error.textContent = "Invalid demo credentials for the selected account type.";
        return;
      }
      // Demo sign-in: all approved demo accounts enter the full administrator workspace.
      if (document.getElementById("rememberSession").checked) {
        localStorage.setItem("hillcrest_session", "admin");
      } else {
        sessionStorage.setItem("hillcrest_session", "admin");
      }
      window.location.href = "portal.html";
    });
  }

  var signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("signupName").value.trim();
      var email = document.getElementById("signupEmail").value.trim();
      var phone = document.getElementById("signupPhone").value.trim();
      var password = document.getElementById("signupPassword").value;
      var confirm = document.getElementById("signupConfirm").value;
      var role = document.getElementById("signupRole").value;
      var error = document.getElementById("signupError");
      error.textContent = "";
      if (!name || !email || !phone) {
        error.textContent = "Complete your name, email and phone number.";
        return;
      }
      if (password.length < 8) {
        error.textContent = "Use at least 8 characters for your password.";
        return;
      }
      if (password !== confirm) {
        error.textContent = "Passwords do not match.";
        return;
      }
      localStorage.setItem("hillcrest_pending_signup", JSON.stringify({
        name: name,
        email: email,
        phone: phone,
        role: role,
        status: "Pending approval",
        date: new Date().toISOString().slice(0, 10)
      }));
      error.style.color = "#217343";
      error.textContent = "Account created. Opening your administrator dashboard...";
      signupForm.reset();
      sessionStorage.setItem("hillcrest_session", "admin");
      setTimeout(function () { window.location.href = "portal.html"; }, 700);
    });
  }
})();
