import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

export default function OrderFailure() {
  const location = useLocation();
  const orderNumber = location.state?.orderNumber;
  const reason = location.state?.reason || 'The payment could not be verified or was cancelled.';

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="card-luxury p-10 space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-9 w-9" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-red-600 font-semibold">Payment Unsuccessful</p>
        <h1 className="font-serif text-4xl text-olive-deep">Payment Could Not Be Completed</h1>
        <p className="text-sm text-ink/70">{reason}</p>
        {orderNumber && (
          <p className="text-xs text-ink/55">Reference: {orderNumber} (No charge has been confirmed)</p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link to="/checkout" className="btn-primary">
            Retry Checkout
          </Link>
          <Link to="/cart" className="btn-outline">
            Return to Bag
          </Link>
        </div>
      </div>
    </div>
  );
}
