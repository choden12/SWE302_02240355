// Student ID - R1 and R2
export function validateStudentId(id: string): boolean {
    return /^\d{8}$/.test(id);
}

// Password - R3 and R4
export function validatePassword(password: string): boolean {
    if (password.length < 8 || password.length > 12) {
        return false;
    }

    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    return hasUppercase && hasLowercase && hasNumber;
}

// Payment Screenshot - R6
export function validateScreenshot(file: Express.Multer.File | null): boolean {
    if (!file) {
        return false;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png"
    ];

    return allowedTypes.includes(file.mimetype);
}

// Transaction Number - R7
export function validateTransactionNumber(transactionNumber: string): boolean {
    return /^\d{3}-\d{9}$/.test(transactionNumber);
}

// Payment verification - R8 and R9
export function verifyPayment(
    screenshotValid: boolean,
    transactionValid: boolean,
    paymentVerified: boolean
): boolean {
    return screenshotValid && transactionValid && paymentVerified;
}

// Registration conditions
export function checkRegistration(
    paymentVerified: boolean,
    drugTestVerified: boolean,
    registrationPeriodOpen: boolean
): string {
    if (!paymentVerified) {
        return "Tuition payment not verified.";
    }

    if (!drugTestVerified) {
        return "Drug testing report not verified.";
    }

    if (!registrationPeriodOpen) {
        return "Registration period is closed.";
    }

    return "Registration Allowed";
}

// Duplicate module checking
export function isDuplicateModule(
    moduleCode: string,
    registeredModules: string[]
): boolean {
    return registeredModules.includes(moduleCode);
}