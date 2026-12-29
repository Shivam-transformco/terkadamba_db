import Devotee from '../models/Devotee.js';
import { successResponse } from '../utils/apiResponse.js';

// Helper: get devotees whose birthday/anniversary falls within a date range (month+day matching)
const IST = 'Asia/Kolkata';

function buildDateRangeAggregation(field, startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const sm = start.getMonth() + 1; // 1-based month
  const sd = start.getDate();
  const em = end.getMonth() + 1;
  const ed = end.getDate();

  const baseStages = [
    { $match: { [field]: { $exists: true, $ne: null }, isActive: true } },
    {
      $addFields: {
        _month: { $month: { date: `$${field}`, timezone: IST } },
        _day: { $dayOfMonth: { date: `$${field}`, timezone: IST } },
      },
    },
  ];

  const projectStage = {
    $project: {
      firstName: 1, lastName: 1, spiritualName: 1, phone: 1, email: 1,
      gender: 1, spouseName: 1, spouseDOB: 1,
      [field]: 1, _month: 1, _day: 1, currentAddress: 1, tags: 1,
    },
  };

  const sortStage = { $sort: { _month: 1, _day: 1 } };

  // Same day: exact match
  if (sm === em && sd === ed) {
    return [...baseStages, { $match: { _month: sm, _day: sd } }, projectStage, sortStage];
  }

  // Same month: day range within that month
  if (sm === em) {
    return [
      ...baseStages,
      { $match: { _month: sm, _day: { $gte: sd, $lte: ed } } },
      projectStage,
      sortStage,
    ];
  }

  // Different months, no year boundary crossing (start month < end month)
  if (sm < em) {
    const conditions = [];
    // Start month: days >= startDay
    conditions.push({ _month: sm, _day: { $gte: sd } });
    // Full months between start and end
    if (em - sm > 1) {
      conditions.push({ _month: { $gt: sm, $lt: em } });
    }
    // End month: days <= endDay
    conditions.push({ _month: em, _day: { $lte: ed } });

    return [...baseStages, { $match: { $or: conditions } }, projectStage, sortStage];
  }

  // Year boundary crossing (e.g. Dec 20 to Jan 10): sm > em
  const conditions = [];
  // Start month: days >= startDay
  conditions.push({ _month: sm, _day: { $gte: sd } });
  // Months after start month through December
  if (sm < 12) {
    conditions.push({ _month: { $gt: sm } });
  }
  // Months from January before end month
  if (em > 1) {
    conditions.push({ _month: { $lt: em } });
  }
  // End month: days <= endDay
  conditions.push({ _month: em, _day: { $lte: ed } });

  return [...baseStages, { $match: { $or: conditions } }, projectStage, sortStage];
}

function buildExactDateAggregation(field, month, day) {
  return [
    { $match: { [field]: { $exists: true, $ne: null }, isActive: true } },
    {
      $addFields: {
        _month: { $month: { date: `$${field}`, timezone: IST } },
        _day: { $dayOfMonth: { date: `$${field}`, timezone: IST } },
      },
    },
    { $match: { _month: month, _day: day } },
    {
      $project: {
        firstName: 1, lastName: 1, spiritualName: 1, phone: 1, email: 1,
        gender: 1, spouseName: 1, spouseDOB: 1,
        [field]: 1, _month: 1, _day: 1, currentAddress: 1, tags: 1,
      },
    },
    { $sort: { _month: 1, _day: 1 } },
  ];
}

// Helper: get current date in IST (UTC+5:30)
// Returns a Date where getMonth()+1 and getDate() give the IST calendar day.
function getISTDate() {
  const now = new Date();
  // Convert to IST string and parse back to get IST calendar values
  const istStr = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
  const ist = new Date(istStr);
  // Zero out the time
  ist.setHours(0, 0, 0, 0);
  return ist;
}

