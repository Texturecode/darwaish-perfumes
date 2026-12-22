"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface Customer {
  name?: string;
  email?: string;
  phone?: string;
}

interface ShippingAddress {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  province?: string;
  postalCode?: string;
  country: string;
}

interface OrderItem {
  name: string;
  price: number;
  quantity: number;
}

interface OrderDetails {
  _id: string;
  orderNumber: string;
  customer?: Customer | null;
  guestEmail?: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  status: string;
  paymentStatus: string;
  paymentMethod?: string;
  notes?: string;
  createdAt: string;
}

function formatPrice(amount: number) {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

export default function AdminOrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrder() {
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
          credentials: "include",
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || "Failed to fetch order details");
        }

        setOrder(data.data);
      } catch (fetchError) {
        if (fetchError instanceof Error && fetchError.name === "AbortError") {
          return;
        }
        console.error("Failed to fetch order details:", fetchError);
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Failed to fetch order details"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchOrder();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <p className="text-smoke-light">Loading order details...</p>;
  }

  if (error || !order) {
    return (
      <div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-2 text-sm text-brass hover:text-brass-light transition-colors mb-6"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>
        <div
          role="alert"
          className="p-4 bg-red-900/20 border border-red-500/50 rounded text-red-300"
        >
          {error || "Order not found"}
        </div>
      </div>
    );
  }

  const customerName =
    order.customer?.name || order.shippingAddress.fullName || "Guest customer";
  const customerEmail = order.customer?.email || order.guestEmail;
  const addressLines = [
    order.shippingAddress.addressLine1,
    order.shippingAddress.addressLine2,
    [order.shippingAddress.city, order.shippingAddress.province].filter(Boolean).join(", "),
    order.shippingAddress.postalCode,
    order.shippingAddress.country,
  ].filter(Boolean);

  return (
    <div>
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-2 text-sm text-brass hover:text-brass-light transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Back to orders
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
        <div>
          <p className="eyebrow">Order Details</p>
          <h1 className="font-display text-3xl text-ivory mt-2">
            {order.orderNumber}
          </h1>
          <p className="text-sm text-smoke-light mt-2">
            Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <span className="px-3 py-1 bg-brass/10 text-brass border border-brass/20 rounded">
            {order.status}
          </span>
          <span className="px-3 py-1 bg-smoke/10 text-smoke-light border border-smoke/20 rounded">
            {order.paymentStatus}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <section className="bg-smoke/10 border border-smoke/30 rounded">
          <h2 className="px-6 py-4 border-b border-smoke/30 font-display text-xl text-ivory">
            Items
          </h2>
          <div className="divide-y divide-smoke/20">
            {order.items.map((item, index) => (
              <div
                key={`${item.name}-${index}`}
                className="px-6 py-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-ivory">{item.name}</p>
                  <p className="text-sm text-smoke-light mt-1">
                    {formatPrice(item.price)} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm text-ivory whitespace-nowrap">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
          <div className="border-t border-smoke/30 px-6 py-4 space-y-2 text-sm">
            <div className="flex justify-between text-smoke-light">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-smoke-light">
              <span>Shipping</span>
              <span>{formatPrice(order.shippingFee)}</span>
            </div>
            <div className="flex justify-between text-ivory font-semibold pt-2">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <section className="bg-smoke/10 border border-smoke/30 rounded p-6">
            <h2 className="font-display text-xl text-ivory mb-4">Customer</h2>
            <p className="text-sm text-ivory">{customerName}</p>
            {customerEmail && (
              <a
                href={`mailto:${customerEmail}`}
                className="block text-sm text-brass hover:text-brass-light mt-2 break-all"
              >
                {customerEmail}
              </a>
            )}
            {order.customer?.phone && (
              <a
                href={`tel:${order.customer.phone}`}
                className="block text-sm text-brass hover:text-brass-light mt-2"
              >
                {order.customer.phone}
              </a>
            )}
          </section>

          <section className="bg-smoke/10 border border-smoke/30 rounded p-6">
            <h2 className="font-display text-xl text-ivory mb-4">
              Shipping address
            </h2>
            <p className="text-sm text-smoke-light leading-relaxed">
              {addressLines.map((line, index) => (
                <span key={`${line}-${index}`} className="block">
                  {line}
                </span>
              ))}
              <span className="block mt-2">{order.shippingAddress.phone}</span>
            </p>
          </section>

          <section className="bg-smoke/10 border border-smoke/30 rounded p-6">
            <h2 className="font-display text-xl text-ivory mb-4">Payment</h2>
            <p className="text-sm text-smoke-light">
              Method: {order.paymentMethod || "Not specified"}
            </p>
            {order.notes && (
              <p className="text-sm text-smoke-light mt-3">
                Order note: {order.notes}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
