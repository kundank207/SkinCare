import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  FolderTree,
  Image,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Store,
  Users,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', end: true, icon: LayoutDashboard },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Banners', to: '/admin/banners', icon: Image },
  { label: 'Sales Reports', to: '/admin/reports', icon: BarChart3 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ivory">
      <aside className="w-full lg:w-64 shrink-0 bg-olive-deep text-ivory flex flex-col justify-between p-5">
        <div>
          <div className="pb-6 border-b border-ivory/10">
            <BrandLogo variant="light" size="sm" showTagline />
          </div>

          <nav className="mt-6 flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-medium transition ${
                      isActive ? 'bg-gold text-ink font-semibold' : 'text-ivory/80 hover:bg-ivory/10'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-6 border-t border-ivory/10 space-y-2">
          <p className="text-[11px] text-ivory/55 px-2 truncate">Signed in as {user?.email}</p>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-ivory/80 hover:bg-ivory/10"
          >
            <Store className="h-4 w-4" /> View Storefront
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-red-300 hover:bg-red-950/40"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
