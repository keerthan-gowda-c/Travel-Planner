import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { useCreateTripMutation } from "../../features/trips/tripsApi";
import TripForm from "../../components/trips/TripForm";
import type { TripCreateData } from "../../types/trip";

import "./CreateTripPage.css";

export default function CreateTripPage() {
    const navigate = useNavigate();

    const [createTrip, { isLoading }] = useCreateTripMutation();

    const handleCreateTrip = async (
        data: TripCreateData | Partial<TripCreateData>,
    ) => {
        const createdTrip = await createTrip(data as TripCreateData).unwrap();

        navigate(`/trips/${encodeURIComponent(createdTrip.title)}`);
    };

    return (
        <div className="create-trip-page">
            <button
                type="button"
                className="back-button"
                onClick={() => navigate("/trips")}
            >
                <ArrowLeft size={17} />
                Back to Trips
            </button>

            <div className="create-trip-heading">
                <h1>Create New Trip</h1>
                <p>
                    Enter your trip details and start planning your next journey.
                </p>
            </div>

            <TripForm
                isLoading={isLoading}
                onSubmit={handleCreateTrip}
            />
        </div>
    );
}