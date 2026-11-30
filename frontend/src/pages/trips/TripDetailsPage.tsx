
import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    Wallet,
    Clock,
    Plus,
    Trash2,
    LoaderCircle,
    Plane,
    LockKeyhole,
    AlertCircle,
    Route,
    Edit3,
} from "lucide-react";

import {
    useGetTripQuery,
    useGetTripStopsQuery,
    useCreateTripStopMutation,
    useDeleteTripStopMutation,
    useUpdateTripMutation,
    usePatchTripMutation,
    useDeleteTripMutation,
} from "../../features/trips/tripsApi";

import "./TripDetailsPage.css";
import type { Trip, TripCreateData, TripUpdateData } from "../../types/trip";
import type { TripFormMode } from "../../components/trips/TripForm";
import TripForm from "../../components/trips/TripForm";

const formatDate = (date: string) => {
    if (!date) return "Not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const formatCurrency = (amount: number | string) => {
    const value = Number(amount);

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number.isFinite(value) ? value : 0);
};

const getErrorMessage = (error: unknown): string => {
    if (
        error &&
        typeof error === "object" &&
        "data" in error
    ) {
        const data = error.data;

        if (data && typeof data === "object") {
            if ("detail" in data && typeof data.detail === "string") {
                return data.detail;
            }

            if ("message" in data && typeof data.message === "string") {
                return data.message;
            }

            const firstValue = Object.values(data)[0];

            if (Array.isArray(firstValue) && typeof firstValue[0] === "string") {
                return firstValue[0];
            }

            if (typeof firstValue === "string") {
                return firstValue;
            }
        }
    }

    return "Something went wrong. Please try again.";
};

const getDisplayStatus = (trip: Trip): Trip["status"] => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    const todayString = `${year}-${month}-${day}`;

    if (
        trip.status === "scheduled" &&
        trip.start_date <= todayString &&
        trip.end_date >= todayString
    ) {
        return "active";
    }

    return trip.status;
};

