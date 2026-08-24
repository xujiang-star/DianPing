import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { Shop } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || 'all';
    const q = searchParams.get('q') || '';
    const keyword = q.trim();

    if (keyword) {
      // 三路搜索：name / address / tags，然后合并去重
      const tasks = [
        supabase.from('shops').select('*').ilike('name', `*${keyword}*`),
        supabase.from('shops').select('*').ilike('address', `*${keyword}*`),
        supabase.from('shops').select('*').contains('tags', [keyword]),
      ];

      const results = await Promise.all(tasks);

      const all: Shop[] = [];
      for (const { data, error } of results) {
        if (error) {
          console.warn('Search partial error:', error.message);
        } else if (data) {
          all.push(...(data as Shop[]));
        }
      }

      // 去重
      const seen = new Set<number>();
      let merged = all.filter((s) => {
        if (seen.has(s.id)) return false;
        seen.add(s.id);
        return true;
      });

      // 分类过滤
      if (category !== 'all') {
        merged = merged.filter((s) => s.category === category);
      }

      // 按评分排序
      merged.sort((a, b) => b.rating - a.rating);

      return NextResponse.json({ shops: merged });
    }

    // 无搜索关键词，直接列表查询
    let query = supabase.from('shops').select('*').order('rating', { ascending: false });

    if (category !== 'all') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: error.message, hint: '请确认已在 Supabase 中执行建表 SQL' },
        { status: 500 }
      );
    }

    return NextResponse.json({ shops: (data as Shop[]) || [] });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message, hint: '检查 .env.local 是否配置正确' },
      { status: 500 }
    );
  }
}
