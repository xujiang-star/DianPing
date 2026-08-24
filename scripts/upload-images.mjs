// 上传图片到 Supabase Storage 的脚本
// 前置条件：先在 Supabase SQL Editor 执行 supabase_init.sql 创建存储桶
// 执行: node scripts/upload-images.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// 加载 .env.local
function loadEnv() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const value = trimmed.slice(eqIdx + 1).trim();
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  }
}
loadEnv();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ 请先配置 .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const BUCKET = 'shop-images';

const images = [
  { id: 1, name: 'shop-1.webp', prompt: '鼎泰丰小笼包餐厅内饰,温暖灯光,木质餐桌,中式风格,美食摄影' },
  { id: 2, name: 'shop-2.webp', prompt: '现代电影院大厅,LED大屏幕,售票柜台,舒适座椅,电影海报,夜景' },
  { id: 3, name: 'shop-3.webp', prompt: '外滩奢华酒店外观,夜景灯光,黄浦江景,现代建筑,高端大气' },
  { id: 4, name: 'shop-4.webp', prompt: '高端购物中心内部,宽敞明亮,品牌店铺,大理石地面,现代设计' },
  { id: 5, name: 'shop-5.webp', prompt: '高端美发沙龙内部,时尚装修,理发椅,镜子,专业美发工具,明亮灯光' },
  { id: 6, name: 'shop-6.webp', prompt: '现代体育公园,足球场,篮球场,跑道,绿植环绕,户外阳光' },
  { id: 7, name: 'shop-7.webp', prompt: '现代化图书馆内部,高天花板,书架,阅读区,自然光,安静氛围' },
  { id: 8, name: 'shop-8.webp', prompt: '上海特色生煎包,热腾腾,底部金黄,皮薄馅多,美食特写,木制蒸笼' },
];

async function uploadImage(img) {
  const tempDir = path.join(process.cwd(), '.temp-images');
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

  const localPath = path.join(tempDir, img.name);

  const url = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(img.prompt)}&image_size=landscape_4_3`;
  console.log(`下载并上传 ${img.name}...`);

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`下载失败: ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(localPath, buffer);

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .upload(img.name, buffer, {
        contentType: 'image/webp',
        upsert: true,
      });

    if (error) {
      console.error(`  ✗ 上传失败: ${error.message}`);
      return { name: img.name, success: false, error: error.message };
    }

    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(img.name);
    console.log(`  ✓ 成功 → ${urlData?.publicUrl}`);
    return { name: img.name, success: true, url: urlData?.publicUrl };
  } catch (e) {
    console.error(`  ✗ 错误: ${e.message}`);
    return { name: img.name, success: false, error: e.message };
  }
}

async function main() {
  console.log(`准备上传 ${images.length} 张图片到 Supabase Storage...\n`);

  const results = [];
  for (const img of images) {
    const result = await uploadImage(img);
    results.push(result);
  }

  // 清理临时文件
  const tempDir = path.join(process.cwd(), '.temp-images');
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true });
  }

  const success = results.filter((r) => r.success);
  const failed = results.filter((r) => !r.success);

  console.log(`\n📊 完成！成功: ${success.length} / ${images.length}`);

  if (failed.length > 0) {
    console.log(`\n❌ 失败的图片:`);
    for (const f of failed) {
      console.log(`  ${f.name}: ${f.error}`);
    }
    console.log('\n💡 请确认:');
    console.log('  1. 已在 Supabase SQL Editor 执行 supabase_init.sql');
    console.log('  2. 存储桶 shop-images 已创建（可在 Storage 页面查看）');
  }

  if (success.length > 0) {
    console.log('\n✅ 图片公开 URL:');
    for (const s of success) {
      console.log(`  ${s.name} → ${s.url}`);
    }
  }
}

main().catch(console.error);
