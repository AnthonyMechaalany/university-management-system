const express = require('express');
const r = express.Router();
const { protect } = require('../middleware/auth');
const { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent, manageEnrollment } = require('../controllers/studentController');
r.use(protect);
r.get('/', getAllStudents); r.get('/:id', getStudentById);
r.post('/', createStudent); r.put('/:id', updateStudent); r.delete('/:id', deleteStudent);
r.patch('/:id/enroll', manageEnrollment);
module.exports = r;
