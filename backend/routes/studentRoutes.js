const express = require('express');
const Student = require('../models/Student');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/students (All logged-in users can view)
router.get('/', protect, async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json({ count: students.length, students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/students/:id (Single student by ID)
router.get('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/students (Admin only: Add new student)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { rollNo, fullName, email, phone, course, gender, address } = req.body;

    if (!rollNo || !fullName || !email || !phone || !course || !gender) {
      return res.status(400).json({ message: 'All required student fields must be provided' });
    }

    const existingStudent = await Student.findOne({
      $or: [{ rollNo: rollNo.trim() }, { email: email.toLowerCase().trim() }]
    });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this rollNo or email already exists' });
    }

    const student = await Student.create({
      rollNo,
      fullName,
      email,
      phone,
      course,
      gender,
      address
    });

    res.status(201).json({ message: 'Student created successfully', student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/students/:id (Admin only: Update student)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student updated successfully', student: updatedStudent });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/students/:id (Admin only: Delete student)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);
    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;