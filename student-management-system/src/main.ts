import "./style.css";

import {
    validateStudentId,
    validatePassword,
    validateScreenshot,
    validateTransactionNumber,
    checkRegistration,
    isDuplicateModule
} from "./validation";

import {
    loginStudent,
    submitPayment,
    registerModule,
    downloadResultsPDF,
    getCurrentStudent,
    getStudentRegistrations
} from "./api";

// Types
interface StudentResult {
    moduleCode: string;
    moduleTitle: string;
    grade: string;
}

// Student data
let registeredModules: string[] = [];

// HTML
document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
<header>
    <div class="header-content">
        <h1>Student Management System</h1>
        <p>Student Portal</p>
    </div>
</header>

<nav>
    <button data-section="login">Login</button>
    <button data-section="payment">Tuition Payment</button>
    <button data-section="registration">Registration</button>
    <button data-section="results">Results</button>
</nav>

<main>
    <!-- LOGIN -->
    <section id="login" class="section active">
        <div class="card">
            <h2>Student Login</h2>
            <p class="description">
                Login using your Student ID and password.
            </p>
            <form id="loginForm">
                <label for="studentId">Student ID</label>
                <input type="text" id="studentId" placeholder="Enter 8-digit Student ID" />
                <small>Example: 02230123</small>

                <label for="password">Password</label>
                <input type="password" id="password" placeholder="Enter password" />
                <small>8–12 characters with uppercase, lowercase and number.</small>

                <button type="submit" class="primary">Login</button>
            </form>
            <p id="loginMessage" class="message"></p>
        </div>
    </section>

    <!-- PAYMENT -->
    <section id="payment" class="section">
        <div class="card">
            <h2>Tuition Payment</h2>
            <p class="description">
                Pay your tuition fees using Mobile Banking.
            </p>
            <form id="paymentForm">
                <label for="paymentMethod">Payment Method</label>
                <select id="paymentMethod">
                    <option value="">Select payment method</option>
                    <option value="mobile">Mobile Banking</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                </select>

                <label for="paymentScreenshot">Payment Screenshot</label>
                <input type="file" id="paymentScreenshot" accept=".jpg,.jpeg,.png" />
                <small>Accepted formats: JPG, JPEG and PNG.</small>

                <label for="transactionNumber">Transaction Number</label>
                <input type="text" id="transactionNumber" placeholder="123-123456789" />

                <button type="submit" class="primary">Submit Payment</button>
            </form>
            <p id="paymentMessage" class="message"></p>
        </div>
    </section>

    <!-- REGISTRATION -->
    <section id="registration" class="section">
        <div class="card">
            <h2>Module Registration</h2>
            <p class="description">
                Complete all requirements before registering.
            </p>

            <label for="module">Select Module</label>
            <select id="module">
                <option value="">Select a module</option>
                <option value="SWE302">SWE302 - Software Testing</option>
                <option value="WEB303">WEB303 - Microservices</option>
                <option value="Mat205">Mat205 - Statistics and Probability</option>
            </select>

            <div class="requirements">
                <label>
                    <input type="checkbox" id="paymentVerified" />
                    Tuition Payment Verified
                </label>

                <label>
                    <input type="checkbox" id="drugVerified" />
                    Drug Testing Report Verified
                </label>

                <label>
                    <input type="checkbox" id="periodOpen" />
                    Registration Period Open
                </label>
            </div>

            <button id="registerButton" class="primary">Register Module</button>
            <p id="registrationMessage" class="message"></p>

            <h3>Registered Modules</h3>
            <ul id="moduleList"></ul>
        </div>
    </section>

    <!-- RESULTS -->
    <section id="results" class="section">
        <div class="card">
            <h2>Semester Results</h2>
            <p class="description">
                Only registered students can view their results.
            </p>

            <button id="viewResultsButton" class="primary">View Results</button>
            <div id="resultArea"></div>

            <button id="downloadButton" class="secondary" style="display:none;">
                Download Results as PDF
            </button>
        </div>
    </section>
</main>

<footer>
    <p>Student Management System © 2026</p>
