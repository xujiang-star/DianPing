import Link from 'next/link';
import StarRating from './StarRating';
import { getImageUrl } from '@/lib/storage';
import type { Shop } from '@/types';

export default function ShopCard({ shop }: { shop: Shop }) {
  const imageUrl = getImageUrl(shop.image);

  return (
    <Link
      href={`/shop/${shop.id}`}
      className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100"
    >
      <div className="relative h-44 overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={shop.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
          {shop.price_range}
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-base truncate group-hover:text-orange-500 transition-colors">
          {shop.name}
        </h3>
        <div className="mt-1">
          <StarRating rating={shop.rating} />
          <span className="text-xs text-gray-500 ml-1">
            {shop.review_count.toLocaleString()}条评价
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {shop.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded">
              {tag}
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-500 truncate">📍 {shop.address}</p>
      </div>
    </Link>
  );
}
