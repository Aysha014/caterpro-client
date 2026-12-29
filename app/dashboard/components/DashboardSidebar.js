
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const navigation = {
    customer: [
        { label: "Overview", href: "/dashboard", icon: "⌂" },
        { label: "Explore Packages", href: "/packages", icon: "◇" },
        { label: "My Bookings", href: "/dashboard/customer/bookings", icon: "▤" },
        { label: "Payment History", href: "/dashboard/customer/payments", icon: "৳" },
        { label: "My Profile", href: "/dashboard/customer/profile", icon: "♙" },
    ],

    manager: [
        { label: "Overview", href: "/dashboard", icon: "⌂" },
        { label: "My Packages", href: "/dashboard/manager/packages", icon: "◇" },
        { label: "Booking Requests", href: "/dashboard/manager/bookings", icon: "▤" },
        { label: "Events", href: "/dashboard/manager/events", icon: "▣" },
        { label: "Payments & Revenue", href: "/dashboard/manager/payments", icon: "৳" },
        { label: "Business Profile", href: "/dashboard/manager/profile", icon: "♙" },
    ],

    admin: [
    { label: "Overview", href: "/dashboard", icon: "⌂" },
    { label: "Managers", href: "/dashboard/admin/managers", icon: "♙" },
    {
        label: "Manager Applications",
        href: "/dashboard/admin/manager-applications",
        icon: "✓",
    },
    { label: "Customers", href: "/dashboard/admin/customers", icon: "♙" },
    { label: "All Packages", href: "/dashboard/admin/packages", icon: "◇" },
    { label: "Categories", href: "/dashboard/admin/categories", icon: "▦" },
    { label: "All Bookings", href: "/dashboard/admin/bookings", icon: "▤" },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: "৳" },
],
};

export default function DashboardSidebar({ role, user, onLogout }) {
    const pathname = usePathname();
    const router = useRouter();

    const links = navigation[role] || [];

    const displayName =
        user?.name || user?.email || "CaterPro User";

    const initials = displayName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");

    async function handleLogout() {
        // Use the parent logout handler when one is provided.
        if (typeof onLogout === "function") {
            await onLogout();
            return;
        }

        // Fallback for Admin pages without a parent logout handler.
        try {
            await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/auth/sign-out`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            sessionStorage.removeItem("caterpro_token");
            sessionStorage.removeItem("caterpro_user");

            router.replace("/login");
        }
    }

    return (
        <aside className="dashboard-sidebar">
            <Link href="/dashboard" className="dashboard-brand">
                Cater<span>Pro</span>
            </Link>

            <div className="dashboard-nav-label">
                WORKSPACE
            </div>

            <nav className="dashboard-navigation">
                {links.map((item) => {
                    const isOverview = item.href === "/dashboard";

                    const active = isOverview
                        ? pathname === "/dashboard"
                        : pathname === item.href ||
                          pathname.startsWith(`${item.href}/`);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={
                                active
                                    ? "dashboard-nav-link dashboard-nav-active"
                                    : "dashboard-nav-link"
                            }
                        >
                            <span className="dashboard-nav-icon">
                                {item.icon}
                            </span>

                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="dashboard-sidebar-bottom">
                <div className="dashboard-avatar">
                    {initials || "C"}
                </div>

                <div className="dashboard-user-info">
                    <strong>{displayName}</strong>
                    <span>{role}</span>
                </div>

                <button
                    type="button"
                    className="dashboard-logout"
                    onClick={handleLogout}
                    title="Logout"
                    aria-label="Logout"
                >
                    ↪
                </button>
            </div>
        </aside>
    );
}
