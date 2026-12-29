import Devotee from '../models/Devotee.js';
import { successResponse } from '../utils/apiResponse.js';

export const getOverview = async (req, res, next) => {
  try {
    const [totalResult, activeResult, donorResult, donationResult, marriedResult] = await Promise.all([
      Devotee.countDocuments(),
      Devotee.countDocuments({ isActive: true }),
      Devotee.countDocuments({ isECSDonor: true, isActive: true }),
      Devotee.aggregate([
        { $match: { isECSDonor: true, isActive: true } },
        { $group: { _id: null, totalAmount: { $sum: '$ecsAmount' } } },
      ]),
      Devotee.countDocuments({ isMarried: true, isActive: true }),
    ]);

    return successResponse(res, {
      total: totalResult,
      active: activeResult,
      inactive: totalResult - activeResult,
      ecsDonors: donorResult,
      totalDonationAmount: donationResult[0]?.totalAmount || 0,
      married: marriedResult,
    });
  } catch (error) {
    next(error);
  }
};

export const getDonations = async (req, res, next) => {
  try {
    const [byFrequency, donorVsNonDonor, topDonors] = await Promise.all([
      Devotee.aggregate([
        { $match: { isECSDonor: true, isActive: true, donationFrequency: { $ne: '' } } },
        {
          $group: {
            _id: '$donationFrequency',
            count: { $sum: 1 },
            totalAmount: { $sum: '$ecsAmount' },
          },
        },
        { $sort: { totalAmount: -1 } },
      ]),
      Devotee.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: '$isECSDonor',
            count: { $sum: 1 },
          },
        },
      ]),
      Devotee.find({ isECSDonor: true, isActive: true })
        .sort({ ecsAmount: -1 })
        .limit(10)
        .select('firstName lastName ecsAmount donationFrequency')
        .lean(),
    ]);

    return successResponse(res, {
      byFrequency: byFrequency.map((item) => ({
        frequency: item._id,
        count: item.count,
        totalAmount: item.totalAmount,
      })),
      donorVsNonDonor: donorVsNonDonor.map((item) => ({
        label: item._id ? 'ECS Donors' : 'Non-Donors',
        count: item.count,
      })),
      topDonors,
    });
  } catch (error) {
    next(error);
  }
};

export const getChanting = async (req, res, next) => {
  try {
    const distribution = await Devotee.aggregate([
      { $match: { isActive: true } },
      {
        $bucket: {
          groupBy: '$chantingRounds',
          boundaries: [0, 1, 5, 9, 16, 193],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            devotees: {
              $push: {
                name: { $concat: ['$firstName', ' ', '$lastName'] },
                rounds: '$chantingRounds',
              },
            },
          },
        },
      },
    ]);

    const labels = {
      0: '0 rounds',
      1: '1-4 rounds',
      5: '5-8 rounds',
      9: '9-15 rounds',
      16: '16+ rounds',
    };

    const formatted = distribution.map((bucket) => ({
      range: labels[bucket._id] || `${bucket._id} rounds`,
      count: bucket.count,
    }));

    return successResponse(res, { distribution: formatted });
  } catch (error) {
    next(error);
  }
};

export const getLocation = async (req, res, next) => {
  try {
    const [byCityRaw, byStateRaw] = await Promise.all([
      Devotee.aggregate([
        { $match: { isActive: true, 'currentAddress.city': { $ne: '' } } },
        {
          $group: {
            _id: '$currentAddress.city',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 15 },
      ]),
      Devotee.aggregate([
        { $match: { isActive: true, 'currentAddress.state': { $ne: '' } } },
        {
          $group: {
            _id: '$currentAddress.state',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    return successResponse(res, {
      byCity: byCityRaw.map((item) => ({ city: item._id, count: item.count })),
      byState: byStateRaw.map((item) => ({ state: item._id, count: item.count })),
    });
  } catch (error) {
    next(error);
  }
};

export const getOccupation = async (req, res, next) => {
  try {
    const distribution = await Devotee.aggregate([
      { $match: { isActive: true, occupationType: { $ne: '' } } },
      {
        $group: {
          _id: '$occupationType',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    return successResponse(res, {
      distribution: distribution.map((item) => ({
        type: item._id,
        count: item.count,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getConnection = async (req, res, next) => {
  try {
    const distribution = await Devotee.aggregate([
      { $match: { isActive: true, connectionSource: { $ne: '' } } },
      {
        $group: {
          _id: '$connectionSource',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    return successResponse(res, {
      distribution: distribution.map((item) => ({
        source: item._id,
        count: item.count,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getConnectedSince = async (req, res, next) => {
  try {
    const distribution = await Devotee.aggregate([
      { $match: { isActive: true, connectedSince: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: { $year: { date: '$connectedSince', timezone: 'Asia/Kolkata' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return successResponse(res, {
      distribution: distribution.map((item) => ({
        year: item._id,
        count: item.count,
      })),
    });
  } catch (error) {
    next(error);
  }
};
