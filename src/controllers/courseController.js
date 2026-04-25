const Course = require('../models/Course');
const Student = require('../models/Student');
const audit = require('../middleware/audit');

const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ code: 1 });
    res.json({ success: true, count: courses.length, data: courses });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, data: course });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getStudentsByCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    const students = await Student.find({ enrolledCourses: req.params.id }).populate('department', 'name code');
    res.json({ success: true, course: course.title, count: students.length, data: students });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const createCourse = async (req, res) => {
  try {
    const course = await Course.create(req.body);
    await audit('Course', course._id.toString(), 'CREATE', req.body, req.user?.email);
    res.status(201).json({ success: true, data: course });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Course code already exists' });
    if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: err.message });
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    await audit('Course', course._id.toString(), 'UPDATE', req.body, req.user?.email);
    res.json({ success: true, data: course });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Course code already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    await Student.updateMany({ enrolledCourses: req.params.id }, { $pull: { enrolledCourses: course._id } });
    await course.deleteOne();
    await audit('Course', req.params.id, 'DELETE', null, req.user?.email, 'Removed from all enrollments');
    res.json({ success: true, message: 'Course deleted and removed from all enrollments' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getAllCourses, getCourseById, getStudentsByCourse, createCourse, updateCourse, deleteCourse };
