// API Service for Student Management System
const API_URL = "http://localhost:5000";

// Store current student info
let currentStudent: { studentId: string; fullName: string } | null = null;

async function apiRequest(
    endpoint: string,
    method: string = "GET",
    body?: unknown,
    includeFormData: boolean = false
) {
    const url = `${API_URL}${endpoint}`;
    const options: RequestInit = {
        method,
        headers: includeFormData
            ? {}
            : { "Content-Type": "application/json" }
    };

    if (body) {
        if (includeFormData) {
            options.body = body as BodyInit;
        } else {
            options.body = JSON.stringify(body);
        }
    }

    try {
        const response = await fetch(url, options);

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || `HTTP Error: ${response.status}`);
        }

        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            return await response.json();
        }

        return response;
    } catch (error) {
        console.error(`API Error [${method} ${endpoint}]:`, error);
        throw error;
    }
}

export async function loginStudent(studentId: string, password: string) {
    const result = await apiRequest("/api/login", "POST", {
        studentId,
        password
    });
    currentStudent = result.student;
    return result;
}

export async function createStudent(
    studentId: string,
    password: string,
    fullName: string
) {
    return apiRequest("/api/students", "POST", {
        studentId,
        password,
        fullName
    });
}

export function getCurrentStudent() {
    return currentStudent;
}

export function setCurrentStudent(student: {
    studentId: string;
    fullName: string;
} | null) {
    currentStudent = student;
}

export async function getModules() {
    return apiRequest("/api/modules");
}

export async function submitPayment(
    studentId: string,
    paymentMethod: string,
    transactionNumber: string,
    screenshot: File
) {
    const formData = new FormData();
    formData.append("studentId", studentId);
    formData.append("paymentMethod", paymentMethod);
    formData.append("transactionNumber", transactionNumber);
    formData.append("screenshot", screenshot);

    return apiRequest("/api/payments", "POST", formData, true);
}

export async function verifyPayment(paymentId: number) {
    return apiRequest(`/api/payments/${paymentId}/verify`, "PUT");
}

export async function submitDrugTest(studentId: string, reportName: string) {
    return apiRequest("/api/drug-tests", "POST", {
        studentId,
        reportName
    });
}

export async function verifyDrugTest(reportId: number) {
    return apiRequest(`/api/drug-tests/${reportId}/verify`, "PUT");
}

export async function registerModule(studentId: string, moduleCode: string) {
    return apiRequest("/api/registrations", "POST", {
        studentId,
        moduleCode
    });
}

export async function getStudentRegistrations(studentId: string) {
    return apiRequest(`/api/registrations/${studentId}`);
}

// ✅ FIXED: Get student results with proper error handling
export async function getStudentResults(studentId: string) {
    console.log('📊 API: Fetching results for:', studentId);
    try {
        const response = await fetch(`${API_URL}/api/results/${studentId}`);
        
        console.log('📊 API: Response status:', response.status);
        
        if (!response.ok) {
            const error = await response.json();
            console.log('📊 API: Error response:', error);
            throw new Error(error.message || 'Failed to fetch results');
        }
        
        const data = await response.json();
        console.log('📊 API: Data received:', data);
        return data;
    } catch (error) {
        console.error('❌ API: Error fetching results:', error);
        throw error;
    }
}

export async function downloadResultsPDF(studentId: string) {
    const url = `${API_URL}/api/results/${studentId}/pdf`;
    const link = document.createElement("a");
    link.href = url;
    link.download = `${studentId}-results.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}