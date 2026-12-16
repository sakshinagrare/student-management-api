const router = require('express').Router();
const ctrl = require('../controllers/student.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createStudentSchema,
  replaceStudentSchema,
  patchStudentSchema,
  idParamSchema,
  listQuerySchema,
} = require('../validators/student.validator');

// Every student route requires a valid JWT
router.use(authenticate);

router.get('/', validate({ query: listQuerySchema }), ctrl.getStudents);
router.post('/', validate({ body: createStudentSchema }), ctrl.createStudent);

router.get('/:id', validate({ params: idParamSchema }), ctrl.getStudent);
router.put('/:id', validate({ params: idParamSchema, body: replaceStudentSchema }), ctrl.updateStudent);
router.patch('/:id', validate({ params: idParamSchema, body: patchStudentSchema }), ctrl.updateStudent);
router.delete('/:id', authorize('ADMIN'), validate({ params: idParamSchema }), ctrl.deleteStudent);

module.exports = router;
