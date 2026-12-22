<<<<<<< HEAD
```javascript
// ========================================
// STUDENT DATA
// ========================================

let students = [];

try {
    students = JSON.parse(localStorage.getItem("students")) || [];
    if (!Array.isArray(students)) students = [];
} catch (error) {
    students = [];
}

let performanceChart = null;
let gradeChart = null;
let resultChart = null;


// ========================================
// SAVE STUDENTS
// ========================================

function saveStudents() {
    try {
        localStorage.setItem("students", JSON.stringify(students));
        return true;
    } catch (error) {
        alert("Unable to save student data. Check browser storage.");
        return false;
    }
}


// ========================================
// GRADE AND STATUS
// ========================================

function getGrade(marks) {
    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    if (marks >= 35) return "D";
    return "F";
}

function getStatus(marks) {
    return marks >= 35 ? "Passed" : "Failed";
}


// ========================================
// PAGE NAVIGATION
// ========================================

function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active-page");
    });

    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) return;

    selectedPage.classList.add("active-page");

    if (pageId === "dashboard") updateDashboard();
    if (pageId === "students") displayStudents();
    if (pageId === "results") displayResults();
}


// ========================================
// ADD STUDENT - FIXED
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    const studentForm = document.getElementById("studentForm");

    if (!studentForm) {
        console.error("Student form not found!");
        return;
    }

    studentForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const name = document.getElementById("studentName").value.trim();
        const roll = document.getElementById("rollNumber").value.trim();
        const department = document.getElementById("department").value.trim();
        const marksValue = document.getElementById("marks").value;

        // Validate empty fields
        if (!name || !roll || !department || marksValue === "") {
            alert("Please fill all student details!");
            return;
        }

        const marks = Number(marksValue);

        // Validate marks
        if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
            alert("Marks must be between 0 and 100!");
            return;
        }

        // Check duplicate roll number
        const duplicate = students.some(student =>
            String(student.roll).toLowerCase() === roll.toLowerCase()
        );

        if (duplicate) {
            alert("Roll number already exists!");
            return;
        }

        // Create student object
        const student = {
            id: Date.now(),
            name: name,
            roll: roll,
            department: department,
            marks: marks
        };

        // Add student
        students.push(student);

        // Save data
        if (!saveStudents()) {
            students.pop();
            return;
        }

        // Clear form
        studentForm.reset();

        // Update all sections
        updateDashboard();
        displayStudents();
        displayResults();

        alert("Student added successfully!");

        // Navigate to dashboard
        showPage("dashboard");

    });

});


// ========================================
// DASHBOARD
// ========================================

function updateDashboard() {

    const total = students.length;

    const passed = students.filter(s => Number(s.marks) >= 35).length;
    const failed = total - passed;

    const average = total
        ? (students.reduce((sum, s) => sum + Number(s.marks), 0) / total).toFixed(2)
        : 0;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("passedStudents").textContent = passed;
    document.getElementById("failedStudents").textContent = failed;
    document.getElementById("averageMarks").textContent = average;

    if (typeof Chart === "undefined") return;

    if (performanceChart) performanceChart.destroy();
    if (gradeChart) gradeChart.destroy();
    if (resultChart) resultChart.destroy();

    // Performance Chart

    performanceChart = new Chart(
        document.getElementById("performanceChart"),
        {
            type: "bar",
            data: {
                labels: students.map(s => s.name),
                datasets: [{
                    label: "Marks",
                    data: students.map(s => Number(s.marks)),
                    backgroundColor: "#3b82f6",
                    borderRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        }
    );

    // Grade Chart

    const grades = ["A+", "A", "B", "C", "D", "F"];

    const gradeCounts = grades.map(grade =>
        students.filter(s => getGrade(Number(s.marks)) === grade).length
    );

    gradeChart = new Chart(
        document.getElementById("gradeChart"),
        {
            type: "doughnut",
            data: {
                labels: grades,
                datasets: [{
                    data: gradeCounts,
                    backgroundColor: [
                        "#2563eb",
                        "#16a34a",
                        "#eab308",
                        "#f97316",
                        "#a855f7",
                        "#dc2626"
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );

    // Pass vs Fail Chart

    resultChart = new Chart(
        document.getElementById("resultChart"),
        {
            type: "pie",
            data: {
                labels: ["Passed", "Failed"],
                datasets: [{
                    data: [passed, failed],
                    backgroundColor: ["#16a34a", "#dc2626"]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );
}


// ========================================
// DISPLAY STUDENTS
// ========================================

function displayStudents() {

    const container = document.getElementById("studentList");
    const searchInput = document.getElementById("searchInput");

    if (!container) return;

    const search = searchInput ? searchInput.value.toLowerCase() : "";

    container.innerHTML = "";

    const filtered = students.filter(s =>
        s.name.toLowerCase().includes(search) ||
        s.roll.toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        container.textContent = "No students found.";
        return;
    }

    filtered.forEach(student => {

        const card = document.createElement("div");
        card.className = "student-card";

        const heading = document.createElement("h3");
        heading.textContent = student.name;

        const details = document.createElement("p");

        details.textContent =
            `Roll: ${student.roll} | Department: ${student.department} | Marks: ${student.marks} | Grade: ${getGrade(Number(student.marks))}`;

        card.append(heading, details);

        card.append(
            createButton("View Profile", "profile-btn", () => viewProfile(student.id)),
            createButton("Edit", "edit-btn", () => editStudent(student.id)),
            createButton("Download Marksheet", "", () => downloadMarksheet(student.id)),
            createButton("Delete", "delete-btn", () => deleteStudent(student.id))
        );

        container.appendChild(card);

    });
}


// ========================================
// BUTTON CREATION
// ========================================

function createButton(label, className, callback) {

    const button = document.createElement("button");

    button.textContent = label;
    button.className = "action-btn " + className;

    button.addEventListener("click", callback);

    return button;
}


// ========================================
// VIEW PROFILE
// ========================================

function viewProfile(id) {

    const student = students.find(s => s.id === id);

    if (!student) return;

    const details = document.getElementById("profileDetails");

    details.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = "Student Profile";

    details.appendChild(heading);

    [
        ["Name", student.name],
        ["Roll Number", student.roll],
        ["Department", student.department],
        ["Marks", `${student.marks}/100`],
        ["Grade", getGrade(Number(student.marks))],
        ["Status", getStatus(Number(student.marks))]
    ].forEach(([label, value]) => {

        const p = document.createElement("p");
        const strong = document.createElement("strong");

        strong.textContent = label + ": ";

        p.append(strong, document.createTextNode(value));

        details.appendChild(p);

    });

    document.getElementById("profileModal").style.display = "flex";
}


function closeProfile() {
    document.getElementById("profileModal").style.display = "none";
}


// ========================================
// EDIT STUDENT
// ========================================

function editStudent(id) {

    const student = students.find(s => s.id === id);

    if (!student) return;

    document.getElementById("editId").value = student.id;
    document.getElementById("editName").value = student.name;
    document.getElementById("editRoll").value = student.roll;
    document.getElementById("editDepartment").value = student.department;
    document.getElementById("editMarks").value = student.marks;

    document.getElementById("editModal").style.display = "flex";
}


document.getElementById("editForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const id = Number(document.getElementById("editId").value);

    const student = students.find(s => s.id === id);

    if (!student) return;

    const name = document.getElementById("editName").value.trim();
    const roll = document.getElementById("editRoll").value.trim();
    const department = document.getElementById("editDepartment").value.trim();
    const marksValue = document.getElementById("editMarks").value;

    const marks = Number(marksValue);

    if (!name || !roll || !department || marksValue === "") {
        alert("Please fill all fields!");
        return;
    }

    if (marks < 0 || marks > 100) {
        alert("Marks must be between 0 and 100!");
        return;
    }

    if (students.some(s =>
        s.id !== id && s.roll.toLowerCase() === roll.toLowerCase()
    )) {
        alert("Roll number already exists!");
        return;
    }

    const oldStudent = { ...student };

    student.name = name;
    student.roll = roll;
    student.department = department;
    student.marks = marks;

    if (!saveStudents()) {
        Object.assign(student, oldStudent);
        return;
    }

    closeEdit();

    displayStudents();
    updateDashboard();
    displayResults();

    alert("Student updated successfully!");

});


function closeEdit() {
    document.getElementById("editModal").style.display = "none";
}


// ========================================
// DELETE STUDENT
// ========================================

function deleteStudent(id) {

    if (!confirm("Are you sure you want to delete this student?")) return;

    students = students.filter(s => s.id !== id);

    if (!saveStudents()) return;

    displayStudents();
    updateDashboard();
    displayResults();

    alert("Student deleted successfully!");
}


// ========================================
// RESULTS TABLE
// ========================================

function displayResults() {

    const container = document.getElementById("resultsTable");

    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No student records available.</p>";
        return;
    }

    let html = `
        <div class="table-container">
        <table>
            <tr>
                <th>Name</th>
                <th>Roll Number</th>
                <th>Department</th>
                <th>Marks</th>
                <th>Grade</th>
                <th>Status</th>
            </tr>
    `;

    students.forEach(s => {

        html += `
            <tr>
                <td>${escapeHTML(s.name)}</td>
                <td>${escapeHTML(s.roll)}</td>
                <td>${escapeHTML(s.department)}</td>
                <td>${s.marks}/100</td>
                <td>${getGrade(Number(s.marks))}</td>
                <td>${getStatus(Number(s.marks))}</td>
            </tr>
        `;

    });

    html += "</table></div>";

    container.innerHTML = html;
}


// ========================================
// DOWNLOAD MARKSHEET
// ========================================

function downloadMarksheet(id) {

    const student = students.find(s => s.id === id);

    if (!student) return;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups in your browser.");
        return;
    }

    printWindow.document.write(`
        <html>
        <head>
            <title>Student Marksheet</title>
            <style>
                body {
                    font-family: Arial;
                    padding: 40px;
                    text-align: center;
                }

                .sheet {
                    border: 2px solid #172554;
                    padding: 35px;
                    max-width: 600px;
                    margin: auto;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 25px;
                }

                td, th {
                    border: 1px solid black;
                    padding: 12px;
                }
            </style>
        </head>

        <body>
            <div class="sheet">
                <h1>STUDENT MARKSHEET</h1>
                <h3>Student Result Management System</h3>
                <hr>

                <p>Name: ${escapeHTML(student.name)}</p>
                <p>Roll Number: ${escapeHTML(student.roll)}</p>
                <p>Department: ${escapeHTML(student.department)}</p>

                <table>
                    <tr><th>Details</th><th>Result</th></tr>
                    <tr><td>Marks</td><td>${student.marks}/100</td></tr>
                    <tr><td>Grade</td><td>${getGrade(Number(student.marks))}</td></tr>
                    <tr><td>Status</td><td>${getStatus(Number(student.marks))}</td></tr>
                </table>
            </div>

            <script>
                window.onload = () => window.print();
            <\/script>
        </body>
        </html>
    `);

    printWindow.document.close();
}


// ========================================
// HTML SECURITY
// ========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


// ========================================
// INITIAL LOAD
// ========================================

updateDashboard();
displayStudents();
displayResults();
```
=======