// GET /api/events/upcoming?period=tomorrow|week|month
export const getUpcomingEvents = async (req, res, next) => {
  try {
    const { period = 'week' } = req.query;

    const today = getISTDate();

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

    const [birthdays, anniversaries, spouseBirthdays] = await Promise.all([
      Devotee.aggregate(buildDateRangeAggregation('dateOfBirth', startDate, endDate)),
      Devotee.aggregate(buildDateRangeAggregation('anniversary', startDate, endDate)),
      Devotee.aggregate(buildDateRangeAggregation('spouseDOB', startDate, endDate)),
    ]);

    // Calculate age/years for each result (using IST year)
    const istNow = getISTDate();
    const enrichBirthday = (d) => ({
      ...d,
      type: 'birthday',
      age: istNow.getFullYear() - new Date(d.dateOfBirth).getFullYear(),
      eventDate: d.dateOfBirth,
    });
    const enrichAnniversary = (d) => ({
      ...d,
      type: 'anniversary',
      years: istNow.getFullYear() - new Date(d.anniversary).getFullYear(),
      eventDate: d.anniversary,
    });
    const enrichSpouse = (d) => {
      const devoteeName = `${d.firstName} ${d.lastName || ''}`.trim();
      const rel = d.gender === 'Male' ? 'Wife' : d.gender === 'Female' ? 'Husband' : 'Spouse';
      return {
        ...d,
        type: 'spouse_birthday',
        firstName: d.spouseName || 'Spouse',
        lastName: '',
        devoteeName,
        relation: `${rel} of ${devoteeName}`,
        age: istNow.getFullYear() - new Date(d.spouseDOB).getFullYear(),
        eventDate: d.spouseDOB,
      };
    };

    return successResponse(res, {
      period,
      birthdays: birthdays.map(enrichBirthday),
      anniversaries: anniversaries.map(enrichAnniversary),
      spouseBirthdays: spouseBirthdays.map(enrichSpouse),
      totalBirthdays: birthdays.length,
      totalAnniversaries: anniversaries.length,
      totalSpouseBirthdays: spouseBirthdays.length,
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

    const [birthdays, anniversaries, spouseBirthdays] = await Promise.all([
      Devotee.aggregate(buildExactDateAggregation('dateOfBirth', m, d)),
      Devotee.aggregate(buildExactDateAggregation('anniversary', m, d)),
      Devotee.aggregate(buildExactDateAggregation('spouseDOB', m, d)),
    ]);

    const istNow = getISTDate();
    const enrichBirthday = (dev) => ({
      ...dev,
      type: 'birthday',
      age: istNow.getFullYear() - new Date(dev.dateOfBirth).getFullYear(),
      eventDate: dev.dateOfBirth,
    });
    const enrichAnniversary = (dev) => ({
      ...dev,
      type: 'anniversary',
      years: istNow.getFullYear() - new Date(dev.anniversary).getFullYear(),
      eventDate: dev.anniversary,
    });
    const enrichSpouse = (dev) => {
      const devoteeName = `${dev.firstName} ${dev.lastName || ''}`.trim();
      const rel = dev.gender === 'Male' ? 'Wife' : dev.gender === 'Female' ? 'Husband' : 'Spouse';
      return {
        ...dev,
        type: 'spouse_birthday',
        firstName: dev.spouseName || 'Spouse',
        lastName: '',
        devoteeName,
        relation: `${rel} of ${devoteeName}`,
        age: istNow.getFullYear() - new Date(dev.spouseDOB).getFullYear(),
        eventDate: dev.spouseDOB,
      };
    };

    return successResponse(res, {
      month: m,
      day: d,
      birthdays: birthdays.map(enrichBirthday),
      anniversaries: anniversaries.map(enrichAnniversary),
      spouseBirthdays: spouseBirthdays.map(enrichSpouse),
      totalBirthdays: birthdays.length,
      totalAnniversaries: anniversaries.length,
      totalSpouseBirthdays: spouseBirthdays.length,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/monthly-summary?month=1 (optional, defaults to current)
export const getMonthlySummary = async (req, res, next) => {
  try {
    const targetMonth = req.query.month ? parseInt(req.query.month, 10) : getISTDate().getMonth() + 1;

    const [birthdays, anniversaries, spouseBirthdays] = await Promise.all([
      Devotee.aggregate([
        { $match: { dateOfBirth: { $exists: true, $ne: null }, isActive: true } },
        { $addFields: { _month: { $month: { date: '$dateOfBirth', timezone: IST } }, _day: { $dayOfMonth: { date: '$dateOfBirth', timezone: IST } } } },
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
        { $addFields: { _month: { $month: { date: '$anniversary', timezone: IST } }, _day: { $dayOfMonth: { date: '$anniversary', timezone: IST } } } },
        { $match: { _month: targetMonth } },
        {
          $project: {
            firstName: 1, lastName: 1, spiritualName: 1, phone: 1,
            anniversary: 1, _month: 1, _day: 1,
          },
        },
        { $sort: { _day: 1 } },
      ]),
      Devotee.aggregate([
        { $match: { spouseDOB: { $exists: true, $ne: null }, isActive: true } },
        { $addFields: { _month: { $month: { date: '$spouseDOB', timezone: IST } }, _day: { $dayOfMonth: { date: '$spouseDOB', timezone: IST } } } },
        { $match: { _month: targetMonth } },
        {
          $project: {
            firstName: 1, lastName: 1, spiritualName: 1, phone: 1, gender: 1, spouseName: 1,
            spouseDOB: 1, _month: 1, _day: 1,
          },
        },
        { $sort: { _day: 1 } },
      ]),
    ]);

    const istNow = getISTDate();

    return successResponse(res, {
      month: targetMonth,
      birthdays: birthdays.map(d => ({
        ...d,
        type: 'birthday',
        age: istNow.getFullYear() - new Date(d.dateOfBirth).getFullYear(),
        eventDate: d.dateOfBirth,
      })),
      anniversaries: anniversaries.map(d => ({
        ...d,
        type: 'anniversary',
        years: istNow.getFullYear() - new Date(d.anniversary).getFullYear(),
        eventDate: d.anniversary,
      })),
      spouseBirthdays: spouseBirthdays.map(d => {
        const devoteeName = `${d.firstName} ${d.lastName || ''}`.trim();
        const rel = d.gender === 'Male' ? 'Wife' : d.gender === 'Female' ? 'Husband' : 'Spouse';
        return {
          ...d,
          type: 'spouse_birthday',
          firstName: d.spouseName || 'Spouse',
          lastName: '',
          devoteeName,
          relation: `${rel} of ${devoteeName}`,
          age: istNow.getFullYear() - new Date(d.spouseDOB).getFullYear(),
          eventDate: d.spouseDOB,
        };
      }),
      totalBirthdays: birthdays.length,
      totalAnniversaries: anniversaries.length,
      totalSpouseBirthdays: spouseBirthdays.length,
    });
  } catch (error) {
    next(error);
  }
};
