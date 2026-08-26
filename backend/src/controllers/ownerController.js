import prisma from '../config/prisma.js';
import { averageOf } from '../utils/query.js';

const RATER_SORT_FIELDS = ['name', 'email', 'value', 'updatedAt'];

const STORE_FIELDS = {
  id: true,
  name: true,
  email: true,
  address: true,
  createdAt: true,
};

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

/**
 * POST /api/owner/store
 *
 * A store owner listing their own store for the first time. The 1-to-1
 * relation is enforced by a unique ownerId in the schema, and re-checked here
 * so a second attempt returns a clear 409 rather than a constraint error.
 *
 * The new store is immediately visible to every normal user, because the
 * store listing reads the table directly with no approval step in between.
 */
export const createMyStore = async (req, res) => {
  const { name, email, address } = req.body;
  const ownerId = req.user.userId;

  try {
    const existing = await prisma.store.findUnique({ where: { ownerId } });
    if (existing) {
      return res.status(409).json({ message: 'You already manage a store.' });
    }

    const emailTaken = await prisma.store.findUnique({ where: { email } });
    if (emailTaken) {
      return res.status(409).json({ message: 'A store with this email already exists.' });
    }

    const store = await prisma.store.create({
      data: { name: name.trim(), email, address: address.trim(), ownerId },
      select: STORE_FIELDS,
    });

    res.status(201).json({
      message: 'Your store is now live and open for ratings.',
      store,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create your store', error: error.message });
  }
};

/** PATCH /api/owner/store. Edits the profile of the store this owner manages. */
export const updateMyStore = async (req, res) => {
  const { name, email, address } = req.body;
  const ownerId = req.user.userId;

  try {
    const store = await prisma.store.findUnique({ where: { ownerId } });
    if (!store) {
      return res.status(404).json({ message: 'You do not manage a store yet.' });
    }

    // Allow keeping the current email, block taking someone else's.
    const emailTaken = await prisma.store.findUnique({ where: { email } });
    if (emailTaken && emailTaken.id !== store.id) {
      return res.status(409).json({ message: 'A store with this email already exists.' });
    }

    const updated = await prisma.store.update({
      where: { id: store.id },
      data: { name: name.trim(), email, address: address.trim() },
      select: STORE_FIELDS,
    });

    res.json({ message: 'Store profile updated.', store: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update your store', error: error.message });
  }
};
