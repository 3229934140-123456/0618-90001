import { Router } from 'express';
import { db } from '../data/database';
import { generateToken } from '../middleware/auth';
import type { LoginRequest, RegisterRequest, User } from '../../../shared/types';

const router = Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body as LoginRequest;

  const user = db.users.findByEmail(email);
  if (!user) {
    return res.status(401).json({
      success: false,
      error: '邮箱或密码错误',
    });
  }

  const savedPassword = db.users.getPassword(user.id);
  if (savedPassword !== password) {
    return res.status(401).json({
      success: false,
      error: '邮箱或密码错误',
    });
  }

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  res.json({
    success: true,
    data: {
      token,
      user,
    },
  });
});

router.post('/register', (req, res) => {
  const { name, email, password, role, company } = req.body as RegisterRequest;

  const existing = db.users.findByEmail(email);
  if (existing) {
    return res.status(400).json({
      success: false,
      error: '该邮箱已被注册',
    });
  }

  const user = db.users.create({
    name,
    email,
    role,
    company,
    freeMeetingCredits: role === 'resident' ? 10 : 0,
    password,
  });

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  res.status(201).json({
    success: true,
    data: {
      token,
      user,
    },
  });
});

router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: '未登录' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cowork-space-secret-key-2024');
    const user = db.users.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ success: false, error: '用户不存在' });
    }
    res.json({ success: true, data: user });
  } catch (e) {
    res.status(401).json({ success: false, error: '登录已过期' });
  }
});

export default router;
