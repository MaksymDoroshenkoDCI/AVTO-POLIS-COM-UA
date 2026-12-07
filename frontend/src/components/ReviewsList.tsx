'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Quote, Star } from 'lucide-react';
import { apiRequest } from '@/lib/admin-api';

interface Review {
  id: string;
  author: string;
  text: string;
  rating: number;
  avatarUrl: string | null;
}

export default function ReviewsList() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<Review[]>('/reviews/published')
      .then((data) => {
        if (active) setReviews(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Не вдалося завантажити відгуки.');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <p role="alert" className="text-center text-sm text-red-600">{error}</p>;
  }
  if (reviews.length === 0) {
    return <p className="text-center text-sm text-gray-500">Опублікованих відгуків поки немає.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
      {reviews.map((review) => (
        <article
          key={review.id}
          className="relative rounded-2xl border border-gray-100 bg-gray-50 p-8 transition-all duration-500 hover:border-transparent hover:shadow-xl"
        >
          <div className="mb-5 flex items-center space-x-4">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-200 text-xl font-bold text-gray-500">
              {review.avatarUrl ? (
                <Image src={review.avatarUrl} alt={review.author} fill unoptimized className="object-cover" />
              ) : (
                review.author.charAt(0)
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">{review.author}</p>
              <p className="text-xs text-gray-400">Клієнт Avto-Polis</p>
            </div>
          </div>
          <Quote className="mb-4 h-8 w-8 text-orange-200" />
          <div className="mb-4 flex items-center space-x-1" aria-label={`Оцінка ${review.rating} з 5`}>
            {Array.from({ length: review.rating }, (_, index) => (
              <Star key={index} className="h-4 w-4 fill-orange-400 text-orange-400" />
            ))}
          </div>
          <p className="text-sm italic leading-relaxed text-gray-600">&ldquo;{review.text}&rdquo;</p>
        </article>
      ))}
    </div>
  );
}
