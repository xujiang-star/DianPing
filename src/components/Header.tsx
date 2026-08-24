'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface HeaderProps {
  onLogout?: () => void;
}

const navItems = [
  { label: '首页', category: 'all' },
  { label: '美食', category: 'food' },
  { label: '电影', category: 'movie' },
  { label: '酒店', category: 'hotel' },
  { label: '购物', category: 'shopping' },
  { label: '丽人', category: 'hair' },
  { label: '运动', category: 'sport' },
  { label: '学习', category: 'study' },
];

export default function Header(props: HeaderProps) {
  return (
    <Suspense fallback={<div className="h-16 bg-white border-b border-gray-100" />}>
      <HeaderContent {...props} />
    </Suspense>
  );
}

function HeaderContent({ onLogout }: HeaderProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  const activeCategory = searchParams.get('category') || 'all';

  useEffect(() => {
    const user = localStorage.getItem('dianping_user');
    if (user) setCurrentUser(user);
  }, []);

  const handleNav = (category: string) => {
    if (category === 'all') {
      router.push('/', { scroll: false });
    } else {
      router.push(`/?category=${category}`, { scroll: false });
    }
  };

  const handleLoginSuccess = (username: string) => {
    setCurrentUser(username);
    setShowLoginModal(false);
    setShowRegisterModal(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('dianping_user');
    setCurrentUser(null);
    onLogout?.();
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-lg">
              点
            </div>
            <span className="text-xl font-bold text-orange-500">点评网</span>
          </Link>
          <nav className="hidden md:flex items-center gap-5 text-sm text-gray-600">
            {navItems.map((item) => {
              const isActive = item.category === activeCategory;
              return (
                <button
                  key={item.label}
                  onClick={() => handleNav(item.category)}
                  className={`relative hover:text-orange-500 transition-colors py-2 ${
                    isActive ? 'text-orange-500 font-medium' : ''
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-orange-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            {currentUser ? (
              <>
                <span className="text-sm text-gray-600">
                  你好，<span className="text-orange-500 font-medium">{currentUser}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
                >
                  退出
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="text-sm text-gray-600 hover:text-orange-500 transition-colors"
                >
                  登录
                </button>
                <button
                  onClick={() => setShowRegisterModal(true)}
                  className="text-sm px-4 py-2 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition-colors"
                >
                  注册
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {showLoginModal && (
        <AuthModal
          mode="login"
          onClose={() => setShowLoginModal(false)}
          onSuccess={handleLoginSuccess}
          switchMode={() => {
            setShowLoginModal(false);
            setShowRegisterModal(true);
          }}
        />
      )}
      {showRegisterModal && (
        <AuthModal
          mode="register"
          onClose={() => setShowRegisterModal(false)}
          onSuccess={handleLoginSuccess}
          switchMode={() => {
            setShowRegisterModal(false);
            setShowLoginModal(true);
          }}
        />
      )}
    </>
  );
}

function AuthModal({
  mode,
  onClose,
  onSuccess,
  switchMode,
}: {
  mode: 'login' | 'register';
  onClose: () => void;
  onSuccess: (username: string) => void;
  switchMode: () => void;
}) {
  const isLogin = mode === 'login';

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const username = (formData.get('username') as string)?.trim();
    const password = (formData.get('password') as string)?.trim();

    if (!username || !password) return;

    if (isLogin) {
      // 登录：检查 localStorage 中是否有这个用户
      const users = JSON.parse(localStorage.getItem('dianping_users') || '[]');
      const user = users.find(
        (u: { username: string; password: string }) =>
          u.username === username && u.password === password
      );
      if (user) {
        localStorage.setItem('dianping_user', username);
        onSuccess(username);
      } else {
        alert('用户名或密码错误，请先注册');
      }
    } else {
      // 注册：保存到 localStorage
      const users = JSON.parse(localStorage.getItem('dianping_users') || '[]');
      if (users.find((u: { username: string }) => u.username === username)) {
        alert('该用户名已被注册');
        return;
      }
      users.push({ username, password });
      localStorage.setItem('dianping_users', JSON.stringify(users));
      localStorage.setItem('dianping_user', username);
      onSuccess(username);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {isLogin ? '登录点评网' : '注册点评网账号'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">用户名</label>
            <input
              name="username"
              type="text"
              required
              placeholder="请输入用户名"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">密码</label>
            <input
              name="password"
              type="password"
              required
              placeholder={isLogin ? '请输入密码' : '至少 6 位'}
              minLength={isLogin ? 1 : 6}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
          >
            {isLogin ? '登录' : '注册'}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500">
          {isLogin ? (
            <>
              还没有账号？{' '}
              <button
                onClick={switchMode}
                className="text-orange-500 hover:underline"
              >
                立即注册
              </button>
            </>
          ) : (
            <>
              已有账号？{' '}
              <button
                onClick={switchMode}
                className="text-orange-500 hover:underline"
              >
                立即登录
              </button>
            </>
          )}
        </div>

        <p className="mt-4 text-xs text-gray-400 text-center">
          * 演示版：账号数据保存在浏览器本地
        </p>
      </div>
    </div>
  );
}
