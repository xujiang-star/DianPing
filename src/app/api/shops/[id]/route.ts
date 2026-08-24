import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { Shop } from '@/types';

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
      .from('shops')
      .select('*')
      .eq('id', shopId)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    return NextResponse.json({ shop: data as Shop });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
