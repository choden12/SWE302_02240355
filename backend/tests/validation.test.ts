import {
    describe,
    test,
    expect
} from "vitest";

import {
    validateStudentId,
    validatePassword,
    validateTransactionNumber,
    validateScreenshot,
    validatePaymentMethod,
    checkRegistrationConditions
} from "../src/validation.js";


describe("Student ID", () => {

    test("8 digits should be valid", () => {

        expect(
            validateStudentId("02230123")
        ).toBe(true);

    });


    test("7 digits should be invalid", () => {

        expect(
            validateStudentId("1234567")
        ).toBe(false);

    });


    test("9 digits should be invalid", () => {

        expect(
            validateStudentId("123456789")
        ).toBe(false);

    });


    test("letters should be invalid", () => {

        expect(
            validateStudentId("1234ABCD")
        ).toBe(false);

    });

});


describe("Password", () => {

    test("valid password", () => {

        expect(
            validatePassword("Abcd1234")
        ).toBe(true);

    });


    test("7 characters invalid", () => {

        expect(
            validatePassword("Abc1234")
        ).toBe(false);

    });


    test("8 characters valid", () => {

        expect(
            validatePassword("Abcdef12")
        ).toBe(true);

    });


    test("12 characters valid", () => {

        expect(
            validatePassword("Abcdef123456")
        ).toBe(true);

    });


    test("13 characters invalid", () => {

        expect(
            validatePassword("Abcdef1234567")
        ).toBe(false);

    });


    test("uppercase missing", () => {

        expect(
            validatePassword("abcdef12")
        ).toBe(false);

    });


    test("lowercase missing", () => {

        expect(
            validatePassword("ABCDEFG1")
        ).toBe(false);

    });


    test("number missing", () => {

        expect(
            validatePassword("Abcdefgh")
        ).toBe(false);

    });

});


describe("Transaction Number", () => {

    test("correct transaction number", () => {

        expect(
            validateTransactionNumber(
                "123-123456789"
            )
        ).toBe(true);

    });


    test("incorrect length", () => {

        expect(
            validateTransactionNumber(
                "12-123456789"
            )
        ).toBe(false);

    });


    test("missing hyphen", () => {

        expect(
            validateTransactionNumber(
                "123123456789"
            )
        ).toBe(false);

    });


    test("letters invalid", () => {

        expect(
            validateTransactionNumber(
                "ABC-123456789"
            )
        ).toBe(false);

    });

});


describe("Payment Screenshot", () => {

    test("JPG valid", () => {

        expect(
            validateScreenshot(
                "payment.jpg"
            )
        ).toBe(true);

    });


    test("JPEG valid", () => {

        expect(
            validateScreenshot(
                "payment.jpeg"
            )
        ).toBe(true);

    });


    test("PNG valid", () => {

        expect(
            validateScreenshot(
                "payment.png"
            )
        ).toBe(true);

    });


    test("PDF invalid", () => {

        expect(
            validateScreenshot(
                "payment.pdf"
            )
        ).toBe(false);

    });

});


describe("Payment Method", () => {

    test("Mobile Banking valid", () => {

        expect(
            validatePaymentMethod(
                "Mobile Banking"
            )
        ).toBe(true);

    });


    test("Cash invalid", () => {

        expect(
            validatePaymentMethod(
                "Cash"
            )
        ).toBe(false);

    });

});


describe("Registration Conditions", () => {

    test("all conditions pass", () => {

        expect(
            checkRegistrationConditions(
                true,
                true,
                true
            )
        ).toEqual({
            allowed: true
        });

    });


    test("payment failed", () => {

        expect(
            checkRegistrationConditions(
                false,
                true,
                true
            )
        ).toEqual({

            allowed: false,

            message:
                "Tuition payment not verified."

        });

    });


    test("drug test failed", () => {

        expect(
            checkRegistrationConditions(
                true,
                false,
                true
            )
        ).toEqual({

            allowed: false,

            message:
                "Drug testing report not verified."

        });

    });


    test("registration closed", () => {

        expect(
            checkRegistrationConditions(
                true,
                true,
                false
            )
        ).toEqual({

            allowed: false,

            message:
                "Registration period is closed."

        });

    });


    test("payment has priority", () => {

        expect(
            checkRegistrationConditions(
                false,
                false,
                false
            )
        ).toEqual({

            allowed: false,

            message:
                "Tuition payment not verified."

        });

    });

});