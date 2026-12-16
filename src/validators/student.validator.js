const { z } = require('zod');

const studentBody = z.object({
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
  email: z.string().trim().toLowerCase().email(),
  rollNumber: z.string().trim().min(1).max(30),
  department: z.string().trim().min(1).max(100),
  year: z.number().int().min(1).max(6),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,15}$/, 'Invalid phone number')
    .optional()
    .nullable(),
  dateOfBirth: z.coerce.date().optional().nullable(),
});

const createStudentSchema = studentBody;
const replaceStudentSchema = studentBody; // PUT: full replacement
const patchStudentSchema = studentBody
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  department: z.string().trim().optional(),
  year: z.coerce.number().int().min(1).max(6).optional(),
  sortBy: z.enum(['id', 'firstName', 'lastName', 'rollNumber', 'department', 'year', 'createdAt']).default('id'),
  order: z.enum(['asc', 'desc']).default('asc'),
});

module.exports = {
  createStudentSchema,
  replaceStudentSchema,
  patchStudentSchema,
  idParamSchema,
  listQuerySchema,
};
