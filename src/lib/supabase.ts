import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 直接初始化客户端（缺环境变量时传空字符串，调用时会自然报错）
export const supabase = (() => {
  if (!supabaseUrl || !supabaseAnonKey) {
    // 返回一个 mock 客户端，避免服务端构建时失败；实际调用 API 时会有友好提示
    return new Proxy({} as SupabaseClient<Database>, {
      get(target, prop) {
        if (prop === 'from') {
          return () => {
            throw new Error(
              '缺少 Supabase 环境变量。请复制 .env.local.example 为 .env.local 并填入你的 Supabase 项目凭据。'
            );
          };
        }
        return (target as any)[prop];
      },
    });
  }
  return createClient<Database>(supabaseUrl, supabaseAnonKey);
})();