let students = JSON.parse(localStorage.getItem("students")) || [];

let performanceChart = null;
let gradeChart = null;
let resultChart = null;

function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

function getGrade(marks) {
    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    if (marks >= 35) return "D";
    return "F";
}

function getStatus(marks) {
    return marks >= 35 ? "Passed" : "Failed";
}

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active-page");
    });

    document.getElementById(pageId).classList.add("active-page");

    if (pageId === "dashboard") {
        updateDashboard();
    }

    if (pageId === "students") {
        displayStudents();
    }

    if (pageId === "results") {
        displayResults();
    }
}

// ADD STUDENT
document.getElementById("studentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const student = {
        id: Date.now(),
        name: document.getElementById("studentName").value.trim(),
        roll: document.getElementById("rollNumber").value.trim(),
        department: document.getElementById("department").value.trim(),
        marks: Number(document.getElementById("marks").value)
    };

    if (student.marks < 0 || student.marks > 100) {
        alert("Marks must be between 0 and 100.");
        return;
    }

    if (students.some(s => s.roll.toLowerCase() === student.roll.toLowerCase())) {
        alert("Roll number already exists!");
        return;
    }

    students.push(student);
    saveStudents();

    this.reset();

    alert("Student added successfully!");

    showPage("dashboard");
});

// DASHBOARD AND CHARTS
function updateDashboard() {
    const total = students.length;

    const passed = students.filter(s => s.marks >= 35).length;
    const failed = total - passed;

    const average = total
        ? (students.reduce((sum, s) => sum + s.marks, 0) / total).toFixed(2)
        : 0;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("passedStudents").textContent = passed;
    document.getElementById("failedStudents").textContent = failed;
    document.getElementById("averageMarks").textContent = average;

    if (typeof Chart === "undefined") {
        document.querySelector(".chart-grid").innerHTML =
            "<p>Chart library could not load. Please check your internet connection.</p>";
        return;
    }

    // Remove old charts before creating new ones
    if (performanceChart) performanceChart.destroy();
    if (gradeChart) gradeChart.destroy();
    if (resultChart) resultChart.destroy();

    // STUDENT PERFORMANCE BAR CHART
    performanceChart = new Chart(
        document.getElementById("performanceChart"),
        {
            type: "bar",
            data: {
                labels: students.map(s => s.name),
                datasets: [{
                    label: "Marks",
                    data: students.map(s => s.marks),
                    backgroundColor: "#3b82f6",
                    borderRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: "Marks"
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const student = students[context.dataIndex];
                                return `Marks: ${student.marks}/100 | Grade: ${getGrade(student.marks)}`;
                            }
                        }
                    }
                }
            }
        }
    );

    // GRADE DISTRIBUTION DOUGHNUT CHART
    const grades = ["A+", "A", "B", "C", "D", "F"];

    const gradeCounts = grades.map(grade =>
        students.filter(s => getGrade(s.marks) === grade).length
    );

    gradeChart = new Chart(
        document.getElementById("gradeChart"),
        {
            type: "doughnut",
            data: {
                labels: grades,
                datasets: [{
                    data: gradeCounts,
                    backgroundColor: [
                        "#2563eb",
                        "#16a34a",
                        "#eab308",
                        "#f97316",
                        "#a855f7",
                        "#dc2626"
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: context =>
                                `${context.label}: ${context.raw} student(s)`
                        }
                    }
                }
            }
        }
    );

    // PASS VS FAIL PIE CHART
    resultChart = new Chart(
        document.getElementById("resultChart"),
        {
            type: "pie",
            data: {
                labels: ["Passed", "Failed"],
                datasets: [{
                    data: [passed, failed],
                    backgroundColor: ["#16a34a", "#dc2626"]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: context =>
                                `${context.label}: ${context.raw} student(s)`
                        }
                    }
                }
            }
        }
    );
}

