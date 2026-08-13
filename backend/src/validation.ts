export function validateStudentId(
    studentId: string
): boolean {
    return /^\d{8}$/.test(studentId);
}


export function validatePassword(
    password: string
): boolean {

    if (
        password.length < 8 ||
        password.length > 12
    ) {
        return false;
    }

    return (
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password)
    );
}


export function validateTransactionNumber(
    transactionNumber: string
): boolean {
    return /^\d{3}-\d{9}$/.test(
        transactionNumber
    );
}


export function validateScreenshot(
    filename: string
): boolean {
    return /\.(jpg|jpeg|png)$/i.test(
        filename
    );
}


export function validatePaymentMethod(
    method: string
): boolean {
    return method === "Mobile Banking";
}


export function checkRegistrationConditions(
    tuitionPaid: boolean,
    drugTestVerified: boolean,
    registrationOpen: boolean
) {

    if (!tuitionPaid) {
        return {
            allowed: false,
            message: "Tuition payment not verified."
        };
    }

    if (!drugTestVerified) {
        return {
            allowed: false,
            message: "Drug testing report not verified."
        };
    }

    if (!registrationOpen) {
        return {
            allowed: false,
            message: "Registration period is closed."
        };
    }

    return {
        allowed: true
    };
}