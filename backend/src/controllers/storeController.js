import prisma from '../config/prisma.js';
import { buildOrderBy, contains, averageOf } from '../utils/query.js';

const STORE_SORT_FIELDS = ['name', 'address', 'createdAt'];

/**
 * GET /api/stores
 *
 * The normal user store listing. Search matches either the store name or the
 * address, which is what the brief asks for, so both go into a single OR.
 * Each row returns the overall rating alongside the rating this user submitted,
 * so the list and the star input can render from one request.
 */
export const getStoresForUser = async (req, res) => {
  const { search, sortBy = 'name', order = 'asc' } = req.query;
  const userId = req.user.userId;

  try {
    const term = contains(search);

    const stores = await prisma.store.findMany({
      where: term ? { OR: [{ name: term }, { address: term }] } : {},
      orderBy:
        sortBy === 'rating' ? { name: 'asc' } : buildOrderBy(sortBy, order, STORE_SORT_FIELDS),
      select: {
        id: true,
        name: true,
        address: true,
        ratings: { select: { value: true, userId: true } },
      },
    });

    const rows = stores.map((store) => ({
      id: store.id,
      name: store.name,
      address: store.address,
      overallRating: averageOf(store.ratings),
      totalRatings: store.ratings.length,
      userSubmittedRating: store.ratings.find((r) => r.userId === userId)?.value ?? null,
    }));

    if (sortBy === 'rating') {
      const direction = String(order).toLowerCase() === 'desc' ? -1 : 1;
      rows.sort((a, b) => {
        if (a.overallRating === null && b.overallRating === null) return 0;
        if (a.overallRating === null) return 1;
        if (b.overallRating === null) return -1;
        return (a.overallRating - b.overallRating) * direction;
      });
    }

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve stores', error: error.message });
  }
};

/**
 * POST /api/stores/:storeId/rate
 *
 * Submit or modify a rating. The composite unique on [userId, storeId] makes
 * this a single upsert, so a user can never end up with two rows for one store.
 */
export const submitRating = async (req, res) => {
  const { storeId } = req.params;
  const { value } = req.body;
  const userId = req.user.userId;

  try {
    const store = await prisma.store.findUnique({
      where: { id: storeId },
      select: { id: true },
    });
    if (!store) return res.status(404).json({ message: 'Store not found.' });

    const rating = await prisma.rating.upsert({
      where: { userId_storeId: { userId, storeId } },
      update: { value: Number(value) },
      create: { userId, storeId, value: Number(value) },
      select: { id: true, value: true, updatedAt: true },
    });

    // Recompute so the client can update the card without a second request.
    const all = await prisma.rating.findMany({
      where: { storeId },
      select: { value: true },
    });

    res.json({
      message: 'Rating saved successfully.',
      rating,
      overallRating: averageOf(all),
      totalRatings: all.length,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save rating', error: error.message });
  }
};