// STUDENT MANAGEMENT
function displayStudents() {
    const container = document.getElementById("studentList");
    const search = document.getElementById("searchInput").value.toLowerCase();

    container.innerHTML = "";

    const filtered = students.filter(s =>
        s.name.toLowerCase().includes(search) ||
        s.roll.toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        container.textContent = "No students found.";
        return;
    }

    filtered.forEach(student => {
        const card = document.createElement("div");
        card.className = "student-card";

        const heading = document.createElement("h3");
        heading.textContent = student.name;

        const details = document.createElement("p");
        details.textContent =
            `Roll: ${student.roll} | Marks: ${student.marks} | Grade: ${getGrade(student.marks)}`;

        card.append(heading, details);

        card.append(
            createButton("View Profile", "profile-btn", () => viewProfile(student.id)),
            createButton("Edit", "edit-btn", () => editStudent(student.id)),
            createButton("Download Marksheet", "", () => downloadMarksheet(student.id)),
            createButton("Delete", "delete-btn", () => deleteStudent(student.id))
        );

        container.appendChild(card);
    });
}

function createButton(label, className, callback) {
    const button = document.createElement("button");
    button.textContent = label;
    button.className = "action-btn " + className;
    button.addEventListener("click", callback);
    return button;
}

// VIEW PROFILE
function viewProfile(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    const details = document.getElementById("profileDetails");
    details.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = "Student Profile";
    details.appendChild(heading);

    [
        ["Name", student.name],
        ["Roll Number", student.roll],
        ["Department", student.department],
        ["Marks", `${student.marks}/100`],
        ["Grade", getGrade(student.marks)],
        ["Status", getStatus(student.marks)]
    ].forEach(([label, value]) => {
        const p = document.createElement("p");
        p.style.margin = "15px 0";
        const strong = document.createElement("strong");
        strong.textContent = label + ": ";
        p.append(strong, document.createTextNode(value));
        details.appendChild(p);
    });

    document.getElementById("profileModal").style.display = "flex";
}

