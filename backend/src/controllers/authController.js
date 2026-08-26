import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';

const SALT_ROUNDS = 10;
const TOKEN_TTL = '7d';

// Never select the password column into a response.
const publicUserFields = {
  id: true,
  name: true,
  email: true,
  address: true,
  role: true,
  createdAt: true,
};

const issueToken = (user) =>
  jwt.sign(
    { userId: user.id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );

/**
 * POST /api/auth/signup
 *
 * Public registration. A visitor can join either to rate stores or to list
 * one of their own, so STORE_OWNER is allowed here. ADMIN never is: anything
 * other than the two permitted values silently falls back to NORMAL_USER, so
 * a crafted request body cannot escalate privileges.
 */
export const signup = async (req, res) => {
  const { name, email, password, address } = req.body;
  const role = req.body.role === 'STORE_OWNER' ? 'STORE_OWNER' : 'NORMAL_USER';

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
      select: publicUserFields,
    });

    res.status(201).json({ token: issueToken(user), user });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

/** POST /api/auth/login. One endpoint for all three roles. */
export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    // Same message either way, so the response cannot be used to probe
    // which email addresses exist.
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const { password: _omit, ...safeUser } = user;
    res.json({ token: issueToken(user), user: safeUser });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

/** GET /api/auth/me. Rehydrates the frontend session after a page refresh. */
export const me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { ...publicUserFields, store: { select: { id: true, name: true } } },
    });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load profile', error: error.message });
  }
};

/** PATCH /api/auth/update-password. Available to every logged in role. */
export const updatePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (!(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }
    if (await bcrypt.compare(newPassword, user.password)) {
      return res.status(400).json({ message: 'New password must be different from the current one.' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(newPassword, SALT_ROUNDS) },
    });

    res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Password update failed', error: error.message });
  }
};
