import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { formatPrice } from '../../utils/format';

export default function OrderSuccess() {
  const location = useLocation();
  const orderNumber = location.state?.orderNumber;
  const total = location.state?.total;

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="card-luxury p-10 space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-olive/10 text-olive">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-gold-dark font-semibold">Payment Verified</p>
        <h1 className="font-serif text-4xl text-olive-deep">Thank You for Your Order</h1>
        <p className="text-sm text-ink/70">
          Your OliveCris botanical ritual is confirmed and being prepared with care.
        </p>

        {orderNumber && (
          <div className="rounded-2xl bg-beige/50 p-4 text-sm space-y-1">
            <p className="text-ink/65">Order Reference</p>
            <p className="font-semibold text-olive-deep text-base">{orderNumber}</p>
            {total !== undefined && <p className="text-xs text-ink/60">Amount Paid: {formatPrice(total)}</p>}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link to={orderNumber ? `/track-order?orderNumber=${orderNumber}` : '/account'} className="btn-primary">
            Track Order <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/shop" className="btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
