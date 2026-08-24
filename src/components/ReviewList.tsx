import StarRating from './StarRating';
import type { Review } from '@/types';

export default function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">暂无评价</p>
        <p className="text-sm mt-2">成为第一个评价的人吧！</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review.id} className="bg-white rounded-xl p-4 border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 font-bold">
                {review.username.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-gray-900">{review.username}</p>
                <p className="text-xs text-gray-400">{review.date}</p>
              </div>
            </div>
            <StarRating rating={review.rating} size="sm" />
          </div>
          <p className="mt-3 text-gray-700 leading-relaxed text-sm">{review.content}</p>
        </div>
      ))}
    </div>
  );
}
