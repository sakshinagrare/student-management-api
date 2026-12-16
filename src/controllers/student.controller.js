const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/students?page=1&limit=10&search=ra&department=IT&year=4&sortBy=firstName&order=asc
exports.getStudents = asyncHandler(async (req, res) => {
  const { page, limit, search, department, year, sortBy, order } = req.valid.query;

  const where = {
    ...(department && { department: { equals: department, mode: 'insensitive' } }),
    ...(year && { year }),
    ...(search && {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { rollNumber: { contains: search, mode: 'insensitive' } },
      ],
    }),
  };

  const [total, students] = await prisma.$transaction([
    prisma.student.count({ where }),
    prisma.student.findMany({
      where,
      orderBy: { [sortBy]: order },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  res.json({
    status: 'success',
    data: students,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
});

// GET /api/students/:id
exports.getStudent = asyncHandler(async (req, res) => {
  const student = await prisma.student.findUnique({ where: { id: req.valid.params.id } });
  if (!student) throw new AppError('Student not found', 404);
  res.json({ status: 'success', data: student });
});

// POST /api/students
exports.createStudent = asyncHandler(async (req, res) => {
  const student = await prisma.student.create({
    data: { ...req.valid.body, createdById: req.user.id },
  });
  res.status(201).json({ status: 'success', data: student });
});

// PUT /api/students/:id  and  PATCH /api/students/:id
// (body is validated as full vs. partial by the route's schema)
exports.updateStudent = asyncHandler(async (req, res) => {
  const student = await prisma.student.update({
    where: { id: req.valid.params.id },
    data: req.valid.body,
  });
  res.json({ status: 'success', data: student });
});

// DELETE /api/students/:id  (ADMIN only)
exports.deleteStudent = asyncHandler(async (req, res) => {
  await prisma.student.delete({ where: { id: req.valid.params.id } });
  res.status(204).send();
});
