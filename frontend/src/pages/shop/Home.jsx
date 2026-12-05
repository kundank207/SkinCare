import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Sparkles, Droplets, Star } from 'lucide-react';
import { api } from '../../api/client';
import ProductCard from '../../components/product/ProductCard';

const INGREDIENTS = [
  {
    name: 'Bio-Fermented Olive Squalane',
    origin: 'Tuscan Cold-Pressed Harvest',
    benefit: 'Mimics skin’s natural sebum to lock in weightless hydration and repair the lipid barrier.',
    icon: Droplets,
  },
  {
    name: 'Mediterranean Olive Leaf Polyphenols',
    origin: 'Antioxidant-Rich Botanical',
    benefit: 'Neutralizes urban oxidative stress, calms visible redness, and supports collagen vitality.',
    icon: Leaf,
  },
  {
    name: '1% Pure Bakuchiol & Peptides',
    origin: 'Gentle Plant Retinol Alternative',
    benefit: 'Visibly smooths fine lines and refines texture overnight without retinoid irritation.',
    icon: Sparkles,
  },
  {
    name: 'Dermatologically Tested Purity',
    origin: 'Zero Sulfates, Parabens & Silicones',
    benefit: 'Clinically formulated for sensitive Indian skin & humid climates.',
    icon: ShieldCheck,
  },
];

const TESTIMONIALS = [
  {
    quote: 'The Liquid Gold Olive Squalane Elixir completely transformed my dull skin in two weeks. It absorbs like silk with zero greasiness.',
    author: 'Ananya Sharma',
    location: 'Mumbai',
    product: 'Liquid Gold Olive Squalane Elixir',
  },
  {
    quote: 'Finally a luxury Indian brand that understands barrier repair. The Ceramide & Olive Butter Cream feels like cashmere.',
    author: 'Meera Nair',
    location: 'Bengaluru',
    product: 'Ceramide & Olive Butter Cream',
  },
  {
    quote: 'My frizz vanished after one use of the Golden Olive & Argan Hair Elixir. The subtle botanical scent is heavenly.',
    author: 'Rhea Kapoor',
    location: 'New Delhi',
    product: 'Golden Olive & Argan Gloss Elixir',
  },
];

