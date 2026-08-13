import bcrypt from "bcryptjs";

import { pool } from "./db/db";


const students = [
    {
        studentId: "02230123",
        password: "Abcd1234",
        fullName: "Test Student"
    },
    {
        studentId: "02240355",
        password: "Choden12",
        fullName: "Choden User"
    }
];


for (const student of students) {
    const passwordHash =
        await bcrypt.hash(
            student.password,
            10
        );


    const existing =
        await pool.query(
            `
            SELECT id
            FROM students
            WHERE student_id = $1
            `,
            [student.studentId]
        );


    if (existing.rows.length > 0) {

        console.log(
            `Student ${student.studentId} already exists.`
        );

    } else {

        await pool.query(
            `
            INSERT INTO students
            (
                student_id,
                password_hash,
                full_name
            )
            VALUES ($1, $2, $3)
            `,
            [
                student.studentId,
                passwordHash,
                student.fullName
            ]
        );


        console.log(
            `Student ${student.studentId} created successfully.`
        );
    }
}


await pool.end();