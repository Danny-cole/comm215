(function () {
  "use strict";

  var STORAGE_KEY = "hillcrest_sms";
  var SESSION_KEY = "hillcrest_session";
  var defaults = {
    students: [
      { id: "HC-2027-001", name: "Amara Wanjiku", className: "Form 3 East", gender: "Female", status: "Active" },
      { id: "HC-2027-014", name: "Brian Otieno", className: "Form 2 West", gender: "Male", status: "Active" },
      { id: "HC-2027-022", name: "Faith Achieng", className: "Form 1 North", gender: "Female", status: "Active" }
    ],
    teachers: [
      { id: "T-001", name: "Sarah Njeri", subjects: "English, Literature", department: "Languages", status: "Active" },
      { id: "T-002", name: "Daniel Kiptoo", subjects: "Mathematics", department: "Mathematics", status: "Active" }
    ],
    admissions: [],
    classes: [
      { id: "C-301", name: "Form 3 East", classTeacher: "Sarah Njeri", students: 28, status: "Active" },
      { id: "C-201", name: "Form 2 West", classTeacher: "Daniel Kiptoo", students: 31, status: "Active" }
    ],
    announcements: [
      { id: "A-001", title: "Term 1 opening reminder", audience: "Whole school", status: "Published", date: "2027-01-02" }
    ],
    contacts: [],
    attendance: [],
    examinations: [
      { id: "EX-001", name: "Term 1 Mid-Term", className: "Form 3 East", status: "Draft", date: "2027-02-15" }
    ],
    fees: [
      { id: "INV-001", studentId: "HC-2027-001", studentName: "Amara Wanjiku", term: "Term 1", amount: 48500, paid: 30000, status: "Part paid" }
    ],
    timetable: [
      { id: "TT-001", className: "Form 3 East", day: "Monday", period: "08:00 - 08:40", subject: "Mathematics", teacher: "Daniel Kiptoo", room: "Room 12" }
    ],
    library: [
      { id: "BK-001", title: "The River Between", category: "Literature", copies: 8, available: 5, status: "Available" }
    ],
    transport: [
      { id: "VH-001", vehicle: "Hillcrest Bus 01", route: "Westlands Route", driver: "James Mwangi", seats: 42, status: "Active" }
    ],
    staff: [
      { id: "ST-001", name: "Margaret Kamau", department: "Administration", designation: "School Secretary", status: "Active" }
    ],
    settings: {
      schoolName: "Hillcrest Secondary School",
      academicYear: "2027",
      currentTerm: "Term 1",
      email: "info@hillcrest.example"
    }
  };

  function loadData() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Object.assign({}, defaults, saved || {});
    } catch (_) {
      return JSON.parse(JSON.stringify(defaults));
    }
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  var data = loadData();
  var loginScreen = document.getElementById("loginScreen");
  var appShell = document.getElementById("appShell");
  var workspace = document.getElementById("workspace");
  var viewTitle = document.getElementById("viewTitle");
  var modalBackdrop = document.getElementById("modalBackdrop");
  var modalContent = document.getElementById("modalContent");
  var modalTitle = document.getElementById("modalTitle");
  var toast = document.getElementById("toast");

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () { toast.classList.remove("visible"); }, 2600);
  }

  var allowedRoles = ["admin", "teacher", "student", "parent", "bursar", "librarian"];

  function currentRole() {
    return sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY) || "admin";
  }

  function defaultViewForRole(role) {
    if (role === "bursar") return "fees";
    if (role === "librarian") return "library";
    if (role === "teacher") return "attendance";
    if (role === "student") return "examinations";
    if (role === "parent") return "students";
    return "dashboard";
  }

  function applyRoleNavigation() {
    var role = currentRole();
    var rolePermissions = {
      admin: ["dashboard", "students", "teachers", "admissions", "classes", "attendance", "examinations", "fees", "timetable", "library", "transport", "staff", "announcements", "contacts", "settings"],
      teacher: ["attendance", "examinations", "timetable", "announcements", "students"],
      student: ["examinations", "timetable", "announcements"],
      parent: ["students", "attendance", "examinations", "fees", "announcements"],
      bursar: ["fees", "announcements"],
      librarian: ["library", "announcements"]
    };
    var permitted = rolePermissions[role] || [];
    document.querySelectorAll(".nav-item").forEach(function (item) {
      item.hidden = permitted.indexOf(item.dataset.view) === -1;
      item.classList.remove("active");
    });
    var active = document.querySelector(".nav-item[data-view='" + defaultViewForRole(role) + "']");
    if (active) active.classList.add("active");
    document.querySelector(".topbar-kicker").textContent = role.charAt(0).toUpperCase() + role.slice(1) + " portal";
  }

  function isSignedIn() {
    var role = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    return allowedRoles.indexOf(role) !== -1;
  }

  function openApp() {
    loginScreen.hidden = true;
    appShell.hidden = false;
    applyRoleNavigation();
    renderView(defaultViewForRole(currentRole()));
  }

  function closeApp() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    appShell.hidden = true;
    loginScreen.hidden = false;
  }

  if (isSignedIn()) openApp();

  document.getElementById("togglePassword").addEventListener("click", function () {
    var password = document.getElementById("loginPassword");
    var shown = password.type === "text";
    password.type = shown ? "password" : "text";
    this.textContent = shown ? "Show" : "Hide";
  });
  document.getElementById("loginRole").addEventListener("change", function () {
    var accounts = {
      admin: ["admin@hillcrest.school", "admin123"],
      teacher: ["teacher@hillcrest.school", "teacher123"],
      student: ["student@hillcrest.school", "student123"],
      parent: ["parent@hillcrest.school", "parent123"],
      bursar: ["bursar@hillcrest.school", "bursar123"],
      librarian: ["librarian@hillcrest.school", "library123"]
    };
    var account = accounts[this.value];
    if (account) {
      document.getElementById("loginEmail").value = account[0];
      document.getElementById("loginPassword").value = account[1];
    }
  });
  document.getElementById("logoutButton").addEventListener("click", closeApp);

  document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var email = document.getElementById("loginEmail").value.trim();
    var password = document.getElementById("loginPassword").value;
    var role = document.getElementById("loginRole").value;
    var error = document.getElementById("loginError");
    error.textContent = "";
    var demoAccounts = {
      admin: { email: "admin@hillcrest.school", password: "admin123" },
      teacher: { email: "teacher@hillcrest.school", password: "teacher123" },
      student: { email: "student@hillcrest.school", password: "student123" },
      parent: { email: "parent@hillcrest.school", password: "parent123" },
      bursar: { email: "bursar@hillcrest.school", password: "bursar123" },
      librarian: { email: "librarian@hillcrest.school", password: "library123" }
    };
    var account = demoAccounts[role];
    if (!account || email.toLowerCase() !== account.email || password !== account.password) {
      error.textContent = "Invalid demo credentials for the selected role.";
      return;
    }
    if (document.getElementById("rememberSession").checked) localStorage.setItem(SESSION_KEY, role);
    else sessionStorage.setItem(SESSION_KEY, role);
    openApp();
  });

  document.getElementById("menuButton").addEventListener("click", function () {
    document.getElementById("sidebar").classList.toggle("open");
  });
  document.querySelectorAll(".nav-item").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll(".nav-item").forEach(function (item) { item.classList.remove("active"); });
      button.classList.add("active");
      document.getElementById("sidebar").classList.remove("open");
      renderView(button.dataset.view);
    });
  });

  function statCard(label, value) {
    return '<article class="stat-card"><span>' + label + '</span><strong>' + value + '</strong></article>';
  }

  function dashboard() {
    var pending = data.admissions.filter(function (item) { return item.status === "Pending"; }).length;
    return '<div class="stats-grid">' +
      statCard("Total students", data.students.length) +
      statCard("Teaching staff", data.teachers.length) +
      statCard("Active classes", data.classes.length) +
      statCard("Pending admissions", pending) +
      '</div><div class="dashboard-grid"><section class="panel"><h2>Recent activity</h2><div class="activity-list">' +
      '<div class="activity-item"><span>✓</span><div><p>Student records are ready for review</p><small>Records module</small></div></div>' +
      '<div class="activity-item"><span>✦</span><div><p>' + pending + ' admission application(s) awaiting review</p><small>Admissions module</small></div></div>' +
      '<div class="activity-item"><span>◈</span><div><p>' + data.announcements.length + ' announcement(s) published</p><small>Communication module</small></div></div>' +
      '</div></section><section class="panel"><h2>School snapshot</h2><div class="activity-list">' +
      '<div class="activity-item"><span>A</span><div><p>Attendance register available</p><small>Mark daily attendance</small></div></div>' +
      '<div class="activity-item"><span>S</span><div><p>Academic classes configured</p><small>' + data.classes.length + ' active class(es)</small></div></div>' +
      '</div></section></div>';
  }

  function toolbar(searchId, filterHtml, addLabel, addAction) {
    return '<div class="view-toolbar"><input id="' + searchId + '" class="search-input" type="search" placeholder="Search records">' +
      (filterHtml || "") + '<button class="add-button" type="button" data-action="' + addAction + '">+' + addLabel + '</button></div>';
  }

  function table(headers, rows) {
    if (!rows.length) return '<div class="record-table-wrap"><div class="empty-state">No records found.</div></div>';
    return '<div class="record-table-wrap"><table class="record-table"><thead><tr>' +
      headers.map(function (h) { return "<th>" + h + "</th>"; }).join("") +
      '</tr></thead><tbody>' + rows.join("") + '</tbody></table></div>';
  }

  function renderView(view) {
    var titles = {
      dashboard: "Overview", students: "Students", teachers: "Teachers", admissions: "Admissions",
      classes: "Classes", attendance: "Attendance", examinations: "Examinations", fees: "Fees",
      timetable: "Timetable", library: "Library", transport: "Transport", staff: "Staff",
      announcements: "Announcements", contacts: "Contact inbox", settings: "School settings"
    };
    viewTitle.textContent = titles[view];
    if (view === "dashboard") workspace.innerHTML = dashboard();
    else if (view === "students") renderStudents();
    else if (view === "teachers") renderTeachers();
    else if (view === "admissions") renderAdmissions();
    else if (view === "classes") renderClasses();
    else if (view === "attendance") renderAttendance();
    else if (view === "announcements") renderAnnouncements();
    else if (view === "contacts") renderContacts();
    else if (view === "examinations") renderExaminations();
    else if (view === "fees") renderFees();
    else if (view === "timetable") renderTimetable();
    else if (view === "library") renderLibrary();
    else if (view === "transport") renderTransport();
    else if (view === "staff") renderStaff();
    else if (view === "settings") renderSettings();
  }

  function bindToolbar(viewName) {
    var search = workspace.querySelector(".search-input");
    if (search) search.addEventListener("input", function () { renderView(viewName); });
    var add = workspace.querySelector("[data-action]");
    if (add) {
      if (currentRole() !== "admin") add.hidden = true;
      else add.addEventListener("click", function () { openCreateModal(viewName); });
    }
  }

  function renderStudents() {
    var search = workspace.querySelector(".search-input");
    var term = search ? search.value.toLowerCase().trim() : "";
    var rows = data.students.filter(function (s) { return (s.name + " " + s.id + " " + s.className).toLowerCase().includes(term); }).map(function (s) {
      return "<tr><td><strong>" + s.id + "</strong></td><td>" + s.name + "</td><td>" + s.className + "</td><td>" + s.gender + "</td><td><span class=\"status-pill\">" + s.status + "</span></td></tr>";
    });
    workspace.innerHTML = toolbar("studentSearch", "", "Add student", "student") + table(["Admission no.", "Student", "Class", "Gender", "Status"], rows);
    bindToolbar("students");
  }

  function renderTeachers() {
    var rows = data.teachers.map(function (t) {
      return "<tr><td><strong>" + t.id + "</strong></td><td>" + t.name + "</td><td>" + t.subjects + "</td><td>" + t.department + "</td><td><span class=\"status-pill\">" + t.status + "</span></td></tr>";
    });
    workspace.innerHTML = toolbar("teacherSearch", "", "Add teacher", "teacher") + table(["Staff no.", "Teacher", "Subjects", "Department", "Status"], rows);
    bindToolbar("teachers");
  }

  function renderAdmissions() {
    var rows = data.admissions.map(function (a) {
      return "<tr><td><strong>" + a.id + "</strong></td><td>" + a.name + "</td><td>" + a.className + "</td><td>" + a.email + "</td><td><button class=\"status-pill " + (a.status === "Pending" ? "pending" : "") + " table-action\" data-admission=\"" + a.id + "\">" + a.status + "</button></td></tr>";
    });
    workspace.innerHTML = toolbar("admissionSearch", "", "Refresh", "admission") + table(["Reference", "Applicant", "Class", "Email", "Status"], rows);
    workspace.querySelectorAll("[data-admission]").forEach(function (button) {
      button.addEventListener("click", function () {
        var admission = data.admissions.find(function (item) { return item.id === button.dataset.admission; });
        if (!admission) return;
        admission.status = admission.status === "Pending" ? "Accepted" : "Pending";
        saveData();
        showToast("Admission status updated.");
        renderAdmissions();
      });
    });
  }

  function renderClasses() {
    var rows = data.classes.map(function (c) {
      return "<tr><td><strong>" + c.id + "</strong></td><td>" + c.name + "</td><td>" + c.classTeacher + "</td><td>" + c.students + "</td><td><span class=\"status-pill\">" + c.status + "</span></td></tr>";
    });
    workspace.innerHTML = toolbar("classSearch", "", "Add class", "class") + table(["Class ID", "Class", "Class teacher", "Students", "Status"], rows);
    bindToolbar("classes");
  }

  function renderAttendance() {
    var classOptions = data.classes.map(function (c) { return '<option>' + c.name + '</option>'; }).join("");
    workspace.innerHTML = '<section class="panel"><h2>Mark daily attendance</h2><div class="form-grid"><label>Class<select id="attendanceClass">' + classOptions + '</select></label><label>Date<input id="attendanceDate" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></label></div><div class="record-table-wrap"><table class="record-table"><thead><tr><th>Student</th><th>Admission no.</th><th>Status</th></tr></thead><tbody>' +
      data.students.map(function (s) { return '<tr><td>' + s.name + '</td><td>' + s.id + '</td><td><select class="attendance-status"><option>Present</option><option>Absent</option><option>Late</option></select></td></tr>'; }).join("") +
      '</tbody></table></div><div style="padding:1rem;text-align:right"><button class="add-button" id="saveAttendance" type="button">Save attendance</button></div></section>';
    document.getElementById("saveAttendance").addEventListener("click", function () {
      var date = document.getElementById("attendanceDate").value;
      var className = document.getElementById("attendanceClass").value;
      var records = [];
      workspace.querySelectorAll("tbody tr").forEach(function (row, index) {
        records.push({ studentId: data.students[index].id, status: row.querySelector("select").value });
      });
      data.attendance = data.attendance.filter(function (a) { return !(a.date === date && a.className === className); });
      data.attendance.push({ date: date, className: className, records: records });
      saveData();
      showToast("Attendance saved.");
    });
  }

  function renderAnnouncements() {
    var rows = data.announcements.map(function (a) {
      return "<tr><td><strong>" + a.title + "</strong></td><td>" + a.audience + "</td><td>" + a.date + "</td><td><span class=\"status-pill\">" + a.status + "</span></td></tr>";
    });
    workspace.innerHTML = toolbar("announcementSearch", "", "New announcement", "announcement") + table(["Title", "Audience", "Date", "Status"], rows);
    bindToolbar("announcements");
  }

  function renderContacts() {
    var rows = data.contacts.map(function (c) {
      return "<tr><td>" + c.name + "</td><td>" + c.email + "</td><td>" + c.message + "</td><td>" + c.date + "</td></tr>";
    });
    workspace.innerHTML = table(["Name", "Email", "Message", "Received"], rows);
  }

  function renderExaminations() {
    var rows = data.examinations.map(function (item) {
      var pill = '<button class="status-pill ' + (item.status === "Draft" ? "pending" : "") + ' table-action" data-publish="' + item.id + '">' + item.status + '</button>';
      return "<tr><td><strong>" + item.id + "</strong></td><td>" + item.name + "</td><td>" + item.className + "</td><td>" + item.date + "</td><td>" + pill + "</td></tr>";
    });
    workspace.innerHTML = toolbar("examSearch", "", "Create assessment", "examination") + table(["Exam ID", "Assessment", "Class", "Date", "Status"], rows);
    bindToolbar("examinations");
    workspace.querySelectorAll("[data-publish]").forEach(function (button) {
      button.addEventListener("click", function () {
        var item = data.examinations.find(function (exam) { return exam.id === button.dataset.publish; });
        if (!item) return;
        item.status = item.status === "Draft" ? "Published" : "Draft";
        saveData();
        showToast("Assessment publication status updated.");
        renderExaminations();
      });
    });
  }

  function renderFees() {
    var rows = data.fees.map(function (item) {
      var balance = Number(item.amount) - Number(item.paid);
      return "<tr><td><strong>" + item.id + "</strong></td><td>" + item.studentName + "</td><td>" + item.term + "</td><td>KES " + Number(item.amount).toLocaleString() + "</td><td>KES " + balance.toLocaleString() + "</td><td><span class=\"status-pill " + (balance > 0 ? "pending" : "") + "\">" + item.status + "</span></td></tr>";
    });
    workspace.innerHTML = toolbar("feeSearch", "", "Add fee record", "fee") + table(["Invoice", "Student", "Term", "Invoiced", "Balance", "Status"], rows);
    bindToolbar("fees");
  }

  function renderTimetable() {
    var rows = data.timetable.map(function (item) {
      return "<tr><td>" + item.className + "</td><td>" + item.day + "</td><td>" + item.period + "</td><td>" + item.subject + "</td><td>" + item.teacher + "</td><td>" + item.room + "</td></tr>";
    });
    workspace.innerHTML = toolbar("timetableSearch", "", "Add lesson", "timetable") + table(["Class", "Day", "Period", "Subject", "Teacher", "Room"], rows);
    bindToolbar("timetable");
  }

  function renderLibrary() {
    var rows = data.library.map(function (item) {
      return "<tr><td><strong>" + item.id + "</strong></td><td>" + item.title + "</td><td>" + item.category + "</td><td>" + item.copies + "</td><td>" + item.available + "</td><td><span class=\"status-pill\">" + item.status + "</span></td></tr>";
    });
    workspace.innerHTML = toolbar("librarySearch", "", "Register book", "library") + table(["Book ID", "Title", "Category", "Copies", "Available", "Status"], rows);
    bindToolbar("library");
  }

  function renderTransport() {
    var rows = data.transport.map(function (item) {
      return "<tr><td><strong>" + item.id + "</strong></td><td>" + item.vehicle + "</td><td>" + item.route + "</td><td>" + item.driver + "</td><td>" + item.seats + "</td><td><span class=\"status-pill\">" + item.status + "</span></td></tr>";
    });
    workspace.innerHTML = toolbar("transportSearch", "", "Add vehicle", "transport") + table(["Vehicle ID", "Vehicle", "Route", "Driver", "Seats", "Status"], rows);
    bindToolbar("transport");
  }

  function renderStaff() {
    var rows = data.staff.map(function (item) {
      return "<tr><td><strong>" + item.id + "</strong></td><td>" + item.name + "</td><td>" + item.department + "</td><td>" + item.designation + "</td><td><span class=\"status-pill\">" + item.status + "</span></td></tr>";
    });
    workspace.innerHTML = toolbar("staffSearch", "", "Add staff", "staff") + table(["Staff ID", "Name", "Department", "Designation", "Status"], rows);
    bindToolbar("staff");
  }

  function renderSettings() {
    var settings = data.settings;
    workspace.innerHTML = '<section class="panel"><h2>School settings</h2><form class="form-grid" id="settingsForm">' +
      '<label>School name<input name="schoolName" value="' + settings.schoolName + '" required></label>' +
      '<label>Academic year<input name="academicYear" value="' + settings.academicYear + '" required></label>' +
      '<label>Current term<input name="currentTerm" value="' + settings.currentTerm + '" required></label>' +
      '<label>School email<input name="email" type="email" value="' + settings.email + '" required></label>' +
      '<div class="modal-footer span-2"><button class="primary-button" type="submit">Save settings</button></div></form></section>';
    document.getElementById("settingsForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var values = {};
      new FormData(event.target).forEach(function (value, key) { values[key] = value; });
      data.settings = values;
      saveData();
      showToast("School settings saved.");
    });
  }

  function openCreateModal(viewName) {
    var form = "";
    if (viewName === "students") form = studentForm();
    else if (viewName === "teachers") form = teacherForm();
    else if (viewName === "classes") form = classForm();
    else if (viewName === "announcements") form = announcementForm();
    else if (viewName === "examinations") form = examinationForm();
    else if (viewName === "fees") form = feeForm();
    else if (viewName === "timetable") form = timetableForm();
    else if (viewName === "library") form = libraryForm();
    else if (viewName === "transport") form = transportForm();
    else if (viewName === "staff") form = staffForm();
    else { showToast("Admissions are submitted through the public admissions form."); return; }
    modalTitle.textContent = "Add " + viewName.replace(/s$/, "");
    modalContent.innerHTML = form;
    modalBackdrop.hidden = false;
  }

  function studentForm() {
    return '<form class="form-grid" data-record-form="students"><label>Full name<input name="name" required></label><label>Admission number<input name="id" required></label><label>Class<select name="className">' + data.classes.map(function (c) { return '<option>' + c.name + '</option>'; }).join("") + '</select></label><label>Gender<select name="gender"><option>Female</option><option>Male</option></select></label><input type="hidden" name="status" value="Active"><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Save student</button></div></form>';
  }
  function teacherForm() {
    return '<form class="form-grid" data-record-form="teachers"><label>Full name<input name="name" required></label><label>Staff number<input name="id" required></label><label>Subjects<input name="subjects" required></label><label>Department<input name="department" required></label><input type="hidden" name="status" value="Active"><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Save teacher</button></div></form>';
  }
  function classForm() {
    return '<form class="form-grid" data-record-form="classes"><label>Class ID<input name="id" required></label><label>Class name<input name="name" required></label><label>Class teacher<input name="classTeacher"></label><label>Students<input name="students" type="number" value="0"></label><input type="hidden" name="status" value="Active"><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Save class</button></div></form>';
  }
  function announcementForm() {
    return '<form class="form-grid" data-record-form="announcements"><label class="span-2">Title<input name="title" required></label><label>Audience<select name="audience"><option>Whole school</option><option>Parents</option><option>Teachers</option><option>Students</option></select></label><label>Publication date<input name="date" type="date" value="' + new Date().toISOString().slice(0, 10) + '" required></label><input type="hidden" name="status" value="Published"><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Publish</button></div></form>';
  }
  function examinationForm() {
    return '<form class="form-grid" data-record-form="examinations"><label class="span-2">Assessment name<input name="name" required></label><label>Class<select name="className">' + data.classes.map(function (c) { return "<option>" + c.name + "</option>"; }).join("") + '</select></label><label>Assessment date<input name="date" type="date" required></label><input type="hidden" name="status" value="Draft"><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Create assessment</button></div></form>';
  }
  function feeForm() {
    return '<form class="form-grid" data-record-form="fees"><label>Student<select name="studentId">' + data.students.map(function (s) { return '<option value="' + s.id + '">' + s.name + "</option>"; }).join("") + '</select></label><label>Term<select name="term"><option>Term 1</option><option>Term 2</option><option>Term 3</option></select></label><label>Invoiced amount<input name="amount" type="number" min="0" required></label><label>Amount paid<input name="paid" type="number" min="0" value="0" required></label><input type="hidden" name="status" value="Part paid"><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Save fee record</button></div></form>';
  }
  function timetableForm() {
    return '<form class="form-grid" data-record-form="timetable"><label>Class<select name="className">' + data.classes.map(function (c) { return "<option>" + c.name + "</option>"; }).join("") + '</select></label><label>Day<select name="day"><option>Monday</option><option>Tuesday</option><option>Wednesday</option><option>Thursday</option><option>Friday</option></select></label><label>Period<input name="period" placeholder="08:00 - 08:40" required></label><label>Subject<input name="subject" required></label><label>Teacher<select name="teacher">' + data.teachers.map(function (t) { return "<option>" + t.name + "</option>"; }).join("") + '</select></label><label>Room<input name="room" required></label><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Add lesson</button></div></form>';
  }
  function libraryForm() {
    return '<form class="form-grid" data-record-form="library"><label class="span-2">Book title<input name="title" required></label><label>Category<input name="category" required></label><label>Copies<input name="copies" type="number" min="1" value="1" required></label><input type="hidden" name="available" value="1"><input type="hidden" name="status" value="Available"><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Register book</button></div></form>';
  }
  function transportForm() {
    return '<form class="form-grid" data-record-form="transport"><label>Vehicle<input name="vehicle" required></label><label>Route<input name="route" required></label><label>Driver<input name="driver" required></label><label>Seats<input name="seats" type="number" min="1" required></label><input type="hidden" name="status" value="Active"><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Add vehicle</button></div></form>';
  }
  function staffForm() {
    return '<form class="form-grid" data-record-form="staff"><label>Full name<input name="name" required></label><label>Department<input name="department" required></label><label>Designation<input name="designation" required></label><input type="hidden" name="status" value="Active"><div class="modal-footer span-2"><button class="secondary-button" type="button" data-close>Cancel</button><button class="primary-button" type="submit">Add staff</button></div></form>';
  }

  document.getElementById("closeModal").addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", function (event) { if (event.target === modalBackdrop) closeModal(); });
  function closeModal() { modalBackdrop.hidden = true; modalContent.innerHTML = ""; }
  modalContent.addEventListener("click", function (event) {
    if (event.target.hasAttribute("data-close")) closeModal();
  });
  modalContent.addEventListener("submit", function (event) {
    event.preventDefault();
    var form = event.target;
    var collection = form.dataset.recordForm;
    var values = {};
    new FormData(form).forEach(function (value, key) { values[key] = value; });
    if (collection === "classes") values.students = Number(values.students);
    if (collection === "fees") {
      values.amount = Number(values.amount);
      values.paid = Number(values.paid);
      var student = data.students.find(function (item) { return item.id === values.studentId; });
      values.studentName = student ? student.name : "Unknown student";
      values.status = values.paid >= values.amount ? "Paid" : (values.paid > 0 ? "Part paid" : "Outstanding");
    }
    if (collection === "library") {
      values.copies = Number(values.copies);
      values.available = Number(values.available || values.copies);
    }
    if (collection === "transport") values.seats = Number(values.seats);
    values.id = values.id || (collection.slice(0, 3).toUpperCase() + "-" + Date.now().toString().slice(-6));
    data[collection].push(values);
    saveData();
    closeModal();
    showToast("Record saved.");
    renderView(collection === "announcements" ? "announcements" : collection);
  });
})();
