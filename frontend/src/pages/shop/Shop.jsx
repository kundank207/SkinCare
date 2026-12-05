import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../../api/client';
import ProductCard from '../../components/product/ProductCard';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'featured';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = Number(searchParams.get('page') || 1);

  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        if (searchQuery) params.set('search', searchQuery);
        if (sort) params.set('sort', sort);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        params.set('page', String(page));
        params.set('limit', '9');

        const { data } = await api.get(`/products?${params.toString()}`);
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [selectedCategory, searchQuery, sort, minPrice, maxPrice, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  };

  const clearFilters = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-beige-dark pb-8">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">OliveCris Apothecary</p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-4xl sm:text-5xl text-olive-deep">Shop All Formulations</h1>
            <p className="mt-2 text-sm text-ink/65">
              {pagination.total} luxury skincare &amp; haircare essentials crafted with Mediterranean olive actives.
            </p>
          </div>
          <form onSubmit={handleSearchSubmit} className="flex w-full max-w-sm items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search products or ingredients..."
                className="input-luxury pl-10 py-2.5"
              />
            </div>
            <button type="submit" className="btn-primary py-2.5 px-5">
              Go
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="card-luxury p-5 space-y-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-olive-deep">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
              </span>
              {(selectedCategory !== 'all' || searchQuery || minPrice || maxPrice) && (
                <button onClick={clearFilters} className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline">
                  <X className="h-3 w-3" /> Reset
                </button>
              )}
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-3">Categories</h3>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => updateParam('category', 'all')}
                  className={`rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                    selectedCategory === 'all' ? 'bg-olive text-ivory' : 'text-ink/80 hover:bg-beige/70'
                  }`}
                >
                  All Formulations
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => updateParam('category', cat.slug)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                      selectedCategory === cat.slug ? 'bg-olive text-ivory' : 'text-ink/80 hover:bg-beige/70'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="opacity-60">{cat.product_count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-3">Price Range (₹)</h3>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => updateParam('minPrice', e.target.value)}
                  className="input-luxury py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => updateParam('maxPrice', e.target.value)}
                  className="input-luxury py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-ink/60">
              Showing page <span className="font-semibold text-ink">{pagination.page}</span> of{' '}
              <span className="font-semibold text-ink">{pagination.totalPages}</span>
            </p>
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="rounded-full border border-beige-dark bg-white px-4 py-2 text-xs font-medium text-ink focus:border-olive focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-2xl bg-beige" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="card-luxury p-12 text-center">
              <p className="font-serif text-2xl text-olive-deep">No formulations match your filters</p>
              <p className="mt-2 text-xs text-ink/60">Try clearing your search or selecting another category.</p>
              <button onClick={clearFilters} className="btn-primary mt-6">
                View All Products
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  {Array.from({ length: pagination.totalPages }, (_, idx) => idx + 1).map((num) => (
                    <button
                      key={num}
                      onClick={() => updateParam('page', String(num))}
                      className={`h-9 w-9 rounded-full text-xs font-semibold transition ${
                        num === pagination.page
                          ? 'bg-olive text-ivory'
                          : 'border border-beige-dark bg-white text-ink hover:border-olive'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