export default function Home() {
  const [heroBanner, setHeroBanner] = useState(null);
  const [bestSellers, setBestSellers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [bannersRes, productsRes, catsRes] = await Promise.all([
          api.get('/banners'),
          api.get('/products?bestSeller=true&limit=4'),
          api.get('/categories'),
        ]);

        const heroes = (bannersRes.data.banners || []).filter((b) => b.placement === 'hero');
        if (heroes.length) setHeroBanner(heroes[0]);
        setBestSellers(productsRes.data.products || []);
        setCategories(catsRes.data.categories || []);
      } catch {
        // Storefront continues gracefully if API is unreachable during offline preview
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-beige/40">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-olive-deep">
              <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
              Single-Origin Botanical Luxury
            </span>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] text-olive-deep">
              {heroBanner?.title || 'Nature Meets Luxury'}
            </h1>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-ink/75">
              {heroBanner?.subtitle ||
                'Cold-pressed Mediterranean olive actives meet clinical dermatology. Discover luminous skincare and restorative haircare crafted for timeless radiance.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to={heroBanner?.cta_link || '/shop'} className="btn-primary">
                {heroBanner?.cta_text || 'Shop Collection'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/about" className="btn-outline">
                Our Botanical Story
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-beige-dark pt-6 max-w-md">
              <div>
                <p className="font-serif text-2xl font-semibold text-olive-deep">100%</p>
                <p className="text-[11px] uppercase tracking-wider text-ink/60">Cold-Pressed Actives</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-olive-deep">9</p>
                <p className="text-[11px] uppercase tracking-wider text-ink/60">Signature Rituals</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-olive-deep">0%</p>
                <p className="text-[11px] uppercase tracking-wider text-ink/60">Sulfates &amp; Parabens</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] border border-gold/30 bg-white shadow-luxury">
              <img
                src={heroBanner?.image_url || '/images/olivecris-collection-banner.jpg'}
                alt="OliveCris Complete Skincare & Hair Care Collection"
                className="w-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-ivory/90 p-3.5 backdrop-blur-md sm:left-6 sm:right-auto sm:max-w-xs">
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-dark font-semibold">Complete 9-Piece Ritual</p>
                <p className="font-serif text-lg text-olive-deep">OliveCris Skincare &amp; Hair Care</p>
                <Link to="/shop" className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-olive hover:underline">
                  Shop All 9 Formulations <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">Curated Rituals</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-olive-deep mt-2">Featured Collections</h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Link
            to="/shop?category=face-serum"
            className="group relative overflow-hidden rounded-3xl border border-beige-dark shadow-card"
          >
            <img
              src="/images/collection-skincare.jpg"
              alt="OliveCris Skincare Collection"
              className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-olive-deep/85 via-olive-deep/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-ivory">
              <p className="text-[10px] uppercase tracking-[0.22em] text-gold-light">Face Wash • Serums • Creams • SPF</p>
              <h3 className="font-serif text-3xl mt-1">The Luminous Skincare Ritual</h3>
              <span className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-gold-light group-hover:gap-3 transition-all">
                Explore Skincare <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/shop?category=hair-serum"
            className="group relative overflow-hidden rounded-3xl border border-beige-dark shadow-card"
          >
            <img
              src="/images/collection-haircare.jpg"
              alt="OliveCris Hair Care Collection"
              className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-olive-deep/85 via-olive-deep/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-ivory">
              <p className="text-[10px] uppercase tracking-[0.22em] text-gold-light">Shampoo • Conditioner • Hair Elixir</p>
              <h3 className="font-serif text-3xl mt-1">Botanical Hair Alchemy</h3>
              <span className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-gold-light group-hover:gap-3 transition-all">
                Explore Hair Care <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>

        {/* Category Pills */}
        {categories.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="rounded-full border border-beige-dark bg-white px-5 py-2 text-xs font-medium text-ink/80 hover:border-olive hover:bg-olive hover:text-ivory transition"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Best Sellers */}
      <section className="bg-beige/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">Most Coveted</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-olive-deep mt-1">OliveCris Best Sellers</h2>
            </div>
            <Link to="/shop" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-olive hover:text-gold-dark">
              View All Formulations <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-2xl bg-beige" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Brand Story */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[2rem] border border-beige-dark shadow-luxury">
              <img
                src="/images/about-story.jpg"
                alt="OliveCris Botanical Laboratory"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">Our Heritage</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-olive-deep leading-tight">
              Where Ancient Mediterranean Olive Groves Meet Modern Clinical Alchemy
            </h2>
            <p className="text-sm leading-relaxed text-ink/75">
              Every OliveCris bottle begins with first-press olive squalane and polyphenol-rich olive leaf hydrosol,
              harvested at peak potency and paired with dermatologist-backed actives like Vitamin C, Ceramides, and
              Bakuchiol.
            </p>
            <p className="text-sm leading-relaxed text-ink/75">
              We formulate in small, traceable batches—free from harsh sulfates, parabens, mineral oil, and synthetic
              dyes—so your daily ritual feels restorative, grounded, and unmistakably luxurious.
            </p>
            <div className="pt-2">
              <Link to="/about" className="btn-outline">
                Read Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Ingredients Section */}
      <section className="bg-olive-deep text-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold-light">Clinical Botanicals</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory mt-2">The Science of OliveCris</h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {INGREDIENTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="rounded-2xl border border-ivory/15 bg-ivory/5 p-6 backdrop-blur-xs hover:border-gold/50 transition"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-gold-light mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-gold-light">{item.origin}</p>
                  <h3 className="font-serif text-xl text-ivory mt-1">{item.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-ivory/75">{item.benefit}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">Verified Rituals</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-olive-deep mt-2">Loved by Our Community</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.author} className="card-luxury p-7 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-gold mb-4">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-4 w-4 fill-gold" />
                  ))}
                </div>
                <p className="font-serif text-lg italic leading-relaxed text-ink/90">“{t.quote}”</p>
              </div>
              <div className="mt-6 border-t border-beige-dark pt-4">
                <p className="text-xs font-semibold text-olive-deep">{t.author}</p>
                <p className="text-[11px] text-ink/55">
                  {t.location} • {t.product}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
