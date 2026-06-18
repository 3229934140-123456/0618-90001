import { useState, useEffect } from 'react';
import {
  MessageSquare,
  Heart,
  User,
  Building2,
  Plus,
  Tag,
  Mail,
  Clock,
  Search,
  X,
} from 'lucide-react';
import { communityApi } from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import type { CommunityPost, CommunityPostType } from '../../../shared/types';

const typeLabels: Record<string, string> = {
  all: '全部',
  job: '招聘',
  cooperation: '合作',
};

const typeColors: Record<string, string> = {
  job: 'bg-blue-100 text-blue-700',
  cooperation: 'bg-green-100 text-green-700',
};

export default function Community() {
  const { user, token } = useAuthStore();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [postType, setPostType] = useState<CommunityPostType>('job');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadPosts();
  }, [activeType]);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const params: { type?: string } = {};
      if (activeType !== 'all') {
        params.type = activeType;
      }
      const res = await communityApi.list(params);
      if (res.success && res.data) {
        setPosts(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (id: number) => {
    try {
      const res = await communityApi.like(id);
      if (res.success && res.data) {
        setPosts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, likes: res.data!.likes } : p))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setSubmitting(true);

    try {
      const res = await communityApi.create(
        {
          type: postType,
          title,
          content,
          tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
          contactInfo,
        },
        token
      );

      if (res.success) {
        setShowModal(false);
        setTitle('');
        setContent('');
        setTags('');
        setContactInfo('');
        loadPosts();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPosts = posts.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">社区广场</h1>
          <p className="text-slate-500 mt-1">发现合作伙伴，分享招聘信息</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          发布内容
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索帖子内容或标签..."
              className="w-full pl-12 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
            />
          </div>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
            {Object.entries(typeLabels).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setActiveType(key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeType === key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full" />
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">暂无相关帖子</p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 text-amber-600 hover:text-amber-700 font-medium"
          >
            发布第一条
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{post.userName}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      {post.userCompany}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${typeColors[post.type]}`}
                >
                  {typeLabels[post.type]}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {post.title}
              </h3>
              <p className="text-slate-600 text-sm mb-4 line-clamp-3">
                {post.content}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 rounded-lg text-xs text-slate-600"
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {formatDate(post.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    联系方式
                  </span>
                </div>
                <button
                  onClick={() => handleLike(post.id)}
                  className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-500 transition-colors"
                >
                  <Heart className="w-4 h-4" />
                  {post.likes}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                发布新内容
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  内容类型
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPostType('job')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      postType === 'job'
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <p
                      className={`font-medium ${
                        postType === 'job' ? 'text-slate-900' : 'text-slate-600'
                      }`}
                    >
                      招聘
                    </p>
                    <p className="text-xs text-slate-400 mt-1">发布招聘信息</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPostType('cooperation')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      postType === 'cooperation'
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <p
                      className={`font-medium ${
                        postType === 'cooperation'
                          ? 'text-slate-900'
                          : 'text-slate-600'
                      }`}
                    >
                      合作
                    </p>
                    <p className="text-xs text-slate-400 mt-1">寻求合作伙伴</p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  标题 *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  placeholder="请输入标题"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  内容 *
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={5}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  placeholder="请详细描述您的需求..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  标签(逗号分隔)
                </label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  placeholder="例如：前端, React, 招聘"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  联系方式 *
                </label>
                <input
                  type="text"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  placeholder="微信/邮箱/电话等"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 border border-slate-300 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  {submitting ? '发布中...' : '发布'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
