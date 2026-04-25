const Department = require('../models/Department');
const Student = require('../models/Student');
const audit = require('../middleware/audit');

const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json({ success: true, count: departments.length, data: departments });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getDepartmentById = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, data: dept });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getStudentsByDepartment = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    const students = await Student.find({ department: req.params.id }).populate('enrolledCourses', 'title code');
    res.json({ success: true, department: dept.name, count: students.length, data: students });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const createDepartment = async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    await audit('Department', dept._id.toString(), 'CREATE', req.body, req.user?.email);
    res.status(201).json({ success: true, data: dept });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Name or code already exists' });
    if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: err.message });
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    await audit('Department', dept._id.toString(), 'UPDATE', req.body, req.user?.email);
    res.json({ success: true, data: dept });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Name or code already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteDepartment = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    const count = await Student.countDocuments({ department: req.params.id });
    if (count > 0) return res.status(400).json({ success: false, message: `Cannot delete: ${count} student(s) still assigned` });
    await dept.deleteOne();
    await audit('Department', req.params.id, 'DELETE', null, req.user?.email);
    res.json({ success: true, message: 'Department deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getAllDepartments, getDepartmentById, getStudentsByDepartment, createDepartment, updateDepartment, deleteDepartment };
