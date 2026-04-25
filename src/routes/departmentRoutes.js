const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getAllDepartments, getDepartmentById, getStudentsByDepartment, createDepartment, updateDepartment, deleteDepartment } = require('../controllers/departmentController');

router.use(protect); // all department routes require login

router.get('/',                 getAllDepartments);
router.get('/:id',              getDepartmentById);
router.get('/:id/students',     getStudentsByDepartment);
router.post('/',                createDepartment);
router.put('/:id',              updateDepartment);
router.delete('/:id',           deleteDepartment);

module.exports = router;
