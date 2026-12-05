import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/format';

export default function Wishlist() {
  const { items, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Heart className="mx-auto h-12 w-12 text-olive/40 mb-4" />
        <h1 className="font-serif text-4xl text-olive-deep">Your Saved Wishlist</h1>
        <p className="mt-2 text-sm text-ink/65">Sign in to access your saved OliveCris formulations.</p>
        <Link to="/login" state={{ from: '/wishlist' }} className="btn-primary mt-6">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl text-olive-deep mb-8">Your Wishlist</h1>

      {items.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <p className="font-serif text-2xl text-olive-deep">No saved favorites yet</p>
          <p className="mt-2 text-xs text-ink/60">Tap the heart icon on any product to save it here.</p>
          <Link to="/shop" className="btn-primary mt-6">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const displayPrice = item.discount_price ?? item.price;
            return (
              <div key={item.id} className="card-luxury overflow-hidden flex flex-col">
                <Link to={`/product/${item.slug}`} className="aspect-[4/5] bg-beige overflow-hidden">
                  <img src={item.primary_image} alt={item.name} className="h-full w-full object-cover" />
                </Link>
                <div className="p-4 flex flex-col flex-1">
                  <p className="text-[10px] uppercase tracking-wider text-olive-muted">{item.category_name}</p>
                  <Link to={`/product/${item.slug}`} className="font-serif text-lg text-olive-deep mt-1">
                    {item.name}
                  </Link>
                  <p className="mt-2 text-sm font-semibold text-ink">{formatPrice(displayPrice)}</p>
                  <div className="mt-auto pt-4 flex gap-2">
                    <button
                      disabled={item.stock <= 0}
                      onClick={() => addToCart(item.id, 1)}
                      className="btn-primary flex-1 py-2.5 px-3 text-[10px]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Move to Bag
                    </button>
                    <button
                      onClick={() => toggleWishlist(item.id)}
                      className="rounded-full border border-beige-dark p-2.5 text-ink/60 hover:text-red-600"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