function closeProfile() {
    document.getElementById("profileModal").style.display = "none";
}

// EDIT STUDENT
function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    document.getElementById("editId").value = student.id;
    document.getElementById("editName").value = student.name;
    document.getElementById("editRoll").value = student.roll;
    document.getElementById("editDepartment").value = student.department;
    document.getElementById("editMarks").value = student.marks;

    document.getElementById("editModal").style.display = "flex";
}

document.getElementById("editForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const id = Number(document.getElementById("editId").value);
    const student = students.find(s => s.id === id);
    if (!student) return;

    const roll = document.getElementById("editRoll").value.trim();

    if (students.some(s => s.id !== id &&
        s.roll.toLowerCase() === roll.toLowerCase())) {
        alert("Roll number already exists!");
        return;
    }

    const marks = Number(document.getElementById("editMarks").value);

    if (marks < 0 || marks > 100) {
        alert("Marks must be between 0 and 100.");
        return;
    }

    student.name = document.getElementById("editName").value.trim();
    student.roll = roll;
    student.department = document.getElementById("editDepartment").value.trim();
    student.marks = marks;

    saveStudents();
    closeEdit();
    displayStudents();
    updateDashboard();
    displayResults();

    alert("Student updated successfully!");
});

function closeEdit() {
    document.getElementById("editModal").style.display = "none";
}

