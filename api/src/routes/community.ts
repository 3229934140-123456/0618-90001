import { Router } from 'express';
import { db } from '../data/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import type { CommunityPostType } from '../../../shared/types';

const router = Router();

router.get('/', (req, res) => {
  const { type } = req.query;
  const filters: { type?: string } = {};
  
  if (type && typeof type === 'string') {
    filters.type = type;
  }

  const posts = db.communityPosts.findAll(filters);
  res.json({
    success: true,
    data: posts,
  });
});

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const post = db.communityPosts.findById(id);

  if (!post) {
    return res.status(404).json({
      success: false,
      error: '帖子不存在',
    });
  }

  res.json({
    success: true,
    data: post,
  });
});

router.post('/', authenticate, (req: AuthRequest, res) => {
  const { type, title, content, tags, contactInfo } = req.body;
  const userId = req.user!.id;

  if (!title || !content || !type) {
    return res.status(400).json({
      success: false,
      error: '请填写标题、内容和类型',
    });
  }

  const user = db.users.findById(userId)!;

  const post = db.communityPosts.create({
    userId,
    userName: user.name,
    userCompany: user.company || '',
    type: type as CommunityPostType,
    title,
    content,
    tags: tags || [],
    contactInfo: contactInfo || '',
  });

  res.status(201).json({
    success: true,
    data: post,
  });
});

router.put('/:id/like', (req, res) => {
  const id = parseInt(req.params.id);
  
  const post = db.communityPosts.like(id);

  if (!post) {
    return res.status(404).json({
      success: false,
      error: '帖子不存在',
    });
  }

  res.json({
    success: true,
    data: post,
  });
});

export default router;
