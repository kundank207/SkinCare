import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X, ShieldCheck, LogOut } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop All', to: '/shop' },
  { label: 'Skincare', to: '/shop?category=face-serum' },
  { label: 'Hair Care', to: '/shop?category=hair-serum' },
  { label: 'About', to: '/about' },
  { label: 'Track Order', to: '/track-order' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
    setSearchOpen(false);
    setSearchTerm('');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      <div className="bg-olive-deep text-ivory text-[11px] tracking-[0.18em] uppercase py-2 px-4 text-center">
        <span>Complimentary Shipping Across India on Orders Above ₹1,499 &nbsp;•&nbsp; Nature Meets Luxury</span>
      </div>

      {/* Main Nav */}
      <div className="border-b border-beige-dark/80 bg-ivory/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-full p-2 text-olive-deep hover:bg-beige transition"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          <BrandLogo showTagline />

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-xs font-medium uppercase tracking-[0.16em] transition-colors hover:text-gold-dark ${
                    isActive ? 'text-olive font-semibold' : 'text-ink/80'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search products"
              className="rounded-full p-2 text-ink/80 hover:bg-beige hover:text-olive transition"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative rounded-full p-2 text-ink/80 hover:bg-beige hover:text-olive transition"
            >
              <Heart className="h-4.5 w-4.5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-ink">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping Bag"
              className="relative rounded-full p-2 text-ink/80 hover:bg-beige hover:text-olive transition"
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-olive text-[10px] font-bold text-ivory">
                  {itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="relative group">
                <Link
                  to={isAdmin ? '/admin' : '/account'}
                  className="inline-flex items-center gap-1.5 rounded-full border border-beige-dark bg-white px-3 py-1.5 text-xs font-medium text-olive-deep hover:border-olive transition"
                >
                  {isAdmin ? <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" /> : <User className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline max-w-[90px] truncate">{user?.name?.split(' ')[0]}</span>
                </Link>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 absolute right-0 mt-2 w-48 rounded-2xl border border-beige-dark bg-white p-2 shadow-luxury transition-all">
                  {isAdmin ? (
                    <Link
                      to="/admin"
                      className="block rounded-xl px-3 py-2 text-xs font-medium text-ink hover:bg-beige/60"
                    >
                      Admin Dashboard
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/account"
                        className="block rounded-xl px-3 py-2 text-xs font-medium text-ink hover:bg-beige/60"
                      >
                        My Account & Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        className="block rounded-xl px-3 py-2 text-xs font-medium text-ink hover:bg-beige/60"
                      >
                        Saved Wishlist
                      </Link>
                    </>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-olive/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-olive hover:bg-olive hover:text-ivory transition"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-beige-dark/60 bg-white px-4 py-3">
            <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl items-center gap-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search serums, olive cleansers, hair elixirs..."
                className="input-luxury py-2.5"
                autoFocus
              />
              <button type="submit" className="btn-primary py-2.5 px-5">
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-ink/50 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-ink/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex w-72 flex-col bg-ivory p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-beige-dark pb-4">
              <BrandLogo size="sm" />
              <button onClick={() => setMobileOpen(false)} className="p-1.5 text-ink/70">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6 flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-beige/70"
                >
                  {link.label}
                </Link>
              ))}
              <hr className="border-beige-dark my-2" />
              {isAuthenticated ? (
                <>
                  <Link
                    to={isAdmin ? '/admin' : '/account'}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-olive"
                  >
                    {isAdmin ? 'Admin Dashboard' : 'My Account'}
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileOpen(false);
                    }}
                    className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-700"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary text-center mt-2"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
