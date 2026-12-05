import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { formatPrice, getDiscountPercent } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const discountPct = getDiscountPercent(product.price, product.discount_price);
  const displayPrice = product.discount_price ?? product.price;
  const wishlisted = isWishlisted(product.id);

  return (
    <div className="group card-luxury flex flex-col overflow-hidden hover:shadow-luxury">
      <div className="relative aspect-[4/5] overflow-hidden bg-beige/60">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.primary_image || '/images/collection-skincare.jpg'}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="rounded-full bg-olive-deep px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ivory">
              Save {discountPct}%
            </span>
          )}
          {product.is_best_seller === 1 && (
            <span className="rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink">
              Best Seller
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-xs transition hover:scale-105 ${
            wishlisted ? 'text-red-600' : 'text-ink/70 hover:text-olive'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-block rounded-md border border-beige-dark bg-ivory px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-olive-muted">
            {product.category_name}
          </span>
          {product.size_label && (
            <span className="text-[11px] text-ink/50">{product.size_label}</span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-2 font-serif text-lg sm:text-xl font-medium text-ink leading-snug hover:text-olive transition-colors line-clamp-2"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="mt-1.5 flex items-center gap-1.5 text-xs">
          <div className="flex items-center gap-0.5 text-gold">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-3.5 w-3.5 ${
                  star <= Math.round(Number(product.avg_rating || 5))
                    ? 'fill-gold text-gold'
                    : 'text-beige-dark'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] text-ink/60">
            {Number(product.avg_rating) > 0
              ? `${Number(product.avg_rating).toFixed(1)} (${product.review_count})`
              : '5.0'}
          </span>
        </div>

        {/* Price */}
        <div className="mt-3 flex items-baseline gap-2.5">
          <span className="text-base font-bold text-olive-deep">{formatPrice(displayPrice)}</span>
          {discountPct > 0 && (
            <span className="text-xs text-ink/40 line-through">{formatPrice(product.price)}</span>
          )}
        </div>

        {/* Always-Visible Add to Cart Button */}
        <button
          disabled={product.stock <= 0}
          onClick={() => addToCart(product.id, 1)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-olive-deep py-2.5 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-ivory transition-all duration-200 hover:bg-olive active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-ink/35"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}
