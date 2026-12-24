
const express = require('express');
const mongoose = require('mongoose');

const Student = require('./models/Student');

const app = express();

// Middleware to read JSON data
app.use(express.json());

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/studentDB')
.then(() => {
    console.log("MongoDB Connected Successfully");
})
.catch((err) => {
    console.log(err);
});


// 1. CREATE - Add Student
app.post('/students', async (req, res) => {
    try {
        const { name, age, course, branch } = req.body;

        // Validate input
        if (!name || age === undefined || !course || !branch) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (typeof name !== 'string' ||
            typeof course !== 'string' ||
            typeof branch !== 'string' ||
            typeof age !== 'number' ||
            !Number.isFinite(age) ||
            age <= 0) {

            return res.status(400).json({
                message: "Invalid input data"
            });
        }

        const student = new Student({
            name,
            age,
            course,
            branch
        });

        const savedStudent = await student.save();

        res.status(201).json(savedStudent);

    }
    catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
});


// 2. READ - Get All Students
app.get('/students', async (req, res) => {
    try {
        const students = await Student.find();

        res.status(200).json(students);
    }
    catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});


// 3. UPDATE - Update Student By ID
app.put('/students/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const updatedStudent = await Student.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json(updatedStudent);

    }
    catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
});


// 4. DELETE - Delete Student By ID
app.delete('/students/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const deletedStudent = await Student.findByIdAndDelete(id);

        if (!deletedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully"
        });

    }
    catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
});


// Start Server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
