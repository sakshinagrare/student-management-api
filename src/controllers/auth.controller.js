const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

const publicUser = ({ id, name, email, role, createdAt }) => ({ id, name, email, role, createdAt });

// POST /api/auth/register  (always creates a USER; admins come from the seed script)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.valid.body;

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({ data: { name, email, password: hashed } });

  res.status(201).json({
    status: 'success',
    data: { user: publicUser(user), token: signToken(user) },
  });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.valid.body;

  const user = await prisma.user.findUnique({ where: { email } });
  // Same message for unknown email and wrong password to avoid user enumeration
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!ok) throw new AppError('Invalid email or password', 401);

  res.json({
    status: 'success',
    data: { user: publicUser(user), token: signToken(user) },
  });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  res.json({ status: 'success', data: { user: publicUser(user) } });
});
