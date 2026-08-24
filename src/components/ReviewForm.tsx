'use client';

import { useState } from 'react';

interface ReviewFormProps {
  onSubmit: (data: { rating: number; content: string; username: string }) => Promise<void>;
  submitting?: boolean;
}

export default function ReviewForm({ onSubmit, submitting = false }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [username, setUsername] = useState('');
  const [hoveredStar, setHoveredStar] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !username.trim()) {
      return;
    }
    await onSubmit({ rating, content, username });
    setContent('');
    setUsername('');
    setRating(5);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl p-5 border border-gray-100">
      <h3 className="font-semibold text-gray-900 mb-4">发表评价</h3>
      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-2">你的评分</label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredStar(star)}
              onMouseLeave={() => setHoveredStar(0)}
              disabled={submitting}
              className="p-0.5 disabled:opacity-50"
            >
              <svg
                className={`w-8 h-8 transition-colors ${
                  (hoveredStar || rating) >= star ? 'text-yellow-400' : 'text-gray-300'
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
          ))}
          <span className="ml-2 text-sm text-gray-500">{rating}分</span>
        </div>
      </div>
      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-2">昵称</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="请输入昵称"
          disabled={submitting}
          className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 text-sm disabled:bg-gray-50"
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-2">评价内容</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="分享你的体验..."
          rows={4}
          disabled={submitting}
          className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 text-sm resize-none disabled:bg-gray-50"
        />
      </div>
      <button
        type="submit"
        disabled={submitting || !content.trim() || !username.trim()}
        className="w-full py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {submitting ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            提交中...
          </>
        ) : (
          '提交评价'
        )}
      </button>
    </form>
  );
}
