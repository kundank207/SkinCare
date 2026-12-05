import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/format';

export default function Cart() {
  const { items, subtotal, shippingFee, total, updateQuantity, removeItem } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-olive/40 mb-4" />
        <h1 className="font-serif text-4xl text-olive-deep">Your OliveCris Bag</h1>
        <p className="mt-2 text-sm text-ink/65">Sign in to view your saved rituals and proceed to checkout.</p>
        <Link to="/login" state={{ from: '/cart' }} className="btn-primary mt-6">
          Sign In to Continue
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-olive/40 mb-4" />
        <h1 className="font-serif text-4xl text-olive-deep">Your Bag is Empty</h1>
        <p className="mt-2 text-sm text-ink/65">Explore our Mediterranean olive skincare and haircare rituals.</p>
        <Link to="/shop" className="btn-primary mt-6">
          Explore Formulations
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl text-olive-deep mb-8">Your Shopping Bag</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="card-luxury flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <Link to={`/product/${item.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-beige">
                <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />
              </Link>

              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.slug}`} className="font-serif text-xl text-olive-deep hover:underline">
                  {item.name}
                </Link>
                {item.size_label && <p className="text-xs text-ink/55">{item.size_label}</p>}
                <p className="mt-1 text-sm font-semibold text-ink">{formatPrice(item.unit_price)}</p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-full border border-beige-dark bg-ivory px-2 py-1">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-1.5 text-ink/70 hover:text-olive"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-1.5 text-ink/70 hover:text-olive"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="w-20 text-right text-sm font-semibold text-olive-deep">
                  {formatPrice(item.line_total)}
                </p>

                <button
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove item"
                  className="p-2 text-ink/40 hover:text-red-600 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="card-luxury p-6 space-y-4 sticky top-28">
            <h2 className="font-serif text-2xl text-olive-deep">Order Summary</h2>
            <div className="space-y-2.5 border-y border-beige-dark py-4 text-sm">
              <div className="flex justify-between text-ink/75">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink/75">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</span>
              </div>
              {subtotal < 1499 && (
                <p className="text-[11px] text-olive-muted">
                  Add {formatPrice(1499 - subtotal)} more for complimentary shipping.
                </p>
              )}
            </div>
            <div className="flex justify-between text-base font-semibold text-olive-deep">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <button onClick={() => navigate('/checkout')} className="btn-primary w-full py-3.5">
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
