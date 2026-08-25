import prisma from '../config/prisma.js';
import { averageOf } from '../utils/query.js';

const RATER_SORT_FIELDS = ['name', 'email', 'value', 'updatedAt'];

/**
 * GET /api/owner/dashboard
 *
 * The store owner view: the store they manage, its average rating, and the
 * list of users who have rated it. Sorting is applied in memory because the
 * rows are a flattened join of rating plus user rather than a single table.
 */
export const getOwnerDashboard = async (req, res) => {
  const { sortBy = 'updatedAt', order = 'desc' } = req.query;

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: req.user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        createdAt: true,
        ratings: {
          select: {
            id: true,
            value: true,
            createdAt: true,
            updatedAt: true,
            user: { select: { id: true, name: true, email: true, address: true } },
          },
        },
      },
    });

    // A store owner account can exist before an admin assigns them a store.
    if (!store) {
      return res.json({
        store: null,
        averageRating: null,
        totalRatings: 0,
        ratings: [],
        message: 'No store has been assigned to your account yet.',
      });
    }

    const raters = store.ratings.map((r) => ({
      ratingId: r.id,
      value: r.value,
      submittedAt: r.createdAt,
      updatedAt: r.updatedAt,
      userId: r.user.id,
      name: r.user.name,
      email: r.user.email,
      address: r.user.address,
    }));

    const field = RATER_SORT_FIELDS.includes(sortBy) ? sortBy : 'updatedAt';
    const direction = String(order).toLowerCase() === 'desc' ? -1 : 1;
    raters.sort((a, b) => {
      const x = a[field];
      const y = b[field];
      if (typeof x === 'number' && typeof y === 'number') return (x - y) * direction;
      return String(x).localeCompare(String(y)) * direction;
    });

    res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        createdAt: store.createdAt,
      },
      averageRating: averageOf(store.ratings),
      totalRatings: store.ratings.length,
      ratings: raters,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load owner dashboard', error: error.message });
  }
};
