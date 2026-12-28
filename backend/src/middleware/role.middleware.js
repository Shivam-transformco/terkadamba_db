import { errorResponse } from '../utils/apiResponse.js';

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 401);
    }
    // super_admin inherits all admin privileges
    const effectiveRoles = [...roles];
    if (roles.includes('admin') && !roles.includes('super_admin')) {
      effectiveRoles.push('super_admin');
    }
    if (!effectiveRoles.includes(req.user.role)) {
      return errorResponse(res, 'Insufficient permissions', 403);
    }
    next();
  };
};