// DELETE STUDENT
function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) return;

    students = students.filter(s => s.id !== id);
    saveStudents();

    displayStudents();
    updateDashboard();
    displayResults();
}

// RESULTS TABLE
function displayResults() {
    const container = document.getElementById("resultsTable");

    if (students.length === 0) {
        container.innerHTML = "<p>No student records available.</p>";
        return;
    }

    let html = `
        <div class="table-container">
        <table>
            <tr>
                <th>Name</th>
                <th>Roll Number</th>
                <th>Department</th>
                <th>Marks</th>
                <th>Grade</th>
                <th>Status</th>
            </tr>
    `;

    students.forEach(s => {
        html += `
            <tr>
                <td>${escapeHTML(s.name)}</td>
                <td>${escapeHTML(s.roll)}</td>
                <td>${escapeHTML(s.department)}</td>
                <td>${s.marks}/100</td>
                <td>${getGrade(s.marks)}</td>
                <td>${getStatus(s.marks)}</td>
            </tr>
        `;
    });

    container.innerHTML = html + "</table></div>";
}

// DOWNLOAD MARKSHEET
function downloadMarksheet(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups in your browser.");
        return;
    }

    printWindow.document.write(`
        <html>
        <head>
            <title>Student Marksheet</title>
            <style>
                body {
                    font-family: Arial;
                    padding: 40px;
                    text-align: center;
                }
                .sheet {
                    border: 2px solid #172554;
                    padding: 35px;
                    max-width: 600px;
                    margin: auto;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 25px;
                }
                td, th {
                    border: 1px solid black;
                    padding: 12px;
                }
            </style>
        </head>
        <body>
            <div class="sheet">
                <h1>STUDENT MARKSHEET</h1>
                <h3>Student Result Management System</h3>
                <hr>
                <p>Name: ${escapeHTML(student.name)}</p>
                <p>Roll Number: ${escapeHTML(student.roll)}</p>
                <p>Department: ${escapeHTML(student.department)}</p>
                <table>
                    <tr><th>Details</th><th>Result</th></tr>
                    <tr><td>Marks</td><td>${student.marks}/100</td></tr>
                    <tr><td>Grade</td><td>${getGrade(student.marks)}</td></tr>
                    <tr><td>Status</td><td>${getStatus(student.marks)}</td></tr>
                </table>
            </div>
            <script>
                window.onload = () => window.print();
            <\/script>
        </body>
        </html>
    `);

    printWindow.document.close();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// INITIAL LOAD
updateDashboard();
displayStudents();
displayResults();
>>>>>>> 3d7b23b1c490f255a738bf4b0ff438dbefd2d779
