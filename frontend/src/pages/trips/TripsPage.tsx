
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    CalendarDays,
    Search,
    Plus,
    Plane,
    LoaderCircle,
    AlertCircle,
    LockKeyhole,
    Crown,
    Wallet,
} from "lucide-react";

import { useGetTripsQuery } from "../../features/trips/tripsApi";
import { useGetMySubscriptionQuery } from "../../features/subscription/subscriptionApi";
import TripCard from "../../components/trips/TripCard";
import type { Trip } from "../../types/trip";

import "./TripsPage.css";

type TripFilter = "All" | "Upcoming" | "Scheduled" | "Completed";

const getToday = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const formatCurrency = (amount: number | string) => {
    const value = Number(amount);

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number.isFinite(value) ? value : 0);
};

export default function TripsPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const [search, setSearch] = useState(
        searchParams.get("search") ?? ""
    );

    const [activeFilter, setActiveFilter] = useState<TripFilter>("All");

    const {
        data: trips = [],
        isLoading,
        isError,
        refetch,
    } = useGetTripsQuery();

    const {
        data: subscription,
        isLoading: subscriptionLoading,
        isError: subscriptionError,
    } = useGetMySubscriptionQuery();

    const today = getToday();

    const isPremium =
        subscription?.plan === "premium" &&
        subscription?.status === "active";

    const freeTripsUsed = subscription?.free_trips_created ?? 0;
    const extraTripCredits = subscription?.extra_trip_credits ?? 0;
    const freeTripsRemaining = Math.max(0, 3 - freeTripsUsed);

    const filteredTrips = useMemo(() => {
        return trips.filter((trip) => {
            const searchText = search.trim().toLowerCase();

            const matchesSearch =
                !searchText ||
                trip.title.toLowerCase().includes(searchText) ||
                trip.origin.toLowerCase().includes(searchText) ||
                trip.destination.toLowerCase().includes(searchText);

            let matchesFilter = true;

            switch (activeFilter) {
                case "Upcoming":
                    matchesFilter =
                        trip.start_date >= today &&
                        trip.status !== "completed" &&
                        trip.status !== "cancelled";
                    break;

                case "Scheduled":
                    matchesFilter = trip.status === "scheduled";
                    break;

                case "Completed":
                    matchesFilter = trip.status === "completed";
                    break;

                default:
                    matchesFilter = true;
            }

            return matchesSearch && matchesFilter;
        });
    }, [trips, search, activeFilter, today]);

    const totalBudget = trips.reduce(
        (total, trip) => total + Number(trip.budget || 0),
        0
    );

    const upcomingCount = trips.filter(
        (trip) =>
            trip.start_date >= today &&
            trip.status !== "completed" &&
            trip.status !== "cancelled"
    ).length;

    const completedCount = trips.filter(
        (trip) => trip.status === "completed"
    ).length;

    const handleSearch = (value: string) => {
        setSearch(value);

        const params = new URLSearchParams(searchParams);

        if (value.trim()) {
            params.set("search", value);
        } else {
            params.delete("search");
        }

        setSearchParams(params, { replace: true });
    };

    const openTrip = (trip: Trip) => {
        navigate(`/trips/${encodeURIComponent(trip.title)}`);
    };

    const goToCreateTrip = () => {
        navigate("/trips/create");
    };

    if (isLoading) {
        return (
            <div className="trips-loading">
                <LoaderCircle size={30} className="trips-spinner" />
                <p>Loading your trips...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="trips-error">
                <AlertCircle size={35} />
                <h2>Unable to load your trips</h2>
                <p>Please check your connection and try again.</p>
                <button onClick={() => refetch()}>Try Again</button>
            </div>
        );
    }

    return (
        <div className="trips-page">
            <div className="trips-page-header">
                <div>
                    <h1>My Trips</h1>
                    <p>
                        Plan, organize and manage all your journeys in one place.
                    </p>
                </div>

                <button
                    className="create-trip-btn"
                    onClick={goToCreateTrip}
                >
                    <Plus size={17} />
                    Create New Trip
                </button>
            </div>

            {!subscriptionLoading && !subscriptionError && subscription && (
                <div className="trip-limit-info">
                    {isPremium ? (
                        <>
                            <Crown size={20} />
                            <div>
                                <strong>You're on Premium!</strong>
                                <p>
                                    Enjoy unlimited trip creation and Premium
                                    features.
                                </p>
                            </div>
                        </>
                    ) : freeTripsRemaining > 0 ? (
                        <>
                            <CalendarDays size={20} />
                            <div>
                                <strong>
                                    {freeTripsRemaining} of 3 free trips remaining
                                </strong>
                                <p>
                                    You have used {freeTripsUsed} free trip
                                    {freeTripsUsed !== 1 ? "s" : ""}.
                                    Your first 3 trips are free.
                                </p>
                            </div>
                        </>
                    ) : extraTripCredits > 0 ? (
                        <>
                            <Wallet size={20} />
                            <div>
                                <strong>
                                    {extraTripCredits} extra trip credits available
                                </strong>
                                <p>
                                    Your free trips are used. Your next trip
                                    creation will use one extra-trip credit.
                                </p>
                            </div>
                        </>
                    ) : (
                        <>
                            <LockKeyhole size={20} />
                            <div>
                                <strong>You've used all your free trips</strong>
                                <p>
                                    Additional trips cost ₹49 each.
                                    You can also upgrade to Premium for unlimited trips.
                                    New trips will require payment before their
                                    itinerary can be accessed.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => navigate("/subscription")}
                                >
                                    View Subscription Plans
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}

            {subscriptionError && (
                <div className="trip-limit-info">
                    <AlertCircle size={19} />
                    <div>
                        <strong>Unable to load subscription details</strong>
                        <p>
                            You can still create trips. Please refresh the page
                            to check your subscription information.
                        </p>
                    </div>
                </div>
            )}

            <div className="trips-summary">
                <div>
                    <span>Total Trips</span>
                    <h2>{trips.length}</h2>
                </div>

                <div>
                    <span>Upcoming Trips</span>
                    <h2>{upcomingCount}</h2>
                </div>

                <div>
                    <span>Completed Trips</span>
                    <h2>{completedCount}</h2>
                </div>

                <div>
                    <span>Total Budget</span>
                    <h2>{formatCurrency(totalBudget)}</h2>
                </div>
            </div>

            <div className="trips-toolbar">
                <div className="trips-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search trips, destinations..."
                        value={search}
                        onChange={(event) =>
                            handleSearch(event.target.value)
                        }
                    />
                </div>

                <div className="trip-filters">
                    {(
                        [
                            "All",
                            "Upcoming",
                            "Scheduled",
                            "Completed",
                        ] as TripFilter[]
                    ).map((filter) => (
                        <button
                            key={filter}
                            className={
                                activeFilter === filter ? "active" : ""
                            }
                            onClick={() => setActiveFilter(filter)}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            {filteredTrips.length === 0 ? (
                <div className="trips-empty">
                    <div className="trips-empty-icon">
                        <Plane size={34} />
                    </div>

                    <h3>
                        {trips.length === 0
                            ? "No trips created yet"
                            : "No matching trips found"}
                    </h3>

                    <p>
                        {trips.length === 0
                            ? "Start planning your next journey by creating your first trip."
                            : "Try changing your search or selecting another filter."}
                    </p>

                    {trips.length === 0 && (
                        <button
                            className="empty-create-trip-btn"
                            onClick={goToCreateTrip}
                        >
                            <Plus size={16} />
                            Create Your First Trip
                        </button>
                    )}
                </div>
            ) : (
                <div className="trips-grid">
                    {filteredTrips.map((trip) => (
                        <TripCard
                            key={trip.id}
                            trip={trip}
                            onClick={openTrip}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
