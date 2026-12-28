
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardSidebar from "../../components/DashboardSidebar";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const emptyMenuItem = {
    name: "",
    image: "",
    description: "",
    foodCategory: "Main Course",
};

const emptyPackage = {
    category: "",
    name: "",
    description: "",
    image: "",
    pricePerPerson: "",
    minGuests: "1",
    menuItems: [],
    additionalInfo: "",
};

const emptyProfile = {
    name: "",
    phone: "",
    businessName: "",
    businessDescription: "",
    businessAddress: "",
    businessImage: "",
    businessPhone: "",
};

const titles = {
    packages: "Manage Catering Packages",
    bookings: "Booking Requests",
    events: "Manage Events",
    payments: "Payment & Revenue",
    profile: "Business Profile",
};

const allowedTransitions = {
    Pending: ["Confirmed", "Rejected"],
    Confirmed: ["Preparation"],
    Preparation: ["In Progress"],
    "In Progress": ["Completed"],
};

export default function ManagerSectionPage() {
    const { section } = useParams();
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [packages, setPackages] = useState([]);
    const [categories, setCategories] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [payments, setPayments] = useState([]);

    const [form, setForm] = useState(emptyPackage);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const [profile, setProfile] = useState(emptyProfile);
    const [savingProfile, setSavingProfile] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updatingBooking, setUpdatingBooking] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // API request helper
    const request = useCallback(async (path, options = {}) => {
        const token = sessionStorage.getItem("caterpro_token");

        const response = await fetch(`${API}${path}`, {
            ...options,
            headers: {
                Authorization: `Bearer ${token}`,
                ...(options.body
                    ? { "Content-Type": "application/json" }
                    : {}),
                ...options.headers,
            },
            credentials: "include",
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Request failed.");
        }

        return result;
    }, []);

    // Load manager packages and categories
    const loadPackages = useCallback(async () => {
        const [packageResult, categoryResult] = await Promise.allSettled([
            request("/api/packages/my-packages"),
            request("/api/categories"),
        ]);

        const errors = [];

        if (categoryResult.status === "fulfilled") {
            setCategories(
                (categoryResult.value.data || []).filter(
                    (category) => category.isActive !== false
                )
            );
        } else {
            errors.push(`Categories: ${categoryResult.reason.message}`);
        }

        if (packageResult.status === "fulfilled") {
            setPackages(packageResult.value.data || []);
        } else {
            errors.push(`Packages: ${packageResult.reason.message}`);
        }

        if (errors.length) {
            throw new Error(errors.join(" | "));
        }
    }, [request]);

    // Load manager bookings
    const loadBookings = useCallback(async () => {
        const result = await request("/api/bookings/manager");
        setBookings(result.data || []);
    }, [request]);

    // Load manager payments
    const loadPayments = useCallback(async () => {
        const result = await request("/api/payments/manager");
        setPayments(result.data || []);
    }, [request]);

    // Load manager profile
    const loadProfile = useCallback(async () => {
        const result = await request("/api/profile/me");

        setProfile({
            ...emptyProfile,
            ...(result.data || {}),
            name: result.data?.name || "",
            phone: result.data?.phone || "",
        });
    }, [request]);

    // Initialize page
    useEffect(() => {
        let cancelled = false;

        async function initialize() {
            setLoading(true);
            setError("");

            const token = sessionStorage.getItem("caterpro_token");
            const savedUser = sessionStorage.getItem("caterpro_user");

            if (!token) {
                router.push("/login");
                return;
            }

            try {
                const currentUser = savedUser
                    ? JSON.parse(savedUser)
                    : {};

                if (currentUser.role !== "manager") {
                    router.replace("/dashboard");
                    return;
                }

                if (cancelled) return;

                setUser(currentUser);

                if (section === "packages") {
                    await loadPackages();
                }

                if (section === "bookings" || section === "events") {
                    await loadBookings();
                }

                if (section === "payments") {
                    await Promise.all([
                        loadPayments(),
                        loadBookings(),
                    ]);
                }

                if (section === "profile") {
                    await loadProfile();
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        initialize();

        return () => {
            cancelled = true;
        };
    }, [
        section,
        router,
        loadPackages,
        loadBookings,
        loadPayments,
        loadProfile,
    ]);

    // Package form functions
    function updateField(field, value) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    function addMenuItem() {
        setForm((previous) => ({
            ...previous,
            menuItems: [
                ...previous.menuItems,
                { ...emptyMenuItem },
            ],
        }));
    }

    function updateMenuItem(index, field, value) {
        setForm((previous) => ({
            ...previous,
            menuItems: previous.menuItems.map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, [field]: value }
                    : item
            ),
        }));
    }

    function removeMenuItem(index) {
        setForm((previous) => ({
            ...previous,
            menuItems: previous.menuItems.filter(
                (_, itemIndex) => itemIndex !== index
            ),
        }));
    }

    function startCreate() {
        setEditingId(null);
        setForm({
            ...emptyPackage,
            menuItems: [],
        });
        setError("");
        setSuccess("");
        setShowForm(true);
    }

    function startEdit(pkg) {
        setEditingId(pkg._id);

        setForm({
            category: pkg.category?._id || pkg.category || "",
            name: pkg.name || "",
            description: pkg.description || "",
            image: pkg.image || "",
            pricePerPerson: String(pkg.pricePerPerson ?? ""),
            minGuests: String(pkg.minGuests ?? 1),
            menuItems: (pkg.menuItems || []).map((item) => ({
                name: item.name || "",
                image: item.image || "",
                description: item.description || "",
                foodCategory: item.foodCategory || "Main Course",
            })),
            additionalInfo: pkg.additionalInfo || "",
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    }

    function cancelForm() {
        setShowForm(false);
        setEditingId(null);
        setForm({
            ...emptyPackage,
            menuItems: [],
        });
        setError("");
    }

    // Create or update package
    async function savePackage(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!form.category) {
            setError("Please select a package category.");
            return;
        }

        if (
            !form.name.trim() ||
            !form.description.trim() ||
            !form.image.trim()
        ) {
            setError(
                "Please complete the package name, description and image URL."
            );
            return;
        }

        if (
            !Number.isFinite(Number(form.pricePerPerson)) ||
            Number(form.pricePerPerson) < 0
        ) {
            setError("Enter a valid price per person.");
            return;
        }

        if (
            !Number.isInteger(Number(form.minGuests)) ||
            Number(form.minGuests) < 1
        ) {
            setError("Minimum guests must be a positive whole number.");
            return;
        }

        for (const item of form.menuItems) {
            if (!item.name.trim()) {
                setError("Every menu item must have a name.");
                return;
            }
        }

        const payload = {
            ...form,
            name: form.name.trim(),
            description: form.description.trim(),
            image: form.image.trim(),
            pricePerPerson: Number(form.pricePerPerson),
            minGuests: Number(form.minGuests),
            additionalInfo: form.additionalInfo.trim(),
            menuItems: form.menuItems.map((item) => ({
                ...item,
                name: item.name.trim(),
                image: item.image.trim(),
                description: item.description.trim(),
            })),
        };

        try {
            setSaving(true);

            if (editingId) {
                await request(`/api/packages/${editingId}`, {
                    method: "PATCH",
                    body: JSON.stringify(payload),
                });

                setSuccess("Package updated successfully.");
            } else {
                await request("/api/packages", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });

                setSuccess("Package created successfully.");
            }

            setShowForm(false);
            setEditingId(null);
            setForm({
                ...emptyPackage,
                menuItems: [],
            });

            await loadPackages();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    // Deactivate package
    async function deactivatePackage(pkg) {
        const confirmed = window.confirm(
            `Deactivate "${pkg.name}"? Existing booking records will be preserved.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await request(`/api/packages/${pkg._id}`, {
                method: "DELETE",
            });

            setSuccess("Package deactivated successfully.");
            await loadPackages();
        } catch (err) {
            setError(err.message);
        }
    }

    // Update booking or event progress
    async function updateBookingStatus(booking, status) {
        const confirmed = window.confirm(
            `Change booking status to "${status}"?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");
        setUpdatingBooking(booking._id);

        try {
            await request(`/api/bookings/${booking._id}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status }),
            });

            setSuccess(`Booking status updated to ${status}.`);
            await loadBookings();
        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingBooking(null);
        }
    }

    // Refresh payments and bookings
    async function refreshPayments() {
        setError("");

        try {
            await Promise.all([
                loadPayments(),
                loadBookings(),
            ]);
        } catch (err) {
            setError(err.message);
        }
    }

    // Update profile form fields
    function updateProfileField(field, value) {
        setProfile((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    // Save manager profile
    async function saveProfile(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!profile.name.trim()) {
            setError("Personal name is required.");
            return;
        }

        if (!profile.businessName.trim()) {
            setError("Business name is required.");
            return;
        }

        if (
            profile.businessImage.trim() &&
            !/^https?:\/\/.+/i.test(profile.businessImage.trim())
        ) {
            setError("Please enter a valid business image URL.");
            return;
        }

        try {
            setSavingProfile(true);

            const payload = {
                name: profile.name.trim(),
                phone: profile.phone.trim(),
                businessName: profile.businessName.trim(),
                businessDescription: profile.businessDescription.trim(),
                businessAddress: profile.businessAddress.trim(),
                businessPhone: profile.businessPhone.trim(),
                businessImage: profile.businessImage.trim(),
            };

            const result = await request("/api/profile/me", {
                method: "PATCH",
                body: JSON.stringify(payload),
            });

            setProfile({
                ...emptyProfile,
                ...(result.data || {}),
            });

            // Keep the sidebar's user information synchronized.
            const savedUser = sessionStorage.getItem("caterpro_user");

            if (savedUser) {
                const currentUser = JSON.parse(savedUser);

                sessionStorage.setItem(
                    "caterpro_user",
                    JSON.stringify({
                        ...currentUser,
                        name: result.data?.name || payload.name,
                        phone: result.data?.phone || payload.phone,
                    })
                );

                setUser((previous) => ({
                    ...previous,
                    name: result.data?.name || payload.name,
                }));
            }

            setSuccess("Business profile updated successfully.");
        } catch (err) {
            setError(err.message);
        } finally {
            setSavingProfile(false);
        }
    }

    // Refresh profile
    async function refreshProfile() {
        setError("");
        setSuccess("");

        try {
            await loadProfile();
            setSuccess("Profile information refreshed.");
        } catch (err) {
            setError(err.message);
        }
    }

    // Logout
    function logout() {
        sessionStorage.removeItem("caterpro_token");
        sessionStorage.removeItem("caterpro_user");

        window.dispatchEvent(
            new Event("caterpro-auth-change")
        );

        router.push("/login");
    }

    // Formatting helpers
    function money(amount) {
        return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
    }

    function formatDate(date) {
        if (!date) return "Not specified";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not specified";
        }

        return parsedDate.toLocaleDateString("en-BD", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    }

    function getSnapshot(booking) {
        return booking.packageSnapshot || booking.package || {};
    }

    // Booking statistics
    const pendingBookings = bookings.filter(
        (booking) => booking.status === "Pending"
    );

    const confirmedBookings = bookings.filter(
        (booking) => booking.status === "Confirmed"
    );

    const completedBookings = bookings.filter(
        (booking) => booking.status === "Completed"
    );

    // Events include confirmed, preparation, ongoing and completed bookings
    const managerEvents = bookings.filter((booking) =>
        [
            "Confirmed",
            "Preparation",
            "In Progress",
            "Completed",
        ].includes(booking.status)
    );

    // Payment statistics
    const paidPayments = payments.filter(
        (payment) => payment.status === "Paid"
    );

    const totalRevenueReceived = paidPayments.reduce(
        (total, payment) =>
            total + Number(payment.amount || 0),
        0
    );

    const successfulTransactions = paidPayments.length;

    const pendingPayments = payments.filter(
        (payment) => payment.status === "Pending"
    ).length;

    const paidBookingIds = new Set(
        paidPayments.map((payment) =>
            String(
                payment.booking?._id || payment.booking || ""
            )
        )
    );

    const completedAwaitingPayment = bookings.filter(
        (booking) =>
            booking.status === "Completed" &&
            !paidBookingIds.has(String(booking._id))
    ).length;

    const preparationEvents = managerEvents.filter(
        (booking) => booking.status === "Preparation"
    );

    const ongoingEvents = managerEvents.filter(
        (booking) => booking.status === "In Progress"
    );

    if (!titles[section]) {
        return null;
    }

    return (
        <div className="dashboard-page">
            <DashboardSidebar
                role="manager"
                user={user}
                onLogout={logout}
            />

            <main className="dashboard-content">
                <header className="dashboard-header">
                    <div>
                        <p>Manager Workspace</p>
                        <h1>{titles[section]}</h1>
                    </div>

                    {section === "packages" && (
                        <div className="dashboard-header-actions">
                            <button
                                type="button"
                                className="dashboard-primary-link"
                                onClick={startCreate}
                            >
                                + Add New Package
                            </button>
                        </div>
                    )}
                </header>

                {error && (
                    <div className="dashboard-alert">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="dashboard-notice">
                        {success}
                    </div>
                )}

                {loading ? (
                    <div className="dashboard-loading">
                        Loading {section}...
                    </div>
                ) : section === "bookings" ? (
                    // BOOKING REQUESTS SECTION
                    <>
                        <section className="dashboard-stats manager-package-stats">
                            <div className="dashboard-stat">
                                <span>TOTAL BOOKING REQUESTS</span>
                                <strong>{bookings.length}</strong>
                                <small>All your bookings</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>PENDING REQUESTS</span>
                                <strong>{pendingBookings.length}</strong>
                                <small>Awaiting your decision</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>CONFIRMED BOOKINGS</span>
                                <strong>{confirmedBookings.length}</strong>
                                <small>Accepted requests</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>COMPLETED EVENTS</span>
                                <strong>{completedBookings.length}</strong>
                                <small>Successfully delivered</small>
                            </div>
                        </section>

                        <section className="dashboard-bookings">
                            <div className="dashboard-section-heading">
                                <div>
                                    <span className="dashboard-eyebrow">
                                        CUSTOMER RESERVATIONS
                                    </span>
                                    <h2>All Booking Requests</h2>
                                </div>

                                <button
                                    type="button"
                                    className="dashboard-refresh"
                                    onClick={async () => {
                                        try {
                                            setError("");
                                            await loadBookings();
                                        } catch (err) {
                                            setError(err.message);
                                        }
                                    }}
                                >
                                    Refresh
                                </button>
                            </div>

                            {bookings.length === 0 ? (
                                <div className="dashboard-empty">
                                    <h3>No booking requests yet</h3>
                                    <p>
                                        Customer booking requests will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="manager-booking-list">
                                    {bookings.map((booking) => {
                                        const snapshot = getSnapshot(booking);
                                        const transitions =
                                            allowedTransitions[booking.status] || [];

                                        return (
                                            <article
                                                className="manager-booking-card"
                                                key={booking._id}
                                            >
                                                <div className="manager-booking-heading">
                                                    <div>
                                                        <span className="dashboard-eyebrow">
                                                            {booking.eventType || "Catering Event"}
                                                        </span>
                                                        <h3>
                                                            {booking.customerName || "Customer"}
                                                        </h3>
                                                    </div>

                                                    <span
                                                        className={`booking-status status-${(
                                                            booking.status || "pending"
                                                        ).toLowerCase().replaceAll(" ", "-")}`}
                                                    >
                                                        {booking.status}
                                                    </span>
                                                </div>

                                                <div className="manager-booking-details">
                                                    <div>
                                                        <span>EMAIL</span>
                                                        <strong>
                                                            {booking.customerEmail || "Not provided"}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>PHONE</span>
                                                        <strong>
                                                            {booking.customerPhone || "Not provided"}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>EVENT DATE</span>
                                                        <strong>{formatDate(booking.eventDate)}</strong>
                                                    </div>

                                                    <div>
                                                        <span>GUEST COUNT</span>
                                                        <strong>{booking.guestCount || 0}</strong>
                                                    </div>

                                                    <div className="manager-booking-full">
                                                        <span>EVENT LOCATION</span>
                                                        <strong>
                                                            {booking.eventLocation || "Not provided"}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>PRICE PER PERSON</span>
                                                        <strong>{money(booking.pricePerPerson)}</strong>
                                                    </div>

                                                    <div>
                                                        <span>TOTAL AMOUNT</span>
                                                        <strong>{money(booking.totalAmount)}</strong>
                                                    </div>
                                                </div>

                                                <div className="manager-booking-package">
                                                    <div className="manager-booking-package-image">
                                                        {snapshot.image ? (
                                                            <img
                                                                src={snapshot.image}
                                                                alt={snapshot.name || "Package"}
                                                            />
                                                        ) : (
                                                            <span>No image</span>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <span className="dashboard-eyebrow">
                                                            SELECTED CATERING PACKAGE
                                                        </span>
                                                        <h4>
                                                            {snapshot.name || "Package details unavailable"}
                                                        </h4>
                                                        <p>
                                                            Original price: {money(snapshot.pricePerPerson)} per person
                                                        </p>
                                                    </div>
                                                </div>

                                                {snapshot.menuItems?.length > 0 && (
                                                    <div className="manager-booking-menu">
                                                        <strong>Included Menu Items</strong>
                                                        <div>
                                                            {snapshot.menuItems.map((item, index) => (
                                                                <span key={item._id || index}>
                                                                    {item.name}
                                                                    {item.foodCategory
                                                                        ? ` · ${item.foodCategory}`
                                                                        : ""}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {booking.specialInstructions && (
                                                    <div className="manager-booking-instructions">
                                                        <strong>Special Instructions</strong>
                                                        <p>{booking.specialInstructions}</p>
                                                    </div>
                                                )}

                                                <div className="manager-booking-footer">
                                                    <small>
                                                        Booking submitted: {formatDate(booking.createdAt)}
                                                    </small>

                                                    {transitions.length > 0 && (
                                                        <div className="manager-booking-actions">
                                                            {transitions.map((status) => (
                                                                <button
                                                                    key={status}
                                                                    type="button"
                                                                    className={
                                                                        status === "Rejected"
                                                                            ? "dashboard-cancel"
                                                                            : "dashboard-primary-link"
                                                                    }
                                                                    disabled={updatingBooking === booking._id}
                                                                    onClick={() =>
                                                                        updateBookingStatus(booking, status)
                                                                    }
                                                                >
                                                                    {updatingBooking === booking._id
                                                                        ? "Updating..."
                                                                        : status === "Confirmed"
                                                                            ? "Accept Booking"
                                                                            : status === "Rejected"
                                                                                ? "Reject Booking"
                                                                                : `Move to ${status}`}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    </>
                ) : section === "events" ? (
                    // MANAGER EVENTS SECTION
                    <>
                        <section className="dashboard-stats manager-package-stats">
                            <div className="dashboard-stat">
                                <span>CONFIRMED EVENTS</span>
                                <strong>{confirmedBookings.length}</strong>
                                <small>Ready for preparation</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>PREPARATION</span>
                                <strong>{preparationEvents.length}</strong>
                                <small>Currently being prepared</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>IN PROGRESS</span>
                                <strong>{ongoingEvents.length}</strong>
                                <small>Events being delivered</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>COMPLETED EVENTS</span>
                                <strong>{completedBookings.length}</strong>
                                <small>Successfully delivered</small>
                            </div>
                        </section>

                        <section className="dashboard-bookings">
                            <div className="dashboard-section-heading">
                                <div>
                                    <span className="dashboard-eyebrow">
                                        EVENT MANAGEMENT
                                    </span>
                                    <h2>Confirmed Catering Events</h2>
                                </div>

                                <button
                                    type="button"
                                    className="dashboard-refresh"
                                    onClick={async () => {
                                        try {
                                            setError("");
                                            await loadBookings();
                                        } catch (err) {
                                            setError(err.message);
                                        }
                                    }}
                                >
                                    Refresh
                                </button>
                            </div>

                            {managerEvents.length === 0 ? (
                                <div className="dashboard-empty">
                                    <h3>No confirmed events yet</h3>
                                    <p>
                                        Events will appear here after you accept customer booking requests.
                                    </p>
                                </div>
                            ) : (
                                <div className="manager-booking-list">
                                    {managerEvents.map((booking) => {
                                        const snapshot = getSnapshot(booking);
                                        const transitions =
                                            allowedTransitions[booking.status] || [];

                                        return (
                                            <article
                                                className="manager-booking-card"
                                                key={booking._id}
                                            >
                                                <div className="manager-booking-heading">
                                                    <div>
                                                        <span className="dashboard-eyebrow">
                                                            {booking.eventType || "Catering Event"}
                                                        </span>
                                                        <h3>
                                                            {booking.customerName || "Customer"}
                                                        </h3>
                                                    </div>

                                                    <span
                                                        className={`booking-status status-${(
                                                            booking.status || "confirmed"
                                                        ).toLowerCase().replaceAll(" ", "-")}`}
                                                    >
                                                        {booking.status}
                                                    </span>
                                                </div>

                                                <div className="manager-booking-details">
                                                    <div>
                                                        <span>CUSTOMER EMAIL</span>
                                                        <strong>
                                                            {booking.customerEmail || "Not provided"}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>CUSTOMER PHONE</span>
                                                        <strong>
                                                            {booking.customerPhone || "Not provided"}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>EVENT DATE</span>
                                                        <strong>{formatDate(booking.eventDate)}</strong>
                                                    </div>

                                                    <div>
                                                        <span>GUEST COUNT</span>
                                                        <strong>{booking.guestCount || 0}</strong>
                                                    </div>

                                                    <div className="manager-booking-full">
                                                        <span>EVENT LOCATION</span>
                                                        <strong>
                                                            {booking.eventLocation || "Not provided"}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>PRICE PER PERSON</span>
                                                        <strong>{money(booking.pricePerPerson)}</strong>
                                                    </div>

                                                    <div>
                                                        <span>TOTAL AMOUNT</span>
                                                        <strong>{money(booking.totalAmount)}</strong>
                                                    </div>
                                                </div>

                                                <div className="manager-booking-package">
                                                    <div className="manager-booking-package-image">
                                                        {snapshot.image ? (
                                                            <img
                                                                src={snapshot.image}
                                                                alt={snapshot.name || "Package"}
                                                            />
                                                        ) : (
                                                            <span>No image</span>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <span className="dashboard-eyebrow">
                                                            SELECTED PACKAGE
                                                        </span>
                                                        <h4>
                                                            {snapshot.name || "Package details unavailable"}
                                                        </h4>
                                                        <p>
                                                            {money(snapshot.pricePerPerson)} per person
                                                        </p>
                                                    </div>
                                                </div>

                                                {snapshot.menuItems?.length > 0 && (
                                                    <div className="manager-booking-menu">
                                                        <strong>Included Menu Items</strong>
                                                        <div>
                                                            {snapshot.menuItems.map((item, index) => (
                                                                <span key={item._id || index}>
                                                                    {item.name}
                                                                    {item.foodCategory
                                                                        ? ` · ${item.foodCategory}`
                                                                        : ""}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {booking.specialInstructions && (
                                                    <div className="manager-booking-instructions">
                                                        <strong>Special Instructions</strong>
                                                        <p>{booking.specialInstructions}</p>
                                                    </div>
                                                )}

                                                <div className="manager-booking-footer">
                                                    <small>
                                                        Booking submitted: {formatDate(booking.createdAt)}
                                                    </small>

                                                    <div className="manager-booking-actions">
                                                        {transitions.length > 0 ? (
                                                            transitions.map((status) => (
                                                                <button
                                                                    key={status}
                                                                    type="button"
                                                                    className="dashboard-primary-link"
                                                                    disabled={updatingBooking === booking._id}
                                                                    onClick={() =>
                                                                        updateBookingStatus(booking, status)
                                                                    }
                                                                >
                                                                    {updatingBooking === booking._id
                                                                        ? "Updating..."
                                                                        : status === "Completed"
                                                                            ? "Mark as Completed"
                                                                            : `Move to ${status}`}
                                                                </button>
                                                            ))
                                                        ) : (
                                                            <span className="booking-status status-completed">
                                                                Event Completed
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    </>
                ) : section === "packages" ? (
                    // PACKAGE MANAGEMENT SECTION
                    <>
                        <section className="dashboard-stats manager-package-stats">
                            <div className="dashboard-stat">
                                <span>TOTAL PACKAGES</span>
                                <strong>{packages.length}</strong>
                                <small>All your packages</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>ACTIVE PACKAGES</span>
                                <strong>
                                    {packages.filter((pkg) => pkg.isActive !== false).length}
                                </strong>
                                <small>Visible to customers</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>INACTIVE PACKAGES</span>
                                <strong>
                                    {packages.filter((pkg) => pkg.isActive === false).length}
                                </strong>
                                <small>Deactivated packages</small>
                            </div>
                        </section>

                        {showForm && (
                            <section className="dashboard-bookings manager-package-form">
                                <div className="dashboard-section-heading">
                                    <div>
                                        <span className="dashboard-eyebrow">
                                            PACKAGE INFORMATION
                                        </span>
                                        <h2>
                                            {editingId
                                                ? "Edit Catering Package"
                                                : "Create Catering Package"}
                                        </h2>
                                    </div>
                                </div>

                                <form onSubmit={savePackage}>
                                    <div className="manager-form-grid">
                                        <label>
                                            Package Name *
                                            <input
                                                value={form.name}
                                                onChange={(e) => updateField("name", e.target.value)}
                                                placeholder="e.g. Premium Wedding Package"
                                                required
                                            />
                                        </label>

                                        <label>
                                            Category *
                                            <select
                                                value={form.category}
                                                onChange={(e) => updateField("category", e.target.value)}
                                                required
                                            >
                                                <option value="">Select category</option>
                                                {categories.map((category) => (
                                                    <option key={category._id} value={category._id}>
                                                        {category.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <label className="manager-form-full">
                                            Description *
                                            <textarea
                                                value={form.description}
                                                onChange={(e) =>
                                                    updateField("description", e.target.value)
                                                }
                                                rows={3}
                                                placeholder="Describe your catering package"
                                                required
                                            />
                                        </label>

                                        <label className="manager-form-full">
                                            Package Image URL *
                                            <input
                                                type="url"
                                                value={form.image}
                                                onChange={(e) => updateField("image", e.target.value)}
                                                placeholder="https://example.com/package-image.jpg"
                                                required
                                            />
                                        </label>

                                        <label>
                                            Price Per Person (৳) *
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={form.pricePerPerson}
                                                onChange={(e) =>
                                                    updateField("pricePerPerson", e.target.value)
                                                }
                                                required
                                            />
                                        </label>

                                        <label>
                                            Minimum Guests *
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                value={form.minGuests}
                                                onChange={(e) =>
                                                    updateField("minGuests", e.target.value)
                                                }
                                                required
                                            />
                                        </label>
                                    </div>

                                    <div className="manager-menu-heading">
                                        <div>
                                            <h3>Included Menu Items</h3>
                                            <p>Add the dishes included in this package.</p>
                                        </div>

                                        <button
                                            type="button"
                                            className="dashboard-refresh"
                                            onClick={addMenuItem}
                                        >
                                            + Add Menu Item
                                        </button>
                                    </div>

                                    {form.menuItems.length === 0 ? (
                                        <div className="dashboard-empty manager-menu-empty">
                                            No menu items added yet.
                                        </div>
                                    ) : (
                                        <div className="manager-menu-list">
                                            {form.menuItems.map((item, index) => (
                                                <div className="manager-menu-item" key={index}>
                                                    <div className="manager-menu-item-heading">
                                                        <strong>Menu Item {index + 1}</strong>
                                                        <button
                                                            type="button"
                                                            className="dashboard-cancel"
                                                            onClick={() => removeMenuItem(index)}
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>

                                                    <div className="manager-form-grid">
                                                        <label>
                                                            Item Name *
                                                            <input
                                                                value={item.name}
                                                                onChange={(e) =>
                                                                    updateMenuItem(index, "name", e.target.value)
                                                                }
                                                                placeholder="e.g. Chicken Roast"
                                                                required
                                                            />
                                                        </label>

                                                        <label>
                                                            Food Category *
                                                            <select
                                                                value={item.foodCategory}
                                                                onChange={(e) =>
                                                                    updateMenuItem(
                                                                        index,
                                                                        "foodCategory",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            >
                                                                <option>Main Course</option>
                                                                <option>Appetizer</option>
                                                                <option>Dessert</option>
                                                                <option>Beverage</option>
                                                            </select>
                                                        </label>

                                                        <label className="manager-form-full">
                                                            Item Image URL
                                                            <input
                                                                type="url"
                                                                value={item.image}
                                                                onChange={(e) =>
                                                                    updateMenuItem(index, "image", e.target.value)
                                                                }
                                                                placeholder="https://example.com/dish.jpg"
                                                            />
                                                        </label>

                                                        <label className="manager-form-full">
                                                            Short Description
                                                            <textarea
                                                                rows={2}
                                                                value={item.description}
                                                                onChange={(e) =>
                                                                    updateMenuItem(
                                                                        index,
                                                                        "description",
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Describe this dish"
                                                            />
                                                        </label>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <label className="manager-additional-info">
                                        Additional Information
                                        <textarea
                                            rows={3}
                                            value={form.additionalInfo}
                                            onChange={(e) =>
                                                updateField("additionalInfo", e.target.value)
                                            }
                                            placeholder="Extra package details, terms or notes"
                                        />
                                    </label>

                                    <div className="manager-form-actions">
                                        <button
                                            type="button"
                                            className="dashboard-refresh"
                                            onClick={cancelForm}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="dashboard-primary-link"
                                            disabled={saving}
                                        >
                                            {saving
                                                ? "Saving..."
                                                : editingId
                                                    ? "Save Changes"
                                                    : "Create Package"}
                                        </button>
                                    </div>
                                </form>
                            </section>
                        )}

                        <section className="dashboard-bookings">
                            <div className="dashboard-section-heading">
                                <div>
                                    <span className="dashboard-eyebrow">
                                        YOUR CATERING CATALOGUE
                                    </span>
                                    <h2>All Catering Packages</h2>
                                </div>

                                <button
                                    type="button"
                                    className="dashboard-refresh"
                                    onClick={async () => {
                                        try {
                                            setError("");
                                            await loadPackages();
                                        } catch (err) {
                                            setError(err.message);
                                        }
                                    }}
                                >
                                    Refresh
                                </button>
                            </div>

                            {packages.length === 0 ? (
                                <div className="dashboard-empty">
                                    <div className="dashboard-empty-icon">✦</div>
                                    <h3>No packages created yet</h3>
                                    <p>
                                        Create your first catering package to make it available to customers.
                                    </p>
                                    <button
                                        type="button"
                                        className="dashboard-primary-link"
                                        onClick={startCreate}
                                    >
                                        Create Your First Package
                                    </button>
                                </div>
                            ) : (
                                <div className="manager-package-list">
                                    {packages.map((pkg) => (
                                        <article className="manager-package-card" key={pkg._id}>
                                            <div className="manager-package-image">
                                                {pkg.image ? (
                                                    <img src={pkg.image} alt={pkg.name} />
                                                ) : (
                                                    <div>No image</div>
                                                )}
                                            </div>

                                            <div className="manager-package-content">
                                                <div className="manager-package-top">
                                                    <div>
                                                        <span className="booking-card-label">
                                                            {pkg.category?.name || "Catering"}
                                                        </span>
                                                        <h3>{pkg.name}</h3>
                                                    </div>

                                                    <span
                                                        className={`booking-status ${
                                                            pkg.isActive !== false
                                                                ? "status-completed"
                                                                : "status-rejected"
                                                        }`}
                                                    >
                                                        {pkg.isActive !== false ? "Active" : "Inactive"}
                                                    </span>
                                                </div>

                                                <p className="manager-package-description">
                                                    {pkg.description}
                                                </p>

                                                <div className="manager-package-facts">
                                                    <div>
                                                        <span>PRICE / PERSON</span>
                                                        <strong>{money(pkg.pricePerPerson)}</strong>
                                                    </div>
                                                    <div>
                                                        <span>MINIMUM GUESTS</span>
                                                        <strong>{pkg.minGuests}</strong>
                                                    </div>
                                                    <div>
                                                        <span>MENU ITEMS</span>
                                                        <strong>{pkg.menuItems?.length || 0}</strong>
                                                    </div>
                                                </div>

                                                {pkg.menuItems?.length > 0 && (
                                                    <div className="manager-package-menu">
                                                        <strong>Included Menu</strong>
                                                        <div>
                                                            {pkg.menuItems.map((item, index) => (
                                                                <span key={item._id || index}>
                                                                    {item.name} · {item.foodCategory}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {pkg.additionalInfo && (
                                                    <p className="manager-package-additional">
                                                        {pkg.additionalInfo}
                                                    </p>
                                                )}

                                                <div className="manager-package-actions">
                                                    <button
                                                        type="button"
                                                        className="dashboard-refresh"
                                                        onClick={() => startEdit(pkg)}
                                                    >
                                                        Edit Package
                                                    </button>

                                                    {pkg.isActive !== false && (
                                                        <button
                                                            type="button"
                                                            className="dashboard-cancel"
                                                            onClick={() => deactivatePackage(pkg)}
                                                        >
                                                            Deactivate
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                ) : section === "payments" ? (
                    // MANAGER PAYMENTS SECTION
                    <section className="dashboard-bookings">
                        <div className="dashboard-section-heading">
                            <div>
                                <span className="dashboard-eyebrow">
                                    FINANCIAL OVERVIEW
                                </span>
                                <h2>Payment & Revenue Overview</h2>
                                <p>
                                    Track customer payments and completed event revenue.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="dashboard-refresh"
                                onClick={refreshPayments}
                            >
                                Refresh
                            </button>
                        </div>

                        <section className="dashboard-stats manager-package-stats">
                            <div className="dashboard-stat">
                                <span>TOTAL REVENUE RECEIVED</span>
                                <strong>{money(totalRevenueReceived)}</strong>
                                <small>From successful payments</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>SUCCESSFUL TRANSACTIONS</span>
                                <strong>{successfulTransactions}</strong>
                                <small>Verified payments</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>PENDING PAYMENTS</span>
                                <strong>{pendingPayments}</strong>
                                <small>Awaiting gateway confirmation</small>
                            </div>

                            <div className="dashboard-stat">
                                <span>COMPLETED EVENTS AWAITING PAYMENT</span>
                                <strong>{completedAwaitingPayment}</strong>
                                <small>Customers yet to complete payment</small>
                            </div>
                        </section>

                        <div className="dashboard-section-heading">
                            <div>
                                <span className="dashboard-eyebrow">
                                    TRANSACTION HISTORY
                                </span>
                                <h2>Payment Records</h2>
                            </div>
                        </div>

                        {payments.length === 0 ? (
                            <div className="dashboard-empty">
                                <h3>No payment records available yet</h3>
                                <p>
                                    Customer payment records will appear here after they initiate payment.
                                </p>
                            </div>
                        ) : (
                            <div className="manager-booking-list">
                                {payments.map((payment) => {
                                    const booking =
                                        payment.booking &&
                                        typeof payment.booking === "object"
                                            ? payment.booking
                                            : {};

                                    const packageInfo = booking.packageSnapshot || {};
                                    const paymentStatus =
                                        (payment.status || "Pending").toLowerCase();

                                    return (
                                        <article className="manager-booking-card" key={payment._id}>
                                            <div className="manager-booking-heading">
                                                <div>
                                                    <span className="dashboard-eyebrow">
                                                        CUSTOMER PAYMENT
                                                    </span>
                                                    <h3>{payment.customerName || "Customer"}</h3>
                                                    <p>
                                                        {payment.customerEmail || "No email provided"}
                                                    </p>
                                                    {payment.customerPhone && (
                                                        <p>{payment.customerPhone}</p>
                                                    )}
                                                </div>

                                                <span className={`booking-status status-${paymentStatus}`}>
                                                    {payment.status || "Pending"}
                                                </span>
                                            </div>

                                            <div className="manager-booking-details">
                                                <div>
                                                    <span>AMOUNT</span>
                                                    <strong>{money(payment.amount)}</strong>
                                                </div>
                                                <div>
                                                    <span>GATEWAY</span>
                                                    <strong>{payment.gateway || "SSLCommerz"}</strong>
                                                </div>
                                                <div>
                                                    <span>TRANSACTION ID</span>
                                                    <strong>{payment.transactionId || "Not available"}</strong>
                                                </div>
                                                <div>
                                                    <span>EVENT TYPE</span>
                                                    <strong>{booking.eventType || "Not specified"}</strong>
                                                </div>
                                                <div>
                                                    <span>EVENT DATE</span>
                                                    <strong>{formatDate(booking.eventDate)}</strong>
                                                </div>
                                                <div>
                                                    <span>BOOKING STATUS</span>
                                                    <strong>{booking.status || "Not available"}</strong>
                                                </div>
                                                <div>
                                                    <span>GUEST COUNT</span>
                                                    <strong>{booking.guestCount ?? "Not available"}</strong>
                                                </div>
                                                <div>
                                                    <span>PACKAGE</span>
                                                    <strong>{packageInfo.name || "Not available"}</strong>
                                                </div>
                                                <div>
                                                    <span>PAYMENT CREATED</span>
                                                    <strong>{formatDate(payment.createdAt)}</strong>
                                                </div>
                                                <div>
                                                    <span>PAID AT</span>
                                                    <strong>
                                                        {payment.paidAt
                                                            ? formatDate(payment.paidAt)
                                                            : "Not paid yet"}
                                                    </strong>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                ) : section === "profile" ? (
                    // MANAGER BUSINESS PROFILE SECTION
                    <section className="dashboard-bookings manager-profile-section">
                        <div className="dashboard-section-heading">
                            <div>
                                <span className="dashboard-eyebrow">
                                    MANAGER ACCOUNT
                                </span>
                                <h2>Personal & Business Information</h2>
                                <p>
                                    Manage your personal details and the information customers see about your catering business.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="dashboard-refresh"
                                onClick={refreshProfile}
                                disabled={savingProfile}
                            >
                                Refresh
                            </button>
                        </div>

                        <form
                            className="manager-profile-form"
                            onSubmit={saveProfile}
                        >
                            <div className="manager-profile-card">
                                <div className="manager-profile-heading">
                                    <h3>Personal Information</h3>
                                    <p>Your account details.</p>
                                </div>

                                <div className="manager-form-grid">
                                    <label>
                                        Full Name *
                                        <input
                                            type="text"
                                            value={profile.name}
                                            onChange={(e) =>
                                                updateProfileField("name", e.target.value)
                                            }
                                            placeholder="Enter your full name"
                                            minLength={2}
                                            maxLength={80}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Email Address
                                        <input
                                            type="email"
                                            value={user?.email || ""}
                                            readOnly
                                            disabled
                                        />
                                        <small>
                                            Email address cannot be changed here.
                                        </small>
                                    </label>

                                    <label>
                                        Personal Phone Number
                                        <input
                                            type="tel"
                                            value={profile.phone}
                                            onChange={(e) =>
                                                updateProfileField("phone", e.target.value)
                                            }
                                            placeholder="+8801XXXXXXXXX"
                                            maxLength={20}
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="manager-profile-card">
                                <div className="manager-profile-heading">
                                    <h3>Business Information</h3>
                                    <p>
                                        Provide details about your catering business.
                                    </p>
                                </div>

                                <div className="manager-form-grid">
                                    <label>
                                        Business Name *
                                        <input
                                            type="text"
                                            value={profile.businessName}
                                            onChange={(e) =>
                                                updateProfileField(
                                                    "businessName",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter your business name"
                                            maxLength={2000}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Business Phone Number
                                        <input
                                            type="tel"
                                            value={profile.businessPhone}
                                            onChange={(e) =>
                                                updateProfileField(
                                                    "businessPhone",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="+8801XXXXXXXXX"
                                            maxLength={20}
                                        />
                                    </label>

                                    <label className="manager-form-full">
                                        Business Description
                                        <textarea
                                            rows={4}
                                            value={profile.businessDescription}
                                            onChange={(e) =>
                                                updateProfileField(
                                                    "businessDescription",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Describe your catering services, experience and specialties."
                                            maxLength={2000}
                                        />
                                    </label>

                                    <label className="manager-form-full">
                                        Business Address
                                        <textarea
                                            rows={3}
                                            value={profile.businessAddress}
                                            onChange={(e) =>
                                                updateProfileField(
                                                    "businessAddress",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter your complete business address"
                                            maxLength={2000}
                                        />
                                    </label>

                                    <label className="manager-form-full">
                                        Business Image URL
                                        <input
                                            type="url"
                                            value={profile.businessImage}
                                            onChange={(e) =>
                                                updateProfileField(
                                                    "businessImage",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="https://example.com/business-image.jpg"
                                        />
                                    </label>
                                </div>

                                {profile.businessImage.trim() && (
                                    <div className="manager-profile-image-preview">
                                        <span className="dashboard-eyebrow">
                                            BUSINESS IMAGE PREVIEW
                                        </span>
                                        <img
                                            src={profile.businessImage}
                                            alt="Business preview"
                                            onError={(e) => {
                                                e.currentTarget.style.display = "none";
                                            }}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="manager-form-actions">
                                <button
                                    type="button"
                                    className="dashboard-refresh"
                                    onClick={() => {
                                        setError("");
                                        setSuccess("");
                                        loadProfile().catch((err) =>
                                            setError(err.message)
                                        );
                                    }}
                                    disabled={savingProfile}
                                >
                                    Discard Changes
                                </button>

                                <button
                                    type="submit"
                                    className="dashboard-primary-link"
                                    disabled={savingProfile}
                                >
                                    {savingProfile
                                        ? "Saving Profile..."
                                        : "Save Profile"}
                                </button>
                            </div>
                        </form>
                    </section>
                ) : null}
            </main>
        </div>
    );
}
