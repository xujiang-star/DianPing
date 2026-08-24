'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import StarRating from '@/components/StarRating';
import ReviewList from '@/components/ReviewList';
import ReviewForm from '@/components/ReviewForm';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from '@/components/Toast';
import type { Shop, Review } from '@/types';
import { getImageUrl } from '@/lib/storage';

export default function ShopDetailPage() {
  const params = useParams();
  const shopId = Number(params.id);

  const [shop, setShop] = useState<Shop | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fetchShop = useCallback(async () => {
    setLoading(true);
    try {
      const [shopRes, reviewsRes] = await Promise.all([
        fetch(`/api/shops/${shopId}`),
        fetch(`/api/shops/${shopId}/reviews`),
      ]);

      if (!shopRes.ok) {
        const err = await shopRes.json();
        throw new Error(err.error || '商家不存在');
      }
      const shopData = await shopRes.json();
      setShop(shopData.shop);

      const reviewsData = await reviewsRes.json();
      setReviews(reviewsData.reviews || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  useEffect(() => {
    if (!Number.isNaN(shopId)) fetchShop();
  }, [shopId, fetchShop]);

  const handleAddReview = async (data: {
    rating: number;
    content: string;
    username: string;
  }) => {
    setSubmitting(true);
    setToast({ message: '正在提交评价...', type: 'success' });
    try {
      const res = await fetch(`/api/shops/${shopId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || '提交失败');
      }

      const result = await res.json();
      setReviews((prev) => [result.review, ...prev]);
      setToast({ message: '评价提交成功！', type: 'success' });
      // 重新拉取商家信息以更新平均分
      fetchShop();
    } catch (e: any) {
      setToast({ message: `提交失败: ${e.message}`, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  if (Number.isNaN(shopId) || (!loading && error && !shop)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900">商家未找到</h1>
          <p className="text-gray-500 mt-2">{error}</p>
          <Link
            href="/"
            className="mt-4 inline-block text-orange-500 hover:underline"
          >
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <LoadingSpinner text="正在加载商家详情..." />
      </div>
    );
  }

  if (!shop) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 py-4">
        <Link
          href="/"
          className="text-sm text-gray-500 hover:text-orange-500 flex items-center gap-1"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          返回列表
        </Link>
      </div>

      <section className="max-w-7xl mx-auto px-4 pb-8">
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
          <div className="h-64 bg-gray-200 overflow-hidden">
            <img
              src={getImageUrl(shop.image)}
              alt={shop.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{shop.name}</h1>
                <div className="mt-2 flex items-center gap-4">
                  <StarRating rating={shop.rating} size="md" />
                  <span className="text-sm text-gray-500">
                    {shop.review_count.toLocaleString()}条评价
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-lg font-semibold text-orange-500">
                  {shop.price_range}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {shop.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-orange-50 text-orange-600 text-sm rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <p className="text-gray-700 text-sm leading-relaxed">
                {shop.description}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-lg">
                  📍
                </div>
                <div>
                  <p className="text-xs text-gray-400">地址</p>
                  <p className="text-sm text-gray-700">{shop.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-lg">
                  📞
                </div>
                <div>
                  <p className="text-xs text-gray-400">电话</p>
                  <p className="text-sm text-gray-700">{shop.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-lg">
                  🕐
                </div>
                <div>
                  <p className="text-xs text-gray-400">营业时间</p>
                  <p className="text-sm text-gray-700">{shop.hours}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              用户评价
              <span className="ml-2 text-sm font-normal text-gray-500">
                ({reviews.length})
              </span>
            </h2>
            <ReviewList reviews={reviews} />
          </div>
          <div>
            <ReviewForm onSubmit={handleAddReview} submitting={submitting} />
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p>© 2026 点评网 Demo · 仅作演示用途</p>
        </div>
      </footer>
    </div>
  );
}
