// courseRoutes.js
const express = require('express');
const r = express.Router();
const { protect } = require('../middleware/auth');
const { getAllCourses, getCourseById, getStudentsByCourse, createCourse, updateCourse, deleteCourse } = require('../controllers/courseController');
r.use(protect);
r.get('/', getAllCourses); r.get('/:id', getCourseById); r.get('/:id/students', getStudentsByCourse);
r.post('/', createCourse); r.put('/:id', updateCourse); r.delete('/:id', deleteCourse);
module.exports = r;
