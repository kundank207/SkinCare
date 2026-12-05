import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck, Sparkles } from 'lucide-react';
import { api, getApiErrorMessage } from '../../api/client';
import { formatDate, formatPrice, getDiscountPercent } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [loading, setLoading] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${slug}`);
        setProduct(data.product);
        setSelectedImage(data.product.primary_image || '/images/collection-skincare.jpg');
        const revRes = await api.get(`/products/${data.product.id}/reviews`);
        setReviews(revRes.data.reviews || []);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse rounded-3xl bg-beige" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-beige" />
            <div className="h-24 animate-pulse rounded bg-beige" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-olive-deep">Product Not Found</h1>
        <p className="mt-2 text-sm text-ink/60">This formulation may have been archived.</p>
        <button onClick={() => navigate('/shop')} className="btn-primary mt-6">
          Return to Shop
        </button>
      </div>
    );
  }

  const discountPct = getDiscountPercent(product.price, product.discount_price);
  const displayPrice = product.discount_price ?? product.price;
  const wishlisted = isWishlisted(product.id);

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      addToast('Please sign in to proceed with checkout.', 'error');
      navigate('/login', { state: { from: `/product/${product.slug}` } });
      return;
    }
    navigate('/checkout', {
      state: {
        buyNowItem: {
          product_id: product.id,
          name: product.name,
          unit_price: Number(displayPrice),
          quantity,
          image_url: product.primary_image,
        },
      },
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      addToast('Please sign in to leave a review.', 'error');
      return;
    }
    try {
      setSubmittingReview(true);
      await api.post(`/products/${product.id}/reviews`, reviewForm);
      addToast('Thank you for sharing your ritual review!');
      setReviewForm({ rating: 5, title: '', comment: '' });
      const revRes = await api.get(`/products/${product.id}/reviews`);
      setReviews(revRes.data.reviews || []);
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const gallery = product.images?.length
    ? product.images
    : [{ id: 0, image_url: product.primary_image || '/images/collection-skincare.jpg', alt_text: product.name }];

  const currentIdx = Math.max(0, gallery.findIndex((img) => img.image_url === selectedImage));
  const handlePrevImage = () => {
    const prevIdx = (currentIdx - 1 + gallery.length) % gallery.length;
    setSelectedImage(gallery[prevIdx].image_url);
  };
  const handleNextImage = () => {
    const nextIdx = (currentIdx + 1) % gallery.length;
    setSelectedImage(gallery[nextIdx].image_url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Image Gallery */}
        <div className={`grid grid-cols-1 gap-3 lg:col-span-5 ${gallery.length > 1 ? 'sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-4' : ''}`}>
          {gallery.length > 1 && (
            <div className="order-2 flex gap-2 overflow-x-auto pb-1 sm:order-1 sm:flex-col sm:overflow-x-visible sm:overflow-y-auto sm:pb-0 sm:pr-1">
              {gallery.map((img, index) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImage(img.image_url)}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={selectedImage === img.image_url}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === img.image_url
                      ? 'border-olive ring-2 ring-olive/20'
                      : 'border-beige-dark opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.image_url} alt={img.alt_text || `${product.name} view ${index + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="group relative order-1 aspect-[4/5] self-start overflow-hidden rounded-3xl border border-beige-dark bg-white shadow-card sm:order-2">
            <img
              src={selectedImage}
              alt={product.name}
              className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-ivory/90 text-olive-deep shadow-md backdrop-blur-xs transition hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-ivory/90 text-olive-deep shadow-md backdrop-blur-xs transition hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="absolute bottom-3 right-3 rounded-full bg-olive-deep/80 px-3 py-1 text-[11px] font-medium text-ivory backdrop-blur-xs">
                  {currentIdx + 1} / {gallery.length}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Product Details */}
        <div className="space-y-6 lg:col-span-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">{product.category_name}</p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-olive-deep mt-1 leading-tight">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink/60">
              {product.size_label && <span>Volume: {product.size_label}</span>}
              <span>SKU: {product.sku}</span>
              {Number(product.avg_rating) > 0 && (
                <span className="inline-flex items-center gap-1 text-gold-dark font-semibold">
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                  {Number(product.avg_rating).toFixed(1)} ({product.review_count} reviews)
                </span>
              )}
            </div>
          </div>

          <div className="flex items-baseline gap-3 border-y border-beige-dark py-4">
            <span className="text-3xl font-semibold text-olive-deep">{formatPrice(displayPrice)}</span>
            {discountPct > 0 && (
              <>
                <span className="text-lg text-ink/40 line-through">{formatPrice(product.price)}</span>
                <span className="rounded-full bg-olive/10 px-3 py-1 text-xs font-semibold text-olive">
                  Save {discountPct}%
                </span>
              </>
            )}
            <span
              className={`ml-auto text-xs font-semibold ${
                product.stock > 0 ? 'text-olive' : 'text-red-600'
              }`}
            >
              {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-ink/80">{product.description}</p>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center rounded-full border border-beige-dark bg-white px-2 py-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-ink/70 hover:text-olive"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  className="p-2 text-ink/70 hover:text-olive"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition ${
                  wishlisted ? 'border-red-200 bg-red-50 text-red-700' : 'border-beige-dark bg-white text-ink/75 hover:border-olive'
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
                {wishlisted ? 'Saved' : 'Save'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                disabled={product.stock <= 0}
                onClick={() => addToCart(product.id, quantity)}
                className="btn-primary w-full py-3.5"
              >
                <ShoppingBag className="h-4 w-4" /> Add to Bag
              </button>
              <button
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="btn-gold w-full py-3.5"
              >
                <Sparkles className="h-4 w-4" /> Buy Now
              </button>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-beige/50 p-4 text-xs text-ink/75">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-olive" />
              <span>Free delivery over ₹1,499</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-olive" />
              <span>100% Authentic &amp; Dermatologist Tested</span>
            </div>
          </div>

          {/* Ingredients & Usage */}
          <div className="space-y-4 pt-2">
            {product.ingredients && (
              <div className="rounded-2xl border border-beige-dark bg-white p-5">
                <h3 className="font-serif text-xl text-olive-deep mb-1.5">Key Botanical Ingredients</h3>
                <p className="text-xs leading-relaxed text-ink/75">{product.ingredients}</p>
              </div>
            )}
            {product.usage_instructions && (
              <div className="rounded-2xl border border-beige-dark bg-white p-5">
                <h3 className="font-serif text-xl text-olive-deep mb-1.5">How to Use</h3>
                <p className="text-xs leading-relaxed text-ink/75">{product.usage_instructions}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 border-t border-beige-dark pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-3xl text-olive-deep">Customer Reviews</h2>
            <p className="mt-1 text-xs text-ink/60">Share your experience with this OliveCris ritual.</p>

            <form onSubmit={handleReviewSubmit} className="card-luxury mt-6 p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70 mb-1.5">Rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="input-luxury py-2.5"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Star{r > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70 mb-1.5">Headline</label>
                <input
                  type="text"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  placeholder="Silky texture & instant glow"
                  className="input-luxury py-2.5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70 mb-1.5">Your Review</label>
                <textarea
                  required
                  rows={3}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Tell us how this formulation feels on your skin or hair..."
                  className="input-luxury py-2.5"
                />
              </div>
              <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="card-luxury p-8 text-center text-sm text-ink/60">
                No reviews yet. Be the first to review this formulation.
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="card-luxury p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-gold">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-gold" />
                      ))}
                    </div>
                    <span className="text-[11px] text-ink/50">{formatDate(rev.created_at)}</span>
                  </div>
                  {rev.title && <h4 className="font-serif text-lg text-olive-deep mt-2">{rev.title}</h4>}
                  <p className="mt-1.5 text-xs leading-relaxed text-ink/80">{rev.comment}</p>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-ink/55">
                    <span className="font-semibold text-ink/75">{rev.author_name}</span>
                    {rev.is_verified_purchase === 1 && (
                      <span className="rounded-full bg-olive/10 px-2 py-0.5 text-[10px] font-semibold text-olive">
                        Verified Buyer
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
