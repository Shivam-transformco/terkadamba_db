import Devotee from '../models/Devotee.js';
import { successResponse, errorResponse, paginatedResponse } from '../utils/apiResponse.js';
import { parseCSV } from '../utils/csvParser.js';
import { invalidateCache } from '../middleware/cache.middleware.js';
import { Parser as Json2CsvParser } from 'json2csv';
import { logAudit } from '../utils/auditLogger.js';

const CACHE_PATTERNS = ['/api/devotees', '/api/analytics'];

export const getDevotees = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      addressSearch = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      gender,
      occupationType,
      connectionSource,
      initiationStatus,
      isECSDonor,
      isMarried,
      isActive,
      city,
      chantingRoundsMin,
      chantingRoundsMax,
      connectedSinceYear,
    } = req.query;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    // Build filter
    const filter = {};

    if (search) {
      const trimmed = search.trim();
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const words = trimmed.split(/\s+/).filter(Boolean);

      // Single-term: regex match across many fields
      const fieldMatches = [
        { firstName: { $regex: escaped, $options: 'i' } },
        { lastName: { $regex: escaped, $options: 'i' } },
        { spiritualName: { $regex: escaped, $options: 'i' } },
        { phone: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
        { currentOrganization: { $regex: escaped, $options: 'i' } },
        { counselor: { $regex: escaped, $options: 'i' } },
        { connectedDevotee: { $regex: escaped, $options: 'i' } },
        { education: { $regex: escaped, $options: 'i' } },
        { occupation: { $regex: escaped, $options: 'i' } },
        { tags: { $regex: escaped, $options: 'i' } },
      ];

      if (words.length > 1) {
        // Multi-word: also match if each word appears in firstName/lastName combined
        // e.g. "Yogesh Gupta" matches firstName=Yogesh, lastName=Gupta
        const allWordsMatch = {
          $and: words.map(w => {
            const we = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return {
              $or: [
                { firstName: { $regex: we, $options: 'i' } },
                { lastName: { $regex: we, $options: 'i' } },
                { spiritualName: { $regex: we, $options: 'i' } },
              ]
            };
          })
        };
        filter.$or = [...fieldMatches, allWordsMatch];
      } else {
        filter.$or = fieldMatches;
      }
    }

    if (addressSearch) {
      const addrTrimmed = addressSearch.trim();
      const addrEscaped = addrTrimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const addrConditions = [
        { 'currentAddress.street': { $regex: addrEscaped, $options: 'i' } },
        { 'currentAddress.city': { $regex: addrEscaped, $options: 'i' } },
        { 'currentAddress.state': { $regex: addrEscaped, $options: 'i' } },
        { 'currentAddress.pincode': { $regex: addrEscaped, $options: 'i' } },
        { 'permanentAddress.street': { $regex: addrEscaped, $options: 'i' } },
        { 'permanentAddress.city': { $regex: addrEscaped, $options: 'i' } },
        { 'permanentAddress.state': { $regex: addrEscaped, $options: 'i' } },
        { 'permanentAddress.pincode': { $regex: addrEscaped, $options: 'i' } },
      ];
      // If main search already set filter.$or, combine with $and
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: addrConditions }];
        delete filter.$or;
      } else {
        filter.$or = addrConditions;
      }
    }

    if (gender) filter.gender = gender;
    if (occupationType) filter.occupationType = occupationType;
    if (connectionSource) filter.connectionSource = connectionSource;
    if (initiationStatus) filter.initiationStatus = initiationStatus;
    if (isECSDonor !== undefined) filter.isECSDonor = isECSDonor === 'true';
    if (isMarried !== undefined) filter.isMarried = isMarried === 'true';
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    else filter.isActive = true; // Default: only active
    if (city && !addressSearch) filter['currentAddress.city'] = { $regex: city, $options: 'i' };

    if (chantingRoundsMin || chantingRoundsMax) {
      filter.chantingRounds = {};
      if (chantingRoundsMin) filter.chantingRounds.$gte = parseInt(chantingRoundsMin, 10);
      if (chantingRoundsMax) filter.chantingRounds.$lte = parseInt(chantingRoundsMax, 10);
    }

    if (connectedSinceYear) {
      const yr = parseInt(connectedSinceYear, 10);
      if (!isNaN(yr)) {
        filter.$expr = {
          $eq: [{ $year: { date: '$connectedSince', timezone: 'Asia/Kolkata' } }, yr],
        };
      }
    }

    // Sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const total = await Devotee.countDocuments(filter);
    const devotees = await Devotee.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('createdBy', 'name')
      .populate('updatedBy', 'name')
      .lean();

    return paginatedResponse(res, devotees, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

export const getDevotee = async (req, res, next) => {
  try {
    const devotee = await Devotee.findById(req.params.id)
      .populate('createdBy', 'name')
      .populate('updatedBy', 'name');

    if (!devotee) {
      return errorResponse(res, 'Devotee not found', 404);
    }

    return successResponse(res, { devotee });
  } catch (error) {
    next(error);
  }
};

export const createDevotee = async (req, res, next) => {
  try {
    const devoteeData = {
      ...req.body,
      createdBy: req.user.userId,
      updatedBy: req.user.userId,
    };

    // Convert empty email to null to avoid duplicate key on sparse unique index
    if (!devoteeData.email || devoteeData.email.trim() === '') {
      devoteeData.email = null;
    }

    // Handle date fields
    if (devoteeData.dateOfBirth) devoteeData.dateOfBirth = new Date(devoteeData.dateOfBirth);
    if (devoteeData.anniversary) devoteeData.anniversary = new Date(devoteeData.anniversary);
    if (devoteeData.spouseDOB) devoteeData.spouseDOB = new Date(devoteeData.spouseDOB);
    if (devoteeData.connectedSince) {
      const cs = String(devoteeData.connectedSince);
      devoteeData.connectedSince = /^\d{4}$/.test(cs) ? new Date(`${cs}-01-01`) : new Date(cs);
    }

    // If sameAsPermanent, copy permanent to current
    if (devoteeData.sameAsPermanent && devoteeData.permanentAddress) {
      devoteeData.currentAddress = { ...devoteeData.permanentAddress };
    }

    const devotee = await Devotee.create(devoteeData);
    invalidateCache(CACHE_PATTERNS);

    logAudit({
      action: 'create', entity: 'devotee', entityId: devotee._id,
      entityName: `${devotee.firstName} ${devotee.lastName}`.trim(),
      user: req.user, changes: devoteeData, ipAddress: req.ip,
    });

    return successResponse(res, { devotee }, 'Devotee created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateDevotee = async (req, res, next) => {
  try {
    const updateData = {
      ...req.body,
      updatedBy: req.user.userId,
    };

    // Convert empty email to null
    if ('email' in updateData && (!updateData.email || updateData.email.trim() === '')) {
      updateData.email = null;
    }

    if (updateData.dateOfBirth) updateData.dateOfBirth = new Date(updateData.dateOfBirth);
    if (updateData.anniversary) updateData.anniversary = new Date(updateData.anniversary);
    if (updateData.spouseDOB) updateData.spouseDOB = new Date(updateData.spouseDOB);
    if (updateData.connectedSince) {
      const cs = String(updateData.connectedSince);
      updateData.connectedSince = /^\d{4}$/.test(cs) ? new Date(`${cs}-01-01`) : new Date(cs);
    }

    if (updateData.sameAsPermanent && updateData.permanentAddress) {
      updateData.currentAddress = { ...updateData.permanentAddress };
    }

    const devotee = await Devotee.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!devotee) {
      return errorResponse(res, 'Devotee not found', 404);
    }

    invalidateCache(CACHE_PATTERNS);

    logAudit({
      action: 'update', entity: 'devotee', entityId: devotee._id,
      entityName: `${devotee.firstName} ${devotee.lastName}`.trim(),
      user: req.user, changes: updateData, ipAddress: req.ip,
    });

    return successResponse(res, { devotee }, 'Devotee updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteDevotee = async (req, res, next) => {
  try {
    const devotee = await Devotee.findByIdAndUpdate(
      req.params.id,
      { isActive: false, updatedBy: req.user.userId },
      { new: true }
    );

    if (!devotee) {
      return errorResponse(res, 'Devotee not found', 404);
    }

    invalidateCache(CACHE_PATTERNS);

    logAudit({
      action: 'delete', entity: 'devotee', entityId: devotee._id,
      entityName: `${devotee.firstName} ${devotee.lastName}`.trim(),
      user: req.user, ipAddress: req.ip,
    });

    return successResponse(res, null, 'Devotee deactivated successfully');
  } catch (error) {
    next(error);
  }
};

export const bulkImport = async (req, res, next) => {
  try {
    if (!req.file) {
      return errorResponse(res, 'CSV file is required', 400);
    }

    const rows = await parseCSV(req.file.buffer);
    if (rows.length === 0) {
      return errorResponse(res, 'CSV file is empty', 400);
    }

    const results = { success: 0, failed: 0, errors: [] };

    for (let i = 0; i < rows.length; i++) {
      try {
        const row = rows[i];
        const devoteeData = {
          firstName: row.firstName || row['First Name'] || '',
          lastName: row.lastName || row['Last Name'] || '',
          spiritualName: row.spiritualName || row['Spiritual Name'] || '',
          phone: row.phone || row['Phone'] || '',
          alternatePhone: row.alternatePhone || row['Alternate Phone'] || '',
          email: row.email || row['Email'] || '',
          gender: row.gender || row['Gender'] || undefined,
          occupation: row.occupation || row['Occupation'] || '',
          occupationType: row.occupationType || row['Occupation Type'] || '',
          currentOrganization: row.currentOrganization || row['Organization'] || '',
          designation: row.designation || row['Designation'] || '',
          connectionSource: row.connectionSource || row['Connection Source'] || '',
          collegeName: row.collegeName || row['College Name'] || '',
          chantingRounds: parseInt(row.chantingRounds || row['Chanting Rounds'] || '0', 10),
          initiationStatus: row.initiationStatus || row['Initiation Status'] || 'Not Initiated',
          counselor: row.counselor || row['Counselor'] || '',
          isMarried: row.isMarried === 'true' || row.isMarried === 'yes' || row['Is Married'] === 'true' || row['Is Married'] === 'yes',
          isECSDonor: row.isECSDonor === 'true' || row.isECSDonor === 'yes' || row['ECS Donor'] === 'true' || row['ECS Donor'] === 'yes',
          ecsAmount: parseFloat(row.ecsAmount || row['ECS Amount'] || '0'),
          donationFrequency: row.donationFrequency || row['Donation Frequency'] || '',
          remark: row.remark || row['Remark'] || '',
          permanentAddress: {
            city: row['Permanent City'] || row.permanentCity || '',
            state: row['Permanent State'] || row.permanentState || '',
            pincode: row['Permanent Pincode'] || row.permanentPincode || '',
          },
          currentAddress: {
            city: row['Current City'] || row.currentCity || '',
            state: row['Current State'] || row.currentState || '',
            pincode: row['Current Pincode'] || row.currentPincode || '',
          },
          createdBy: req.user.userId,
          updatedBy: req.user.userId,
        };

        // Remove empty email to avoid duplicate key on empty string
        if (!devoteeData.email) delete devoteeData.email;

        await Devotee.create(devoteeData);
        results.success++;
      } catch (err) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          message: err.message,
        });
      }
    }

    invalidateCache(CACHE_PATTERNS);
    return successResponse(res, results, `Import complete: ${results.success} added, ${results.failed} failed`);
  } catch (error) {
    next(error);
  }
};

export const exportDevotees = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    const devotees = await Devotee.find(filter).lean();

    const fields = [
      'firstName', 'lastName', 'spiritualName', 'phone', 'alternatePhone', 'email',
      'dateOfBirth', 'gender',
      'permanentAddress.city', 'permanentAddress.state', 'permanentAddress.pincode',
      'currentAddress.city', 'currentAddress.state', 'currentAddress.pincode',
      'occupation', 'occupationType', 'currentOrganization', 'designation',
      'connectionSource', 'collegeName', 'isAlumni', 'batchYear',
      'chantingRounds', 'initiationStatus', 'counselor',
      'isMarried', 'anniversary',
      'isECSDonor', 'ecsAmount', 'donationFrequency',
      'remark',
    ];

    const parser = new Json2CsvParser({ fields });
    const csvData = parser.parse(devotees);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=devotees.csv');
    return res.status(200).send(csvData);
  } catch (error) {
    next(error);
  }
};
