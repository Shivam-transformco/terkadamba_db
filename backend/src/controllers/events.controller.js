import Devotee from '../models/Devotee.js';
import { successResponse } from '../utils/apiResponse.js';

// Helper: get devotees whose birthday/anniversary falls within a date range (month+day matching)
function buildDateRangeAggregation(field, startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);

  // If range doesn't cross year boundary
  if (start.getMonth() < end.getMonth() || 
      (start.getMonth() === end.getMonth() && start.getDate() <= end.getDate())) {
    return [
      { $match: { [field]: { $exists: true, $ne: null }, isActive: true } },
      {
        $addFields: {
          _month: { $month: `$${field}` },
          _day: { $dayOfMonth: `$${field}` },
        },
      },
      {
        $match: {
          $or: [
            {
              _month: { $gt: start.getMonth() + 1, $lt: end.getMonth() + 1 },
            },
            {
              _month: start.getMonth() + 1,
              _day: { $gte: start.getDate() },
            },
            {
              _month: end.getMonth() + 1,
              _day: { $lte: end.getDate() },
            },
          ],
        },
      },
      {
        $project: {
          firstName: 1, lastName: 1, spiritualName: 1, phone: 1, email: 1,
          [field]: 1, _month: 1, _day: 1, currentAddress: 1, tags: 1,
        },
      },
      { $sort: { _month: 1, _day: 1 } },
    ];
  }

  // Range crosses year boundary (e.g. Dec 28 to Jan 3)
  return [
    { $match: { [field]: { $exists: true, $ne: null }, isActive: true } },
    {
      $addFields: {
        _month: { $month: `$${field}` },
        _day: { $dayOfMonth: `$${field}` },
      },
    },
    {
      $match: {
        $or: [
          { _month: { $gt: start.getMonth() + 1 } },
          { _month: start.getMonth() + 1, _day: { $gte: start.getDate() } },
          { _month: { $lt: end.getMonth() + 1 } },
          { _month: end.getMonth() + 1, _day: { $lte: end.getDate() } },
        ],
      },
    },
    {
      $project: {
        firstName: 1, lastName: 1, spiritualName: 1, phone: 1, email: 1,
        [field]: 1, _month: 1, _day: 1, currentAddress: 1, tags: 1,
      },
    },
    { $sort: { _month: 1, _day: 1 } },
  ];
}

function buildExactDateAggregation(field, month, day) {
  return [
    { $match: { [field]: { $exists: true, $ne: null }, isActive: true } },
    {
      $addFields: {
        _month: { $month: `$${field}` },
        _day: { $dayOfMonth: `$${field}` },
      },
    },
    { $match: { _month: month, _day: day } },
    {
      $project: {
        firstName: 1, lastName: 1, spiritualName: 1, phone: 1, email: 1,
        [field]: 1, _month: 1, _day: 1, currentAddress: 1, tags: 1,
      },
    },
    { $sort: { _month: 1, _day: 1 } },
  ];
}

