"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPakistanDateString } from "@/utils/date";

interface DashboardOrder {
  _id: string;
  orderNumber: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  customer?: {
    name?: string;
  } | null;
  shippingAddress: {
    fullName: string;
  };
}

interface OrderPagination {
  total: number;
  page: number;
  pages: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });
  const [slider, setSlider] = useState<{ _id?: string; src: string; alt: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingSlider, setSavingSlider] = useState(false);
  const [sliderMessage, setSliderMessage] = useState<string | null>(null);
  const [today, setToday] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [ordersPagination, setOrdersPagination] = useState<OrderPagination>({
    total: 0,
    page: 1,
    pages: 0,
  });

  useEffect(() => {
    const currentDate = getPakistanDateString();
    setToday(currentDate);
    setSelectedDate(currentDate);
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [dashboardRes, sliderRes] = await Promise.all([
          fetch("/api/dashboard"),
          fetch("/api/home-slider"),
        ]);

        const dashboardData = await dashboardRes.json();
        if (dashboardData.success) {
          setStats({
            totalProducts: dashboardData.data.totalProducts || 0,
            totalCategories: dashboardData.data.totalCategories || 0,
            totalOrders: dashboardData.data.totalOrders || 0,
            totalRevenue: dashboardData.data.recentOrders?.reduce(
              (sum: number, order: any) => sum + (order.total || 0),
              0
            ) || 0,
          });
        }

        const sliderData = await sliderRes.json();
        if (sliderData.success && Array.isArray(sliderData.data)) {
          setSlider(sliderData.data.map((item: any) => ({
            _id: item._id,
            src: item.src,
            alt: item.alt || "Homepage slider image",
          })));
        }
      } catch (err) {
        console.error("Failed to fetch stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  useEffect(() => {
    if (!selectedDate) return;

    const controller = new AbortController();
    const fetchOrders = async () => {
      setOrdersLoading(true);
      setOrdersError(null);
      setOrders([]);
      try {
        const params = new URLSearchParams({
          date: selectedDate,
          page: String(ordersPagination.page),
          limit: "20",
        });
        const response = await fetch(`/api/orders?${params.toString()}`, {
          credentials: "include",
          signal: controller.signal,
        });
        const data = await response.json();

        console.log({ data })
        if (!response.ok || !data.success) {
          throw new Error(
            `${data.error || "Failed to fetch orders"} (HTTP ${response.status})`
          );
        }

        setOrders(data.data);
        setOrdersPagination(data.pagination);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        console.error("Failed to fetch dashboard orders:", error);
        setOrdersError(
          error instanceof Error
            ? error.message
            : "Failed to fetch orders for this date."
        );
      } finally {
        if (!controller.signal.aborted) {
          setOrdersLoading(false);
        }
      }
    };

    fetchOrders();
    return () => controller.abort();
  }, [selectedDate, ordersPagination.page]);

  const handleSliderUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSavingSlider(true);
    setSliderMessage(null);

    try {
      const formData = new FormData();
      formData.append("images", file);

      const res = await fetch("/api/home-slider", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setSliderMessage(data.error || "Failed to upload slide");
        return;
      }

      const nextSlides = data.data.map((item: any) => ({
        _id: item._id,
        src: item.src,
        alt: item.alt || "Homepage slider image",
      }));

      setSlider((prev) => [...prev, ...nextSlides.filter(
        (nextSlide: any) => !prev.some((existing) => existing.src === nextSlide.src)
      )]);
      setSliderMessage("Slider image saved successfully.");
      event.target.value = "";
    } catch (error) {
      console.error(error);
      setSliderMessage("Something went wrong while uploading slider image.");
    } finally {
      setSavingSlider(false);
    }
  };

  const handleSliderReset = async () => {
    try {
      const res = await fetch("/api/home-slider", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setSliderMessage(data.error || "Failed to reset slides");
        return;
      }

      setSlider([]);
      setSliderMessage("Default slider restored.");
    } catch (error) {
      console.error(error);
      setSliderMessage("Failed to restore the default slider.");
    }
  };

  const handleSliderRemove = async (id?: string) => {
    if (!id) return;

    try {
      const res = await fetch(`/api/home-slider?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        setSliderMessage(data.error || "Failed to remove slider image");
        return;
      }

      const nextSlides = slider.filter((slide) => slide._id !== id);
      setSlider(nextSlides);
      setSliderMessage("Slider image removed.");
    } catch (error) {
      console.error(error);
      setSliderMessage("Failed to remove slider image.");
    }
  };

  if (loading) {
    return <div className="text-smoke-light">Loading dashboard...</div>;
  }

  return (
    <div>
      <h1 className="font-display text-3xl text-ivory mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-smoke/20 border border-smoke/40 rounded p-6">
          <p className="text-smoke-light text-sm uppercase tracking-wide mb-2">
            Total Products
          </p>
          <p className="font-display text-3xl text-brass">
            {stats.totalProducts}
          </p>
        </div>
        <div className="bg-smoke/20 border border-smoke/40 rounded p-6">
          <p className="text-smoke-light text-sm uppercase tracking-wide mb-2">
            Total Categories
          </p>
          <p className="font-display text-3xl text-brass">
            {stats.totalCategories}
          </p>
        </div>
        <div className="bg-smoke/20 border border-smoke/40 rounded p-6">
          <p className="text-smoke-light text-sm uppercase tracking-wide mb-2">
            Total Orders
          </p>
          <p className="font-display text-3xl text-brass">
            {stats.totalOrders}
          </p>
        </div>
        <div className="bg-smoke/20 border border-smoke/40 rounded p-6">
          <p className="text-smoke-light text-sm uppercase tracking-wide mb-2">
            Total Revenue
          </p>
          <p className="font-display text-3xl text-brass">
            Rs. {stats.totalRevenue.toLocaleString("en-PK")}
          </p>
        </div>
      </div>

      <section className="bg-smoke/20 border border-smoke/40 rounded p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl text-ivory">Orders by date</h2>
            {selectedDate && (
              <p className="text-sm text-smoke-light mt-1">
                {ordersPagination.total} order
                {ordersPagination.total === 1 ? "" : "s"}
                {selectedDate === today ? " today" : ` on ${selectedDate}`}
              </p>
            )}
          </div>
          <label className="flex flex-col gap-2 text-sm text-smoke-light">
            Select date
            <input
              type="date"
              value={selectedDate}
              max={today}
              onChange={(event) => {
                if (!event.target.value) return;
                setSelectedDate(event.target.value);
                setOrdersPagination({ total: 0, page: 1, pages: 0 });
              }}
              className="bg-ink-soft border border-brass/30 rounded px-3 py-2 text-ivory focus:outline-none focus:border-brass"
            />
          </label>
        </div>

        {ordersError && (
          <div
            role="alert"
            className="p-4 bg-red-900/20 border border-red-500/50 rounded text-red-300 mb-4"
          >
            {ordersError}
          </div>
        )}

        {ordersError ? null : ordersLoading ? (
          <p className="text-smoke-light">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="py-8 text-center text-smoke-light">
            No orders found for this date.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-smoke/40">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ivory">
                      Order #
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ivory">
                      Customer
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ivory">
                      Total
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ivory">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ivory">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-b border-smoke/20 hover:bg-smoke/10"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-brass hover:text-brass-light transition-colors"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-smoke-light">
                        {order.customer?.name ||
                          order.shippingAddress.fullName ||
                          "Guest customer"}
                      </td>
                      <td className="px-4 py-3 text-smoke-light">
                        Rs. {order.total.toLocaleString("en-PK")}
                      </td>
                      <td className="px-4 py-3 text-smoke-light">
                        {order.status}
                      </td>
                      <td className="px-4 py-3 text-smoke-light">
                        {new Date(order.createdAt).toLocaleTimeString("en-PK", {
                          timeZone: "Asia/Karachi",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {ordersPagination.pages > 1 && (
              <div className="flex items-center justify-between mt-4 text-sm">
                <span className="text-smoke-light">
                  Page {ordersPagination.page} of {ordersPagination.pages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={ordersPagination.page <= 1 || ordersLoading}
                    onClick={() =>
                      setOrdersPagination((current) => ({
                        ...current,
                        page: current.page - 1,
                      }))
                    }
                    className="px-3 py-2 border border-brass/30 text-ivory rounded enabled:hover:border-brass disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={
                      ordersPagination.page >= ordersPagination.pages ||
                      ordersLoading
                    }
                    onClick={() =>
                      setOrdersPagination((current) => ({
                        ...current,
                        page: current.page + 1,
                      }))
                    }
                    className="px-3 py-2 border border-brass/30 text-ivory rounded enabled:hover:border-brass disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <div className="bg-smoke/20 border border-smoke/40 rounded p-6 mb-8">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-xl text-ivory">Homepage Slider</h2>
          <button
            type="button"
            onClick={handleSliderReset}
            className="px-4 py-2 border border-brass/30 text-ivory rounded hover:border-brass hover:text-brass transition-colors"
          >
            Reset to default
          </button>
        </div>

        <label className="block w-full cursor-pointer rounded border border-dashed border-brass/30 bg-ink-soft p-4 text-sm text-smoke-light hover:border-brass hover:text-brass transition-colors">
          <span>{savingSlider ? "Uploading..." : "Upload slider image"}</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleSliderUpload} />
        </label>

        {slider.length ? (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            {slider.map((slide, index) => (
              <div key={`${slide.src}-${index}`} className="relative overflow-hidden rounded border border-smoke/30 bg-ink-soft">
                <img src={slide.src} alt={slide.alt} className="h-28 w-full object-cover" />
                {slide._id && (
                  <button
                    type="button"
                    onClick={() => handleSliderRemove(slide._id)}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-oxblood text-xs font-bold text-ivory hover:bg-red-600"
                    aria-label={`Remove slider image ${index + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-smoke-light">No custom slider data saved yet. The default slides will appear automatically.</p>
        )}

        {sliderMessage && (
          <p className="mt-4 text-sm text-brass">{sliderMessage}</p>
        )}
      </div>

      <div className="bg-smoke/20 border border-smoke/40 rounded p-6">
        <h2 className="font-display text-xl text-ivory mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/admin/products"
            className="p-4 bg-brass/10 border border-brass/30 rounded hover:bg-brass/20 transition-colors text-ivory"
          >
            Manage Products
          </a>
          <a
            href="/admin/categories"
            className="p-4 bg-brass/10 border border-brass/30 rounded hover:bg-brass/20 transition-colors text-ivory"
          >
            Manage Categories
          </a>
          <a
            href="/admin/orders"
            className="p-4 bg-brass/10 border border-brass/30 rounded hover:bg-brass/20 transition-colors text-ivory"
          >
            View Orders
          </a>
        </div>
      </div>
    </div>
  );
}
