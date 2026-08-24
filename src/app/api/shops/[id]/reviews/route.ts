import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { Review } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const shopId = Number(id);

    if (Number.isNaN(shopId)) {
      return NextResponse.json({ error: '无效的商家ID' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ reviews: (data as Review[]) || [] });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const shopId = Number(id);

    if (Number.isNaN(shopId)) {
      return NextResponse.json({ error: '无效的商家ID' }, { status: 400 });
    }

    const body = await request.json();
    const { username, rating, content } = body;

    if (!username?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: '昵称和评价内容不能为空' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: '评分必须是 1-5 的整数' },
        { status: 400 }
      );
    }

    // 插入评价（使用 as any 绕过 Supabase SDK 的严格类型检查）
    const insertPayload = {
      shop_id: shopId,
      username: username.trim(),
      rating: Number(rating),
      content: content.trim(),
    };

    const { data: newReview, error: insertError } = await supabase
      .from('reviews')
      .insert(insertPayload as any)
      .select()
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: insertError.message },
        { status: 500 }
      );
    }

    // 更新商家评分和评价数
    const { data: statsRaw } = await supabase
      .from('reviews')
      .select('rating')
      .eq('shop_id', shopId);

    const stats = (statsRaw || []) as { rating: number }[];

    if (stats.length > 0) {
      const avgRating =
        stats.reduce((sum, r) => sum + Number(r.rating), 0) / stats.length;
      const updatePayload = {
        rating: Math.round(avgRating * 10) / 10,
        review_count: stats.length,
      };
      await (supabase
        .from('shops') as any)
        .update(updatePayload)
        .eq('id', shopId);
    }

    return NextResponse.json(
      { review: (newReview as unknown) as Review },
      { status: 201 }
    );
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
