import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { buildOrderBy, contains, compact, averageOf } from '../utils/query.js';

const SALT_ROUNDS = 10;

const USER_SORT_FIELDS = ['name', 'email', 'address', 'role', 'createdAt'];
const STORE_SORT_FIELDS = ['name', 'email', 'address', 'createdAt'];

/** GET /api/admin/dashboard-stats */
export const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await prisma.$transaction([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load dashboard stats', error: error.message });
  }
};

/** POST /api/admin/users. Creates a user of any role. */
export const createUser = async (req, res) => {
  const { name, email, password, address, role = 'NORMAL_USER' } = req.body;
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email,
        address: address.trim(),
        password: await bcrypt.hash(password, SALT_ROUNDS),
        role,
      },
      select: { id: true, name: true, email: true, address: true, role: true, createdAt: true },
    });

    res.status(201).json({ message: 'User created successfully.', user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create user', error: error.message });
  }
};

/**
 * GET /api/admin/users
 * Filters: name, email, address, role. Sorting: any whitelisted field, asc or desc.
 * Store owner rows also carry the average rating of the store they manage,
 * which the brief asks for on the user detail view.
 */
export const listUsers = async (req, res) => {
  const { name, email, address, role, sortBy = 'name', order = 'asc' } = req.query;
  try {
    const users = await prisma.user.findMany({
      where: compact({
        name: contains(name),
        email: contains(email),
        address: contains(address),
        role: role && role !== 'ALL' ? role : undefined,
      }),
      orderBy: buildOrderBy(sortBy, order, USER_SORT_FIELDS),
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        store: { select: { id: true, name: true, ratings: { select: { value: true } } } },
      },
    });

    res.json(
      users.map(({ store, ...user }) => ({
        ...user,
        storeName: store?.name ?? null,
        // Only meaningful on STORE_OWNER rows, null everywhere else.
        rating: store ? averageOf(store.ratings) : null,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve users', error: error.message });
  }
};

/** GET /api/admin/users/:id */
export const getUserById = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        store: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true,
            ratings: { select: { value: true } },
          },
        },
      },
    });

    if (!user) return res.status(404).json({ message: 'User not found.' });

    const { store, ...rest } = user;
    res.json({
      ...rest,
      store: store
        ? {
            id: store.id,
            name: store.name,
            email: store.email,
            address: store.address,
            rating: averageOf(store.ratings),
            totalRatings: store.ratings.length,
          }
        : null,
      rating: store ? averageOf(store.ratings) : null,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve user', error: error.message });
  }
};

/**
 * GET /api/admin/store-owners
 * Store owners who do not manage a store yet. Populates the Add Store form,
 * since the schema binds every store to exactly one owner.
 */
export const listAvailableOwners = async (req, res) => {
  try {
    const owners = await prisma.user.findMany({
      where: { role: 'STORE_OWNER', store: null },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, email: true },
    });
    res.json(owners);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve store owners', error: error.message });
  }
};

/** POST /api/admin/stores. Creates a store bound to an existing store owner. */
export const createStore = async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  try {
    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
      include: { store: { select: { id: true } } },
    });

    if (!owner) {
      return res.status(404).json({ message: 'The selected owner does not exist.' });
    }
    if (owner.role !== 'STORE_OWNER') {
      return res.status(400).json({ message: 'The selected user is not a store owner.' });
    }
    if (owner.store) {
      return res.status(409).json({ message: 'This owner already manages a store.' });
    }

    const existingStore = await prisma.store.findUnique({ where: { email } });
    if (existingStore) {
      return res.status(409).json({ message: 'A store with this email already exists.' });
    }

    const store = await prisma.store.create({
      data: { name: name.trim(), email, address: address.trim(), ownerId },
      select: { id: true, name: true, email: true, address: true, createdAt: true },
    });

    res.status(201).json({ message: 'Store created successfully.', store });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create store', error: error.message });
  }
};

/**
 * GET /api/admin/stores
 * Filters: name, email, address. Every row carries its overall rating.
 * Sorting by rating happens in memory because it is a computed aggregate
 * rather than a stored column.
 */
export const listStores = async (req, res) => {
  const { name, email, address, sortBy = 'name', order = 'asc' } = req.query;
  try {
    const stores = await prisma.store.findMany({
      where: compact({
        name: contains(name),
        email: contains(email),
        address: contains(address),
      }),
      orderBy:
        sortBy === 'rating' ? { name: 'asc' } : buildOrderBy(sortBy, order, STORE_SORT_FIELDS),
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        createdAt: true,
        owner: { select: { id: true, name: true, email: true } },
        ratings: { select: { value: true } },
      },
    });

    const rows = stores.map(({ ratings, ...store }) => ({
      ...store,
      rating: averageOf(ratings),
      totalRatings: ratings.length,
    }));

    if (sortBy === 'rating') {
      const direction = String(order).toLowerCase() === 'desc' ? -1 : 1;
      // Unrated stores sink to the bottom either way rather than sorting as zero.
      rows.sort((a, b) => {
        if (a.rating === null && b.rating === null) return 0;
        if (a.rating === null) return 1;
        if (b.rating === null) return -1;
        return (a.rating - b.rating) * direction;
      });
    }

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve stores', error: error.message });
  }
};
