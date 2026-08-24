'use client';

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import CategoryFilter from '@/components/CategoryFilter';
import ShopCard from '@/components/ShopCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from '@/components/Toast';
import type { Shop } from '@/types';

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingSpinner text="加载中..." />}>
      <HomeContent />
    </Suspense>
  );
}

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState(
    searchParams.get('category') || 'all'
  );
  const [searchInput, setSearchInput] = useState('');
  const [shops, setShops] = useState<Shop[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // 一次性拉全量数据（整个会话只拉 1 次）
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const res = await fetch('/api/shops');
        if (!res.ok) throw new Error((await res.json()).error || '加载失败');
        const data = await res.json();
        setShops(data.shops || []);
      } catch (e: any) {
        setError(e.message);
        setToast({ message: e.message, type: 'error' });
      } finally {
        setLoaded(true);
      }
    };
    fetchAll();
  }, []);

  // 防抖：输入停止 200ms 后再过滤
  const [debouncedQuery, setDebouncedQuery] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchInput.trim().toLowerCase()), 200);
    return () => clearTimeout(t);
  }, [searchInput]);

  // 本地过滤 + 搜索（零延迟）
  const filteredShops = useMemo(() => {
    let result = shops;

    // 分类过滤
    if (activeCategory !== 'all') {
      result = result.filter((s) => s.category === activeCategory);
    }

    // 关键词搜索（名字/地址/标签）
    if (debouncedQuery) {
      result = result.filter((s) => {
        const q = debouncedQuery;
        return (
          s.name.toLowerCase().includes(q) ||
          s.address?.toLowerCase().includes(q) ||
          s.tags?.some((t) => t.toLowerCase().includes(q))
        );
      });
    }

    return result;
  }, [shops, activeCategory, debouncedQuery]);

  // 分类切换（本地 + URL 同步）
  const handleCategoryChange = useCallback(
    (id: string) => {
      setActiveCategory(id);
      router.push(id === 'all' ? '/' : `/?category=${id}`, { scroll: false });
    },
    [router]
  );

  // 搜索提交
  const handleSearch = () => {
    setDebouncedQuery(searchInput.trim().toLowerCase());
  };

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

      {/* Hero 搜索区 */}
      <section className="bg-gradient-to-r from-orange-500 to-red-500 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">发现身边的精彩</h1>
          <p className="text-white/80 text-lg mb-8">
            真实评价 · 精选推荐 · 吃喝玩乐全覆盖
          </p>
          <div className="max-w-2xl mx-auto relative">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="搜索商家、菜品、地址..."
              className="w-full pl-12 pr-32 py-4 rounded-full text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg"
            />
            <svg
              className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <button
              onClick={handleSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-orange-500 text-white px-6 py-2 rounded-full font-medium hover:bg-orange-600 transition-colors"
            >
              搜索
            </button>
          </div>
        </div>
      </section>

      {/* 分类筛选 */}
      <section className="max-w-7xl mx-auto px-4 py-6">
        <CategoryFilter selected={activeCategory} onSelect={handleCategoryChange} />
      </section>

      {/* 结果列表 */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {activeCategory === 'all' ? '热门推荐' : getCategoryName(activeCategory)}
            <span className="ml-2 text-sm font-normal text-gray-500">
              共 {filteredShops.length} 家
            </span>
          </h2>
        </div>

        {!loaded ? (
          <LoadingSpinner text="正在加载商家..." />
        ) : error ? (
          <div className="text-center py-16 bg-white rounded-xl">
            <p className="text-red-500 text-lg mb-2">⚠️ 加载失败</p>
            <p className="text-gray-500 text-sm mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-orange-500 text-white rounded-full text-sm hover:bg-orange-600"
            >
              重试
            </button>
          </div>
        ) : filteredShops.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl">
            <p className="text-gray-400 text-lg">没有找到相关商家</p>
            <p className="text-gray-400 text-sm mt-2">试试其他关键词吧</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredShops.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        )}
      </section>

      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p>© 2026 点评网 Demo · 仅作演示用途</p>
        </div>
      </footer>
    </div>
  );
}

function getCategoryName(id: string): string {
  const map: Record<string, string> = {
    food: '美食',
    movie: '电影',
    hotel: '酒店',
    shopping: '购物',
    hair: '丽人',
    sport: '运动',
    study: '学习',
  };
  return map[id] || '分类结果';
}
