const Student = require('../models/Student');
const Department = require('../models/Department');
const Course = require('../models/Course');
const audit = require('../middleware/audit');

const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate('department', 'name code')
      .populate('enrolledCourses', 'title code credits')
      .sort({ lastName: 1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('department', 'name code faculty')
      .populate('enrolledCourses', 'title code credits instructor');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const createStudent = async (req, res) => {
  try {
    const { department, enrolledCourses } = req.body;
    if (!await Department.findById(department))
      return res.status(400).json({ success: false, message: 'Department not found' });
    if (enrolledCourses?.length) {
      const found = await Course.find({ _id: { $in: enrolledCourses } });
      if (found.length !== enrolledCourses.length)
        return res.status(400).json({ success: false, message: 'One or more courses not found' });
    }
    const student = await Student.create(req.body);
    const populated = await Student.findById(student._id)
      .populate('department', 'name code')
      .populate('enrolledCourses', 'title code');
    await audit('Student', student._id.toString(), 'CREATE', req.body, req.user?.email);
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Email or Student ID already exists' });
    if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: err.message });
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    if (req.body.department && !await Department.findById(req.body.department))
      return res.status(400).json({ success: false, message: 'Department not found' });
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('department', 'name code')
      .populate('enrolledCourses', 'title code credits');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    await audit('Student', student._id.toString(), 'UPDATE', req.body, req.user?.email);
    res.json({ success: true, data: student });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Email or Student ID already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    await audit('Student', req.params.id, 'DELETE', null, req.user?.email);
    res.json({ success: true, message: 'Student deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const manageEnrollment = async (req, res) => {
  try {
    const { enroll = [], drop = [] } = req.body;
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    if (enroll.length) {
      const valid = await Course.find({ _id: { $in: enroll } });
      if (valid.length !== enroll.length)
        return res.status(400).json({ success: false, message: 'One or more courses to enroll not found' });
      enroll.forEach(id => { if (!student.enrolledCourses.map(String).includes(String(id))) student.enrolledCourses.push(id); });
    }
    if (drop.length) student.enrolledCourses = student.enrolledCourses.filter(id => !drop.map(String).includes(String(id)));
    await student.save();
    await student.populate('department', 'name code');
    await student.populate('enrolledCourses', 'title code credits');
    await audit('Student', student._id.toString(), 'UPDATE', req.body, req.user?.email, 'Enrollment updated');
    res.json({ success: true, data: student });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent, manageEnrollment };
