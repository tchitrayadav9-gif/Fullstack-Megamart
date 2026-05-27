import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { useLocalJsonDb } from '../config/db';
import { LocalDB } from '../utils/localDb';
import { AuthRequest } from '../middleware/auth';

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretmegamarttokenkey', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body;

  try {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      res.status(400).json({ message: 'Please provide a valid email address' });
      return;
    }

    if (useLocalJsonDb) {
      const userExists = LocalDB.findOne('users', (u) => u.email === email);
      if (userExists) {
        res.status(400).json({ message: 'User already exists' });
        return;
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = LocalDB.insert('users', {
        name,
        email,
        password: hashedPassword,
        role: role || 'customer',
        addresses: [],
        wishlist: []
      });

      res.status(201).json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        token: generateToken(newUser._id)
      });
    } else {
      const userExists = await User.findOne({ email });
      if (userExists) {
        res.status(400).json({ message: 'User already exists' });
        return;
      }

      const user = await User.create({
        name,
        email,
        password,
        role: role || 'customer',
        addresses: [],
        wishlist: []
      });

      if (user) {
        res.status(201).json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user._id)
        });
      } else {
        res.status(400).json({ message: 'Invalid user data' });
      }
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    if (useLocalJsonDb) {
      const user = LocalDB.findOne('users', (u) => u.email === email);
      if (user && (await bcrypt.compare(password, user.password))) {
        res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          addresses: user.addresses || [],
          wishlist: user.wishlist || [],
          token: generateToken(user._id)
        });
      } else {
        res.status(401).json({ message: 'Invalid email or password' });
      }
    } else {
      const user = await User.findOne({ email });
      if (user && (await bcrypt.compare(password, user.password))) {
        res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          addresses: user.addresses || [],
          wishlist: user.wishlist || [],
          token: generateToken(user._id)
        });
      } else {
        res.status(401).json({ message: 'Invalid email or password' });
      }
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (useLocalJsonDb) {
      const user = LocalDB.findOne('users', (u) => u._id === req.user._id);
      if (user) {
        res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          addresses: user.addresses || [],
          wishlist: user.wishlist || []
        });
      } else {
        res.status(404).json({ message: 'User not found' });
      }
    } else {
      const user = await User.findById(req.user._id).select('-password');
      if (user) {
        res.json(user);
      } else {
        res.status(404).json({ message: 'User not found' });
      }
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, password, addresses } = req.body;

    if (useLocalJsonDb) {
      const user = LocalDB.findOne('users', (u) => u._id === req.user._id);
      if (!user) {
        res.status(404).json({ message: 'User not found' });
        return;
      }

      const updates: any = {};
      if (name) updates.name = name;
      if (email) updates.email = email;
      if (addresses) updates.addresses = addresses;
      if (password) {
        const salt = await bcrypt.genSalt(10);
        updates.password = await bcrypt.hash(password, salt);
      }

      const updatedUser = LocalDB.update('users', (u) => u._id === req.user._id, updates);
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        addresses: updatedUser.addresses,
        wishlist: updatedUser.wishlist,
        token: generateToken(updatedUser._id)
      });
    } else {
      const user = await User.findById(req.user._id);
      if (user) {
        user.name = name || user.name;
        user.email = email || user.email;
        if (addresses) user.addresses = addresses;
        if (password) user.password = password;

        const updatedUser = await user.save();
        res.json({
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          addresses: updatedUser.addresses,
          wishlist: updatedUser.wishlist,
          token: generateToken(updatedUser._id)
        });
      } else {
        res.status(404).json({ message: 'User not found' });
      }
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle item in wishlist
// @route   POST /api/auth/wishlist
// @access  Private
export const toggleWishlistItem = async (req: AuthRequest, res: Response) => {
  const { productId } = req.body;
  try {
    if (useLocalJsonDb) {
      const user = LocalDB.findOne('users', (u) => u._id === req.user._id);
      if (!user) {
        res.status(404).json({ message: 'User not found' });
        return;
      }
      let wishlist = user.wishlist || [];
      if (wishlist.includes(productId)) {
        wishlist = wishlist.filter((id: string) => id !== productId);
      } else {
        wishlist.push(productId);
      }
      LocalDB.update('users', (u) => u._id === req.user._id, { wishlist });
      res.json(wishlist);
    } else {
      const user = await User.findById(req.user._id);
      if (!user) {
        res.status(404).json({ message: 'User not found' });
        return;
      }
      const index = user.wishlist.indexOf(productId);
      if (index > -1) {
        user.wishlist.splice(index, 1);
      } else {
        user.wishlist.push(productId);
      }
      await user.save();
      res.json(user.wishlist);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
