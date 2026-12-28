import { z } from 'zod';
import Devotee from '../models/Devotee.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { invalidateCache } from '../middleware/cache.middleware.js';

const CACHE_PATTERNS = ['/api/devotees', '/api/analytics'];

// Minimal schema for public self-registration
const publicRegistrationSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  lastName: z.string().optional().default(''),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').trim(),
  dateOfBirth: z.string().optional().nullable().or(z.literal('')),
  gender: z.enum(['Male', 'Female', 'Other', '']).optional().default(''),
  isMarried: z.boolean().optional().default(false),
  anniversary: z.string().optional().nullable().or(z.literal('')),
  connectedSince: z.string().optional().nullable().or(z.literal('')),
});

export const publicRegisterDevotee = async (req, res, next) => {
  try {
    const parsed = publicRegistrationSchema.safeParse(req.body);
    if (!parsed.success) {
      const msg = parsed.error.errors.map(e => e.message).join(', ');
      return errorResponse(res, msg, 400);
    }

    const data = parsed.data;

    // Clean phone
    let phone = data.phone.replace(/[\s\-()]/g, '');
    if (phone.startsWith('+91')) phone = phone.slice(3);
    if (phone.startsWith('91') && phone.length === 12) phone = phone.slice(2);

    // Check if devotee with this phone exists
    const existing = await Devotee.findOne({ phone });

    if (existing) {
      // Update with new data (only overwrite non-empty fields)
      const updates = {};
      if (data.firstName) updates.firstName = data.firstName;
      if (data.lastName) updates.lastName = data.lastName;
      if (data.dateOfBirth) updates.dateOfBirth = new Date(data.dateOfBirth);
      if (data.gender) updates.gender = data.gender;
      if (data.isMarried !== undefined) updates.isMarried = data.isMarried;
      if (data.anniversary) updates.anniversary = new Date(data.anniversary);
      if (data.connectedSince) {
        const yr = parseInt(data.connectedSince, 10);
        if (yr >= 1960 && yr <= new Date().getFullYear()) updates.connectedSince = new Date(`${yr}-01-01`);
      }

      await Devotee.findByIdAndUpdate(existing._id, updates, { runValidators: true });
      invalidateCache(CACHE_PATTERNS);

      return successResponse(res, { action: 'updated', phone }, 'Your details have been updated. Hare Krishna!');
    }

    // Create new devotee
    const devoteeData = {
      firstName: data.firstName,
      lastName: data.lastName || '',
      phone,
      isActive: true,
    };

    if (data.dateOfBirth) devoteeData.dateOfBirth = new Date(data.dateOfBirth);
    if (data.gender) devoteeData.gender = data.gender;
    if (data.isMarried !== undefined) devoteeData.isMarried = data.isMarried;
    if (data.anniversary) devoteeData.anniversary = new Date(data.anniversary);
    if (data.connectedSince) {
      const yr = parseInt(data.connectedSince, 10);
      if (yr >= 1960 && yr <= new Date().getFullYear()) devoteeData.connectedSince = new Date(`${yr}-01-01`);
    }

    await Devotee.create(devoteeData);
    invalidateCache(CACHE_PATTERNS);

    return successResponse(res, { action: 'created', phone }, 'Registration successful. Hare Krishna!', 201);
  } catch (error) {
    if (error.code === 11000) {
      return errorResponse(res, 'A devotee with this phone number already exists', 409);
    }
    next(error);
  }
};