export default function TripDetailsPage() {
    const navigate = useNavigate();
    const { tripTitle } = useParams<{ tripTitle: string }>();

    const title = tripTitle ? decodeURIComponent(tripTitle) : "";

    const {
        data: trip,
        isLoading: isTripLoading,
        isError: isTripError,
        error: tripError,
        refetch: refetchTrip,
    } = useGetTripQuery(title, {
        skip: !title,
    });

    const {
        data: stops = [],
        isLoading: isStopsLoading,
        isError: isStopsError,
        error: stopsError,
    } = useGetTripStopsQuery(title, {
        skip: !title || !trip || trip.requires_payment,
    });

    const [createTripStop, { isLoading: isCreatingStop }] = useCreateTripStopMutation();

    const [deleteTripStop, { isLoading: isDeletingStop }] = useDeleteTripStopMutation();

    const [showEditForm, setShowEditForm] = useState(false);

    const [updateTrip, { isLoading: isUpdatingTrip }] = useUpdateTripMutation();

    const [patchTrip, { isLoading: isPatchingTrip }] = usePatchTripMutation();


    const [deleteTrip, { isLoading: isDeletingTrip }] = useDeleteTripMutation();

    const [showStopForm, setShowStopForm] = useState(false);
    const [stopName, setStopName] = useState("");
    const [arrivalDate, setArrivalDate] = useState("");
    const [stopNotes, setStopNotes] = useState("");
    const [formError, setFormError] = useState("");

    const handleCompleteTrip = async () => {
        if (!window.confirm("Are you sure you want to complete this trip?")) {
            return;
        }

        try {
            await patchTrip({
                title: trip.title,
                data: { status: "completed" },
            }).unwrap();
        } catch (error) {
            console.error("Failed to complete trip:", error);
        }
    };

    const handleCancelTrip = async () => {
        if (!window.confirm("Are you sure you want to cancel this trip?")) {
            return;
        }

        try {
            await patchTrip({
                title: trip.title,
                data: { status: "cancelled" },
            }).unwrap();
        } catch (error) {
            console.error("Failed to cancel trip:", error);
        }
    };

    const handleUpdateTrip = async (
        data: TripCreateData | TripUpdateData,
        mode: TripFormMode
    ) => {
        if (mode === "put") {
            const updatedTrip = await updateTrip({
                title,
                data: data as TripCreateData,
            }).unwrap();

            setShowEditForm(false);

            if (updatedTrip.title !== title) {
                navigate(`/trips/${encodeURIComponent(updatedTrip.title)}`, {
                    replace: true,
                });
            }
        }

        if (mode === "patch") {
            const updatedTrip = await patchTrip({
                title,
                data: data as TripUpdateData,
            }).unwrap();

            setShowEditForm(false);

            if (updatedTrip.title !== title) {
                navigate(`/trips/${encodeURIComponent(updatedTrip.title)}`, {
                    replace: true,
                });
            }
        }
    };

    const handleDeleteTrip = async () => {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete "${trip.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await deleteTrip({ title }).unwrap();
            navigate("/trips", { replace: true });
        } catch (error) {
            window.alert(getErrorMessage(error));
        }
    };

    const handleAddStop = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFormError("");

        if (!stopName.trim() || !arrivalDate) {
            setFormError("Please enter the stop name and arrival date.");
            return;
        }

        if (
            arrivalDate < trip!.start_date ||
            arrivalDate > trip!.end_date
        ) {
            setFormError("The arrival date must be within your trip dates.");
            return;
        }

        try {
            await createTripStop({
                tripTitle: title,
                data: {
                    name: stopName.trim(),
                    arrival_date: arrivalDate,
                    notes: stopNotes.trim(),
                },
            }).unwrap();

            setStopName("");
            setArrivalDate("");
            setStopNotes("");
            setShowStopForm(false);
        } catch (error) {
            setFormError(getErrorMessage(error));
        }
    };


    const handleDeleteStop = async (stopId: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this itinerary stop?"
        );

        if (!confirmed) return;

        try {
            await deleteTripStop({
                tripTitle: title,
                stopId,
            }).unwrap();
        } catch (error) {
            window.alert(getErrorMessage(error));
        }
    };

    if (isTripLoading) {
        return (
            <div className="trip-details-loading">
                <LoaderCircle className="loading-spinner" size={30} />
                <p>Loading trip details...</p>
            </div>
        );
    }

    if (isTripError || !trip) {
        return (
            <div className="trip-details-error">
                <AlertCircle size={38} />
                <h2>Unable to load this trip</h2>
                <p>{getErrorMessage(tripError)}</p>

                <div className="trip-error-actions">
                    <button onClick={() => refetchTrip()}>
                        Try Again
                    </button>

                    <button
                        className="secondary-button"
                        onClick={() => navigate("/trips")}
                    >
                        Back to Trips
                    </button>
                </div>


            </div>
        );
    }

    const displayStatus = getDisplayStatus(trip);

    const statusLabel =
        displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1);
    return (
        <div className="trip-details-page">
            <button
                className="trip-details-back"
                onClick={() => navigate("/trips")}
            >
                <ArrowLeft size={18} />
                Back to Trips
            </button>

            <div className="trip-details-actions">
                {displayStatus !== "completed" &&
                    displayStatus !== "cancelled" && (
                        <>
                            <button
                                className="complete-trip-button"
                                onClick={handleCompleteTrip}
                                disabled={isPatchingTrip}
                            >
                                {isPatchingTrip ? "Updating..." : "Complete Trip"}
                            </button>

                            <button
                                className="cancel-trip-button"
                                onClick={handleCancelTrip}
                                disabled={isPatchingTrip}
                            >
                                Cancel Trip
                            </button>
                        </>
                    )}

                {displayStatus !== "completed" && (
                    <>
                        <button
                            className="edit-trip-button"
                            onClick={() => setShowEditForm((current) => !current)}
                        >
                            <Edit3 size={17} />
                            {showEditForm ? "Close Edit" : "Edit Trip"}
                        </button>

                        <button
                            className="delete-trip-button"
                            onClick={handleDeleteTrip}
                            disabled={isDeletingTrip}
                        >
                            {isDeletingTrip ? (
                                <LoaderCircle size={17} className="loading-spinner" />
                            ) : (
                                <Trash2 size={17} />
                            )}
                            {isDeletingTrip ? "Deleting..." : "Delete Trip"}
                        </button>
                    </>
                )}

            </div>

            <section className="trip-details-hero">
                {trip.image_url ? (
                    <img
                        className="trip-details-hero-image"
                        src={trip.image_url}
                        alt={trip.destination || trip.title}
                    />
                ) : (
                    <div className="trip-details-hero-placeholder">
                        <Plane size={48} />
                    </div>
                )}

                <div className="trip-details-hero-overlay">
                    <span className={`trip-details-status ${trip.status}`}>
                        {statusLabel}
                    </span>

                    <div>
                        <p className="trip-details-destination">
                            {trip.origin} <span>→</span>{" "}
                            {trip.destination || "Destination not set"}
                        </p>

                        <h1>{trip.title}</h1>

                        <p className="trip-details-hero-date">
                            <CalendarDays size={16} />
                            {formatDate(trip.start_date)} –{" "}
                            {formatDate(trip.end_date)}
                        </p>
                    </div>
                </div>
            </section>

            <section className="trip-details-overview">
                <div className="trip-overview-card">
                    <div className="trip-overview-icon">
                        <MapPin size={20} />
                    </div>
                    <div>
                        <span>Starting Point</span>
                        <h3>{trip.origin}</h3>
                    </div>
                </div>

                <div className="trip-overview-card">
                    <div className="trip-overview-icon">
                        <CalendarDays size={20} />
                    </div>
                    <div>
                        <span>Trip Duration</span>
                        <h3>
                            {Math.max(
                                1,
                                Math.round(
                                    (new Date(`${trip.end_date}T00:00:00`).getTime() -
                                        new Date(`${trip.start_date}T00:00:00`).getTime()) /
                                    86400000
                                ) + 1
                            )}{" "}
                            Days
                        </h3>
                    </div>
                </div>

                <div className="trip-overview-card">
                    <div className="trip-overview-icon">
                        <Wallet size={20} />
                    </div>
                    <div>
                        <span>Total Budget</span>
                        <h3>{formatCurrency(trip.budget)}</h3>
                    </div>
                </div>
            </section>

            {showEditForm && (
                <section className="trip-edit-section">
                    <div className="trip-section-heading">
                        <div>
                            <span className="trip-section-eyebrow">
                                MANAGE YOUR JOURNEY
                            </span>
                            <h2>Edit Trip Details</h2>
                            <p>
                                Update your trip information using PUT or PATCH.
                            </p>
                        </div>
                    </div>

                    <TripForm
                        key={trip.id}
                        initialTrip={trip}
                        isLoading={isUpdatingTrip || isPatchingTrip}
                        onSubmit={handleUpdateTrip}
                    />
                </section>
            )}

            {trip.requires_payment && (
                <section className="trip-payment-notice">
                    <div className="payment-notice-icon">
                        <LockKeyhole size={22} />
                    </div>

                    <div>
                        <h3>This trip requires payment</h3>
                        <p>
                            Your trip has been saved, but itinerary access is
                            locked until the required payment is completed.
                        </p>
                    </div>

                    <button onClick={() => navigate("/subscription")}>
                        View Plans
                    </button>
                </section>
            )}

            <section className="trip-itinerary-section">
                <div className="trip-section-heading">
                    <div>
                        <span className="trip-section-eyebrow">
                            YOUR JOURNEY
                        </span>
                        <h2>Trip Itinerary</h2>
                        <p>Organize the places you want to visit.</p>
                    </div>

                    {!trip.requires_payment && (
                        <button
                            className="add-stop-button"
                            onClick={() => {
                                setFormError("");
                                setShowStopForm((current) => !current);
                            }}
                        >
                            <Plus size={17} />
                            Add Stop
                        </button>
                    )}
                </div>

                {showStopForm && !trip.requires_payment && (
                    <form
                        className="add-stop-form"
                        onSubmit={handleAddStop}
                    >
                        <h3>Add an itinerary stop</h3>

                        <div className="add-stop-fields">
                            <div className="stop-form-group">
                                <label htmlFor="stop-name">Place name</label>
                                <input
                                    id="stop-name"
                                    type="text"
                                    placeholder="e.g. Mysore Palace"
                                    value={stopName}
                                    onChange={(event) =>
                                        setStopName(event.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="stop-form-group">
                                <label htmlFor="arrival-date">
                                    Arrival date
                                </label>
                                <input
                                    id="arrival-date"
                                    type="date"
                                    min={trip.start_date}
                                    max={trip.end_date}
                                    value={arrivalDate}
                                    onChange={(event) =>
                                        setArrivalDate(event.target.value)
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="stop-form-group">
                            <label htmlFor="stop-notes">
                                Notes <span>(Optional)</span>
                            </label>
                            <textarea
                                id="stop-notes"
                                rows={3}
                                placeholder="Add details about this place..."
                                value={stopNotes}
                                onChange={(event) =>
                                    setStopNotes(event.target.value)
                                }
                            />
                        </div>

                        {formError && (
                            <p className="stop-form-error">{formError}</p>
                        )}

                        <div className="stop-form-actions">
                            <button
                                type="button"
                                className="cancel-stop-button"
                                onClick={() => setShowStopForm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="save-stop-button"
                                disabled={isCreatingStop}
                            >
                                {isCreatingStop ? (
                                    <>
                                        <LoaderCircle
                                            size={16}
                                            className="loading-spinner"
                                        />
                                        Saving...
                                    </>
                                ) : (
                                    "Save Stop"
                                )}
                            </button>
                        </div>
                    </form>
                )}

                {trip.requires_payment ? (
                    <div className="trip-locked-state">
                        <LockKeyhole size={32} />
                        <h3>Your itinerary is locked</h3>
                        <p>
                            Complete the required payment to view and manage
                            itinerary stops.
                        </p>
                    </div>
                ) : isStopsLoading ? (
                    <div className="trip-stops-loading">
                        <LoaderCircle
                            size={25}
                            className="loading-spinner"
                        />
                        <p>Loading itinerary...</p>
                    </div>
                ) : isStopsError ? (
                    <div className="trip-stops-error">
                        <AlertCircle size={22} />
                        <p>{getErrorMessage(stopsError)}</p>
                    </div>
                ) : stops.length === 0 ? (
                    <div className="trip-itinerary-empty">
                        <div className="empty-itinerary-icon">
                            <Route size={32} />
                        </div>
                        <h3>No itinerary stops yet</h3>
                        <p>
                            Start adding the places you plan to visit during
                            this trip.
                        </p>
                        <button
                            onClick={() => setShowStopForm(true)}
                        >
                            <Plus size={16} />
                            Add Your First Stop
                        </button>
                    </div>
                ) : (
                    <div className="trip-stops-list">
                        {stops.map((stop, index) => (
                            <div className="trip-stop-item" key={stop.id}>
                                <div className="trip-stop-timeline">
                                    <div className="trip-stop-number">
                                        {index + 1}
                                    </div>
                                    {index !== stops.length - 1 && (
                                        <div className="trip-stop-line" />
                                    )}
                                </div>

                                <div className="trip-stop-content">
                                    <div className="trip-stop-top">
                                        <div>
                                            <h3>{stop.name}</h3>
                                            <p className="trip-stop-date">
                                                <CalendarDays size={14} />
                                                {formatDate(stop.arrival_date)}
                                            </p>
                                        </div>

                                        <button
                                            className="delete-stop-button"
                                            title="Delete stop"
                                            aria-label={`Delete ${stop.name}`}
                                            disabled={isDeletingStop}
                                            onClick={() =>
                                                handleDeleteStop(stop.id)
                                            }
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>

                                    {stop.notes && (
                                        <p className="trip-stop-notes">
                                            {stop.notes}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="trip-details-footer">
                <div>
                    <Clock size={17} />
                    <span>
                        Created on {formatDate(trip.created_at.slice(0, 10))}
                    </span>
                </div>
            </section>
        </div>
    );
}
