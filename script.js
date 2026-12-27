const getStudents = () =>
  JSON.parse(localStorage.getItem("students") || "[]");

const saveStudents = (students) =>
  localStorage.setItem("students", JSON.stringify(students));

// LOGIN
function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;
  const message = document.getElementById("message");

  if (role === "admin" &&
      username === "admin" && password === "admin123") {
    localStorage.setItem("role", "admin");
    window.location.href = "admin.html";
  }
  else if (role === "student" && username === password &&
           getStudents().some(s => s.roll === username)) {
    localStorage.setItem("role", "student");
    localStorage.setItem("studentRoll", username);
    window.location.href = "student.html";
  }
  else {
    message.textContent = "Invalid Username or Password";
  }
}

// LOGOUT
function logout() {
  localStorage.removeItem("role");
  localStorage.removeItem("studentRoll");
  window.location.href = "index.html";
}

// GET SUBJECTS
function getSelectedSubjects() {
  const year = document.getElementById("year").value;
  const sem = document.getElementById("semester").value;
  return semesters[year + "-" + sem] || [];
}

// DISPLAY SUBJECT INPUTS
function showSubjects() {
  const box = document.getElementById("subjects");
  if (!box) return;

  box.innerHTML = "<h3>Enter Subject Marks</h3>";

  getSelectedSubjects().forEach(subject => {
    box.innerHTML += `
      <label>${subject}</label>
      <input type="number" min="0" max="100"
        class="marks" data-subject="${subject}"
        placeholder="Enter marks for ${subject}">
    `;
  });
}

// ADD STUDENT
function addStudent() {
  const roll = document.getElementById("roll").value.trim();
  const name = document.getElementById("name").value.trim();
  const branch = document.getElementById("branch").value;
  const year = document.getElementById("year").value;
  const semester = document.getElementById("semester").value;

  if (!roll || !name) {
    alert("Please enter Roll Number and Name");
    return;
  }

  const students = getStudents();

  if (students.some(s =>
      s.roll === roll &&
      s.year === year &&
      s.semester === semester)) {
    alert("This semester result already exists");
    return;
  }

  const subjects = {};
  let valid = true;

  document.querySelectorAll(".marks").forEach(input => {
    const mark = input.value;

    if (mark === "" || Number(mark) < 0 || Number(mark) > 100) {
      valid = false;
    }

    subjects[input.dataset.subject] = Number(mark);
  });

  if (!valid) {
    alert("Enter valid marks (0 to 100) for every subject");
    return;
  }

  const values = Object.values(subjects);
  const total = values.reduce((a, b) => a + b, 0);
  const maximum = values.length * 100;
  const percentage = (total / maximum) * 100;
  const result = values.every(mark => mark >= 35)
    ? "PASS" : "FAIL";

  students.push({
    roll, name, branch, year, semester,
    subjects, total, maximum,
    percentage: percentage.toFixed(2),
    result
  });

  saveStudents(students);

  alert("Student Result Saved Successfully!");

  document.getElementById("roll").value = "";
  document.getElementById("name").value = "";

  showSubjects();
  displayStudents();
}

// DISPLAY ALL STUDENTS
function displayStudents() {
  const table = document.getElementById("studentTable");
  if (!table) return;

  table.innerHTML = "";

  getStudents().forEach(s => {
    table.innerHTML += `
      <tr>
        <td>${s.roll}</td>
        <td>${s.name}</td>
        <td>${s.branch}</td>
        <td>${s.year}</td>
        <td>${s.semester}</td>
        <td>${s.total}</td>
        <td>${s.percentage}%</td>
        <td>${s.result}</td>
      </tr>
    `;
  });
}

// STUDENT RESULT SEARCH
function viewResult() {
  const roll = document.getElementById("searchRoll").value.trim();
  const box = document.getElementById("resultBox");

  const records = getStudents().filter(s => s.roll === roll);

  if (!records.length) {
    box.innerHTML = "<p>No Results Found</p>";
    return;
  }

  box.innerHTML = "";

  records.forEach(s => {
    box.innerHTML += `
      <h3>${s.name} - ${s.roll}</h3>
      <p>Branch: ${s.branch}</p>
      <p>Year: ${s.year} | Semester: ${s.semester}</p>
      <p>Total: ${s.total}/${s.maximum}</p>
      <p>Percentage: ${s.percentage}%</p>
      <p>Result: ${s.result}</p>
      <button onclick="window.location.href='result.html?roll=${encodeURIComponent(s.roll)}&year=${s.year}&semester=${s.semester}'">
        View Marksheet
      </button>
    `;
  });
}

// INDIVIDUAL MARKSHEET
function showMarksheet() {
  const box = document.getElementById("marksheet");
  if (!box) return;

  const params = new URLSearchParams(window.location.search);
  const roll = params.get("roll");
  const year = params.get("year");
  const semester = params.get("semester");

  const s = getStudents().find(item =>
    item.roll === roll &&
    item.year === year &&
    item.semester === semester
  );

  if (!s) {
    box.innerHTML = "Result not found";
    return;
  }

  let html = `
    <h2>Student Details</h2>
    <p>Roll Number: ${s.roll}</p>
    <p>Name: ${s.name}</p>
    <p>Branch: ${s.branch}</p>
    <p>Year: ${s.year}</p>
    <p>Semester: ${s.semester}</p>
    <h2>Subject Marks</h2>
    <table>
    <tr><th>Subject</th><th>Marks</th></tr>
  `;

  Object.entries(s.subjects).forEach(([subject, mark]) => {
    html += `<tr><td>${subject}</td><td>${mark}</td></tr>`;
  });

  html += `
    </table>
    <h3>Total: ${s.total}/${s.maximum}</h3>
    <h3>Percentage: ${s.percentage}%</h3>
    <h3>Result: ${s.result}</h3>
  `;

  box.innerHTML = html;
}

// INITIALIZE PAGES
document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  const semester = document.getElementById("semester");

  if (year && semester) {
    year.addEventListener("change", showSubjects);
    semester.addEventListener("change", showSubjects);
    showSubjects();
    displayStudents();
  }

  if (document.getElementById("marksheet")) {
    showMarksheet();
  }
});