</footer>
`;

// Navigation
const navigationButtons = document.querySelectorAll<HTMLButtonElement>("nav button");
navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
        const sectionId = button.dataset.section;
        document.querySelectorAll<HTMLElement>(".section").forEach(section => {
            section.classList.remove("active");
        });
        document.getElementById(sectionId!)?.classList.add("active");
    });
});

// Login
const loginForm = document.querySelector<HTMLFormElement>("#loginForm")!;
loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const studentId = document.querySelector<HTMLInputElement>("#studentId")!.value.trim();
    const password = document.querySelector<HTMLInputElement>("#password")!.value;
    const message = document.querySelector<HTMLParagraphElement>("#loginMessage")!;

    if (!studentId) {
        message.textContent = "Student ID is mandatory.";
        message.className = "message error";
        return;
    }

    if (!validateStudentId(studentId)) {
        message.textContent = "Student ID must contain exactly 8 digits.";
        message.className = "message error";
        return;
    }

    if (!password) {
        message.textContent = "Password is mandatory.";
        message.className = "message error";
        return;
    }

    if (!validatePassword(password)) {
        message.textContent = "Password must contain 8–12 characters with uppercase, lowercase and number.";
        message.className = "message error";
        return;
    }

    try {
        message.textContent = "Logging in...";
        message.className = "message";

        await loginStudent(studentId, password);

        message.textContent = "Login successful!";
        message.className = "message success";

        (event.target as HTMLFormElement).reset();
    } catch (error) {
        message.textContent = error instanceof Error ? error.message : "Login failed. Please try again.";
        message.className = "message error";
    }
});

// Tuition Payment
const paymentForm = document.querySelector<HTMLFormElement>("#paymentForm")!;
paymentForm.addEventListener("submit", async event => {
    event.preventDefault();

    const method = document.querySelector<HTMLSelectElement>("#paymentMethod")!.value;
    const file = document.querySelector<HTMLInputElement>("#paymentScreenshot")!.files?.[0] ?? null;
    const transactionNumber = document.querySelector<HTMLInputElement>("#transactionNumber")!.value.trim();
    const message = document.querySelector<HTMLParagraphElement>("#paymentMessage")!;

    if (method !== "mobile") {
        message.textContent = "Payment must be made using Mobile Banking.";
        message.className = "message error";
        return;
    }

    const screenshotValid = validateScreenshot(file);
    if (!screenshotValid) {
        message.textContent = "Please upload a JPG, JPEG or PNG screenshot.";
        message.className = "message error";
        return;
    }

    const transactionValid = validateTransactionNumber(transactionNumber);
    if (!transactionValid) {
        message.textContent = "Transaction number must follow 123-123456789 format.";
        message.className = "message error";
        return;
    }

    try {
        const student = getCurrentStudent();
        if (!student) {
            message.textContent = "Please login first.";
            message.className = "message error";
            return;
        }

        message.textContent = "Submitting payment...";
        message.className = "message";

        await submitPayment(student.studentId, method, transactionNumber, file!);

        message.textContent = "Payment submitted successfully. Electronic receipt generated.";
        message.className = "message success";

        (event.target as HTMLFormElement).reset();

        const paymentVerifiedCheckbox = document.querySelector<HTMLInputElement>("#paymentVerified");
        if (paymentVerifiedCheckbox) {
            paymentVerifiedCheckbox.checked = true;
        }
    } catch (error) {
        message.textContent = error instanceof Error ? error.message : "Payment submission failed.";
        message.className = "message error";
    }
});

// Registration
const registerButton = document.querySelector<HTMLButtonElement>("#registerButton")!;
registerButton.addEventListener("click", async () => {
    const module = document.querySelector<HTMLSelectElement>("#module")!.value;
    const payment = document.querySelector<HTMLInputElement>("#paymentVerified")!.checked;
    const drug = document.querySelector<HTMLInputElement>("#drugVerified")!.checked;
    const period = document.querySelector<HTMLInputElement>("#periodOpen")!.checked;
    const message = document.querySelector<HTMLParagraphElement>("#registrationMessage")!;

    if (!module) {
        message.textContent = "Please select a module.";
        message.className = "message error";
        return;
    }

    const registrationResult = checkRegistration(payment, drug, period);
    if (registrationResult !== "Registration Allowed") {
        message.textContent = registrationResult;
        message.className = "message error";
        return;
    }

    if (isDuplicateModule(module, registeredModules)) {
        message.textContent = "You cannot register the same module more than once.";
        message.className = "message error";
        return;
    }

    try {
        const student = getCurrentStudent();
        if (!student) {
            message.textContent = "Please login first.";
            message.className = "message error";
            return;
        }

        message.textContent = "Registering module...";
        message.className = "message";

        await registerModule(student.studentId, module);
        registeredModules.push(module);

        message.textContent = "Module registration successful.";
        message.className = "message success";

        displayModules();
    } catch (error) {
        message.textContent = error instanceof Error ? error.message : "Registration failed.";
        message.className = "message error";
    }
});

// Display Modules
function displayModules(): void {
    const moduleList = document.querySelector<HTMLUListElement>("#moduleList")!;
    moduleList.innerHTML = "";

    registeredModules.forEach(module => {
        const li = document.createElement("li");
        li.textContent = module;
        moduleList.appendChild(li);
    });
}

// ============================================
// RESULTS - COMPLETE FIXED VERSION
// ============================================

const viewResultsButton = document.querySelector<HTMLButtonElement>("#viewResultsButton")!;
viewResultsButton.addEventListener("click", async function() {
    const resultArea = document.querySelector<HTMLDivElement>("#resultArea")!;
    const downloadButton = document.querySelector<HTMLButtonElement>("#downloadButton")!;

    // Clear previous results and show loading
    resultArea.innerHTML = `<p style="text-align:center; color:#666; padding:20px;">📊 Loading results...</p>`;
    downloadButton.style.display = "none";

    try {
        // Get current student
        const student = getCurrentStudent();
        if (!student) {
            resultArea.innerHTML = `<p style="color:red; padding:20px;">❌ Please login first.</p>`;
            return;
        }

        console.log('📊 Fetching results for:', student.studentId);

        // Make the API call
        const response = await fetch(`http://localhost:5000/api/results/${student.studentId}`);
        const data = await response.json();
        
        console.log('📊 Response data:', data);

        // Check if we have results
        if (!data.results || data.results.length === 0) {
            resultArea.innerHTML = `
                <div style="background:#fff3cd; padding:20px; border-radius:8px; border-left:4px solid #ffc107;">
                    <p style="margin:0; color:#856404;">📭 No results available yet.</p>
                    <p style="margin:5px 0 0 0; font-size:14px; color:#666;">Please check back later after grades are published.</p>
                </div>
            `;
            downloadButton.style.display = "none";
            return;
        }

        // Build results table
        let html = `
            <div style="margin-top:20px; background:white; padding:20px; border-radius:10px; box-shadow:0 2px 10px rgba(0,0,0,0.1);">
                <div style="background:linear-gradient(135deg, #667eea 0%, #764ba2 100%); color:white; padding:20px; border-radius:10px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap;">
                    <div>
                        <h3 style="margin:0;">📊 Semester Results</h3>
                        <p style="margin:5px 0 0 0; opacity:0.9;">Spring 2026 Semester</p>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-size:16px; font-weight:bold;">${student.fullName}</div>
                        <div style="font-size:14px; opacity:0.9;">ID: ${student.studentId}</div>
                    </div>
                </div>
                
                <table style="width:100%; border-collapse:collapse;">
                    <thead>
                        <tr style="background:#4CAF50; color:white;">
                            <th style="padding:12px; text-align:left;">Module Code</th>
                            <th style="padding:12px; text-align:left;">Module Title</th>
                            <th style="padding:12px; text-align:left;">Grade</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        data.results.forEach((result: any) => {
            const gradeColor = result.grade.startsWith('A') || result.grade.startsWith('B') ? '#4CAF50' : '#FF9800';
            html += `
                <tr style="border-bottom:1px solid #eee;">
                    <td style="padding:10px;"><strong>${result.module_code}</strong></td>
                    <td style="padding:10px;">${result.module_title}</td>
                    <td style="padding:10px; color:${gradeColor}; font-weight:bold;">${result.grade}</td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
                <div style="margin-top:20px; text-align:center; color:#999; font-size:12px;">
                    Generated on ${new Date().toLocaleString()}
                </div>
            </div>
        `;

        resultArea.innerHTML = html;
        downloadButton.style.display = "block";

    } catch (error) {
        console.error('❌ Error:', error);
        resultArea.innerHTML = `
            <div style="background:#ffebee; padding:20px; border-radius:10px; border-left:4px solid #f44336;">
                <p style="margin:0; color:#c62828; font-weight:bold;">❌ Error loading results</p>
                <p style="margin:5px 0 0 0; color:#666; font-size:14px;">${error}</p>
            </div>
        `;
        downloadButton.style.display = "none";
    }
});

// PDF Download
const downloadButton = document.querySelector<HTMLButtonElement>("#downloadButton")!;
downloadButton.addEventListener("click", function() {
    const student = getCurrentStudent();
    if (!student) {
        alert("Please login first.");
        return;
    }
    window.open(`http://localhost:5000/api/results/${student.studentId}/pdf`, '_blank');
});