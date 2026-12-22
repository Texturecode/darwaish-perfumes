"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPakistanDateString } from "@/utils/date";

interface Order {
  _id: string;
  orderNumber: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  customer?: {
    name?: string;
    email?: string;
  } | null;
  shippingAddress: {
    fullName: string;
  };
}

interface Pagination {
  total: number;
  page: number;
  pages: number;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [today, setToday] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [statusUpdateError, setStatusUpdateError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<Pagination>({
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
    if (!selectedDate) return;

    const controller = new AbortController();
    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      setOrders([]);
      try {
        const params = new URLSearchParams({
          date: selectedDate,
          page: String(pagination.page),
          limit: "20",
        });
        const response = await fetch(`/api/orders?${params.toString()}`, {
          credentials: "include",
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            `${data.error || "Failed to fetch orders"} (HTTP ${response.status})`
          );
        }

        setOrders(data.data);
        setPagination(data.pagination);
      } catch (fetchError) {
        if (fetchError instanceof Error && fetchError.name === "AbortError") {
          return;
        }
        console.error("Failed to fetch orders:", fetchError);
        setError(
          fetchError instanceof Error ? fetchError.message : "Failed to fetch orders"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();
    return () => controller.abort();
  }, [selectedDate, pagination.page]);

  const updateOrderStatus = async (
    orderId: string,
    status: "Processing" | "Delivered"
  ) => {
    setUpdatingOrderId(orderId);
    setStatusUpdateError(null);

    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to update order status");
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                status: data.data.status,
                paymentStatus: data.data.paymentStatus,
              }
            : order
        )
      );
    } catch (updateError) {
      console.error("Failed to update order status:", updateError);
      setStatusUpdateError(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update order status"
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <h1 className="font-display text-3xl text-ivory">Orders</h1>
        <label className="flex flex-col gap-2 text-sm text-smoke-light">
          Select date
          <input
            type="date"
            value={selectedDate}
            max={today}
            onChange={(event) => {
              if (!event.target.value) return;
              setSelectedDate(event.target.value);
              setPagination({ total: 0, page: 1, pages: 0 });
            }}
            className="bg-ink-soft border border-brass/30 rounded px-3 py-2 text-ivory focus:outline-none focus:border-brass"
          />
        </label>
      </div>

      {error && (
        <div className="p-4 bg-red-900/20 border border-red-500/50 rounded text-red-300 mb-6">
          {error}
        </div>
      )}
      {statusUpdateError && (
        <div
          role="alert"
          className="p-4 bg-red-900/20 border border-red-500/50 rounded text-red-300 mb-6"
        >
          {statusUpdateError}
        </div>
      )}

      {selectedDate && (
        <p className="text-smoke-light text-sm mb-4">
          {pagination.total} order{pagination.total === 1 ? "" : "s"}
          {selectedDate === today ? " today" : ` on ${selectedDate}`}
        </p>
      )}

      {loading ? (
        <div className="text-smoke-light">Loading orders...</div>
      ) : error ? null : orders.length === 0 ? (
        <div className="bg-smoke/20 border border-smoke/40 rounded p-8 text-center text-smoke-light">
          No orders found for this date.
        </div>
      ) : (
        <div className="bg-smoke/20 border border-smoke/40 rounded overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-smoke/40">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-ivory">
                  Order #
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-ivory">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-ivory">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-ivory">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-ivory">
                  Next Step
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-ivory">
                  Payment
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-ivory">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order._id}
                  className="border-b border-smoke/20 hover:bg-smoke/10"
                >
                  <td className="px-6 py-4">
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="text-brass hover:text-brass-light transition-colors"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="text-ivory hover:text-brass transition-colors"
                    >
                      {order.customer?.name ||
                        order.shippingAddress.fullName ||
                        "Guest customer"}
                    </Link>
                    {order.customer?.email && (
                      <p className="text-xs text-smoke-light mt-1">
                        {order.customer.email}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-smoke-light">
                    Rs. {order.total.toLocaleString("en-PK")}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-smoke-light">{order.status}</span>
                  </td>
                  <td className="px-6 py-4">
                    {(order.status === "Pending" ||
                      order.status === "Processing") && (
                      <button
                        type="button"
                        disabled={updatingOrderId !== null}
                        onClick={() =>
                          updateOrderStatus(
                            order._id,
                            order.status === "Pending"
                              ? "Processing"
                              : "Delivered"
                          )
                        }
                        className="whitespace-nowrap rounded border border-brass/30 px-3 py-2 text-xs text-brass transition-colors hover:border-brass hover:bg-brass/10 disabled:cursor-wait disabled:opacity-50"
                      >
                        {updatingOrderId === order._id
                          ? "Updating..."
                          : order.status === "Pending"
                            ? "Mark processing"
                            : "Mark delivered"}
                      </button>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-smoke-light">
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-smoke-light">
                    {new Date(order.createdAt).toLocaleDateString("en-PK", {
                      timeZone: "Asia/Karachi",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!error && pagination.pages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-smoke-light">
            Page {pagination.page} of {pagination.pages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() =>
                setPagination((current) => ({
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
              disabled={pagination.page >= pagination.pages || loading}
              onClick={() =>
                setPagination((current) => ({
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
    </div>
  );
}
