import { describe, expect, test } from "vitest";

import {
    validateStudentId,
    validatePassword,
    validateTransactionNumber,
    validateScreenshot,
    verifyPayment,
    checkRegistration,
    isDuplicateModule
} from "../src/validation";



// Student ID Tests

describe("Student ID Validation - R1/R2", () => {

    test("Accepts valid 8-digit Student ID", () => {

        expect(
            validateStudentId("02230123")
        ).toBe(true);

    });


    test("Rejects empty Student ID", () => {

        expect(
            validateStudentId("")
        ).toBe(false);

    });


    test("Rejects 7-digit Student ID", () => {

        expect(
            validateStudentId("1234567")
        ).toBe(false);

    });


    test("Rejects 9-digit Student ID", () => {

        expect(
            validateStudentId("123456789")
        ).toBe(false);

    });


    test("Rejects Student ID containing letters", () => {

        expect(
            validateStudentId("1234ABCD")
        ).toBe(false);

    });

});



// Password Tests
describe("Password Validation - R3/R4", () => {

    test("Accepts valid password", () => {

        expect(
            validatePassword("Abcd1234")
        ).toBe(true);

    });


    test("Rejects empty password", () => {

        expect(
            validatePassword("")
        ).toBe(false);

    });


    test("Rejects 7-character password", () => {

        expect(
            validatePassword("Abc1234")
        ).toBe(false);

    });


    test("Accepts 8-character password", () => {

        expect(
            validatePassword("Abcd1234")
        ).toBe(true);

    });


    test("Accepts 12-character password", () => {

        expect(
            validatePassword("Abcdef123456")
        ).toBe(true);

    });


    test("Rejects 13-character password", () => {

        expect(
            validatePassword("Abcdef1234567")
        ).toBe(false);

    });


    test("Rejects password without uppercase", () => {

        expect(
            validatePassword("abcdefg1")
        ).toBe(false);

    });


    test("Rejects password without lowercase", () => {

        expect(
            validatePassword("ABCDEFG1")
        ).toBe(false);

    });


    test("Rejects password without number", () => {

        expect(
            validatePassword("Abcdefgh")
        ).toBe(false);

    });

});



// Transaction Number Tests

describe("Transaction Number Validation - R7", () => {

    test("Accepts correct transaction format", () => {

        expect(
            validateTransactionNumber(
                "123-123456789"
            )
        ).toBe(true);

    });


    test("Rejects missing hyphen", () => {

        expect(
            validateTransactionNumber(
                "123123456789"
            )
        ).toBe(false);

    });


    test("Rejects short first segment", () => {

        expect(
            validateTransactionNumber(
                "12-123456789"
            )
        ).toBe(false);

    });


    test("Rejects long first segment", () => {

        expect(
            validateTransactionNumber(
                "1234-123456789"
            )
        ).toBe(false);

    });


    test("Rejects short second segment", () => {

        expect(
            validateTransactionNumber(
                "123-12345678"
            )
        ).toBe(false);

    });


    test("Rejects long second segment", () => {

        expect(
            validateTransactionNumber(
                "123-1234567890"
            )
        ).toBe(false);

    });


    test("Rejects empty transaction number", () => {

        expect(
            validateTransactionNumber("")
        ).toBe(false);

    });

});


// Payment Screenshot Tests

describe("Payment Screenshot - R6", () => {

    test("Accepts JPG file", () => {

        const file = new File(
            ["payment"],
            "payment.jpg",
            {
                type: "image/jpeg"
            }
        );

        expect(
            validateScreenshot(file)
        ).toBe(true);

    });


    test("Accepts JPEG file", () => {

        const file = new File(
            ["payment"],
            "payment.jpeg",
            {
                type: "image/jpeg"
            }
        );

        expect(
            validateScreenshot(file)
        ).toBe(true);

    });


    test("Accepts PNG file", () => {

        const file = new File(
            ["payment"],
            "payment.png",
            {
                type: "image/png"
            }
        );

        expect(
            validateScreenshot(file)
        ).toBe(true);

    });


    test("Rejects PDF file", () => {

        const file = new File(
            ["payment"],
            "payment.pdf",
            {
                type: "application/pdf"
            }
        );

        expect(
            validateScreenshot(file)
        ).toBe(false);

    });


    test("Rejects missing screenshot", () => {

        expect(
            validateScreenshot(null)
        ).toBe(false);

    });

});



// Payment Verification Tests

describe("Payment Verification - R8/R9", () => {

    test("Generates receipt when payment is verified", () => {

        expect(
            verifyPayment(
                true,
                true,
                true
            )
        ).toBe(true);

    });


    test("Rejects incomplete payment", () => {

        expect(
            verifyPayment(
                false,
                true,
                true
            )
        ).toBe(false);

    });


    test("Rejects invalid transaction", () => {

        expect(
            verifyPayment(
                true,
                false,
                true
            )
        ).toBe(false);

    });

});



// Registration Tests

describe("Student Registration", () => {

    test("Allows registration when all conditions are true", () => {

        expect(
            checkRegistration(
                true,
                true,
                true
            )
        ).toBe(
            "Registration Allowed"
        );

    });


    test("Rejects when payment is not verified", () => {

        expect(
            checkRegistration(
                false,
                true,
                true
            )
        ).toBe(
            "Tuition payment not verified."
        );

    });


    test("Rejects when drug test is not verified", () => {

        expect(
            checkRegistration(
                true,
                false,
                true
            )
        ).toBe(
            "Drug testing report not verified."
        );

    });


    test("Rejects when registration period is closed", () => {

        expect(
            checkRegistration(
                true,
                true,
                false
            )
        ).toBe(
            "Registration period is closed."
        );

    });


    test("Payment failure takes priority", () => {

        expect(
            checkRegistration(
                false,
                false,
                false
            )
        ).toBe(
            "Tuition payment not verified."
        );

    });

});



// Duplicate Module Tests

describe("Duplicate Module Registration", () => {

    test("Detects duplicate module", () => {

        expect(
            isDuplicateModule(
                "SWE302",
                ["SWE302", "WEB303"]
            )
        ).toBe(true);

    });


    test("Allows new module", () => {

        expect(
            isDuplicateModule(
                "Mat205",
                ["SWE302", "WEB303"]
            )
        ).toBe(false);

    });

});