// GET /api/events/upcoming?period=tomorrow|week|month
export const getUpcomingEvents = async (req, res, next) => {
  try {
    const { period = 'week' } = req.query;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let startDate, endDate;

    if (period === 'tomorrow') {
      startDate = new Date(today);
      startDate.setDate(startDate.getDate() + 1);
      endDate = new Date(startDate);
    } else if (period === 'today') {
      startDate = new Date(today);
      endDate = new Date(today);
    } else if (period === 'week') {
      startDate = new Date(today);
      endDate = new Date(today);
      endDate.setDate(endDate.getDate() + 7);
    } else if (period === 'month') {
      startDate = new Date(today);
      endDate = new Date(today);
      endDate.setDate(endDate.getDate() + 30);
    } else {
      startDate = new Date(today);
      endDate = new Date(today);
      endDate.setDate(endDate.getDate() + 7);
    }

    const [birthdays, anniversaries] = await Promise.all([
      Devotee.aggregate(buildDateRangeAggregation('dateOfBirth', startDate, endDate)),
      Devotee.aggregate(buildDateRangeAggregation('anniversary', startDate, endDate)),
    ]);

    // Calculate age/years for each result
    const now = new Date();
    const enrichBirthday = (d) => ({
      ...d,
      type: 'birthday',
      age: now.getFullYear() - new Date(d.dateOfBirth).getFullYear(),
      eventDate: d.dateOfBirth,
    });
    const enrichAnniversary = (d) => ({
      ...d,
      type: 'anniversary',
      years: now.getFullYear() - new Date(d.anniversary).getFullYear(),
      eventDate: d.anniversary,
    });

    return successResponse(res, {
      period,
      birthdays: birthdays.map(enrichBirthday),
      anniversaries: anniversaries.map(enrichAnniversary),
      totalBirthdays: birthdays.length,
      totalAnniversaries: anniversaries.length,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/lookup?month=1&day=15
export const lookupDate = async (req, res, next) => {
  try {
    const { month, day } = req.query;
    const m = parseInt(month, 10);
    const d = parseInt(day, 10);

    if (!m || !d || m < 1 || m > 12 || d < 1 || d > 31) {
      return res.status(400).json({ success: false, message: 'Invalid month or day' });
    }

    const [birthdays, anniversaries] = await Promise.all([
      Devotee.aggregate(buildExactDateAggregation('dateOfBirth', m, d)),
      Devotee.aggregate(buildExactDateAggregation('anniversary', m, d)),
    ]);

    const now = new Date();
    const enrichBirthday = (dev) => ({
      ...dev,
      type: 'birthday',
      age: now.getFullYear() - new Date(dev.dateOfBirth).getFullYear(),
      eventDate: dev.dateOfBirth,
    });
    const enrichAnniversary = (dev) => ({
      ...dev,
      type: 'anniversary',
      years: now.getFullYear() - new Date(dev.anniversary).getFullYear(),
      eventDate: dev.anniversary,
    });

    return successResponse(res, {
      month: m,
      day: d,
      birthdays: birthdays.map(enrichBirthday),
      anniversaries: anniversaries.map(enrichAnniversary),
      totalBirthdays: birthdays.length,
      totalAnniversaries: anniversaries.length,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/monthly-summary?month=1 (optional, defaults to current)
export const getMonthlySummary = async (req, res, next) => {
  try {
    const targetMonth = req.query.month ? parseInt(req.query.month, 10) : new Date().getMonth() + 1;

    const [birthdays, anniversaries] = await Promise.all([
      Devotee.aggregate([
        { $match: { dateOfBirth: { $exists: true, $ne: null }, isActive: true } },
        { $addFields: { _month: { $month: '$dateOfBirth' }, _day: { $dayOfMonth: '$dateOfBirth' } } },
        { $match: { _month: targetMonth } },
        {
          $project: {
            firstName: 1, lastName: 1, spiritualName: 1, phone: 1,
            dateOfBirth: 1, _month: 1, _day: 1,
          },
        },
        { $sort: { _day: 1 } },
      ]),
      Devotee.aggregate([
        { $match: { anniversary: { $exists: true, $ne: null }, isActive: true } },
        { $addFields: { _month: { $month: '$anniversary' }, _day: { $dayOfMonth: '$anniversary' } } },
        { $match: { _month: targetMonth } },
        {
          $project: {
            firstName: 1, lastName: 1, spiritualName: 1, phone: 1,
            anniversary: 1, _month: 1, _day: 1,
          },
        },
        { $sort: { _day: 1 } },
      ]),
    ]);

    const now = new Date();

    return successResponse(res, {
      month: targetMonth,
      birthdays: birthdays.map(d => ({
        ...d,
        type: 'birthday',
        age: now.getFullYear() - new Date(d.dateOfBirth).getFullYear(),
        eventDate: d.dateOfBirth,
      })),
      anniversaries: anniversaries.map(d => ({
        ...d,
        type: 'anniversary',
        years: now.getFullYear() - new Date(d.anniversary).getFullYear(),
        eventDate: d.anniversary,
      })),
      totalBirthdays: birthdays.length,
      totalAnniversaries: anniversaries.length,
    });
  } catch (error) {
    next(error);
  }
};
