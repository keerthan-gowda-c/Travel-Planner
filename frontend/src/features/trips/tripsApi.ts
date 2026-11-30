import { apiSlice } from "../../strore/api/apiSlice";

import type {
    Trip,
    TripCreateData,
    TripUpdateData,
    TripStop,
    CreateTripStopData,
} from "../../types/trip";

interface CreateStopRequest {
    tripTitle: string;
    data: CreateTripStopData;
}

interface DeleteStopRequest {
    tripTitle: string;
    stopId: string;
}

interface UpdateTripRequest {
    title: string;
    data: TripCreateData;
}

interface PatchTripRequest {
    title: string;
    data: TripUpdateData;
}

interface DeleteTripRequest {
    title: string;
}

export const tripsApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getTrips: builder.query<Trip[], void>({
            query: () => "trips/",
            transformResponse: (response: Trip[] | { results: Trip[] }) =>
                Array.isArray(response) ? response : response.results,
            providesTags: (result) =>
                result
                    ? [
                          ...result.map((trip) => ({
                              type: "Trip" as const,
                              id: trip.title,
                          })),
                          { type: "Trip", id: "LIST" },
                      ]
                    : [{ type: "Trip", id: "LIST" }],
        }),

        getTrip: builder.query<Trip, string>({
            query: (title) => `trips/${encodeURIComponent(title)}/`,
            providesTags: (_result, _error, title) => [
                { type: "Trip", id: title },
            ],
        }),

        createTrip: builder.mutation<Trip, TripCreateData>({
            query: (data) => ({
                url: "trips/",
                method: "POST",
                body: data,
            }),
            invalidatesTags: [{ type: "Trip", id: "LIST" }],
        }),

        // PUT: replaces the complete trip data.
        updateTrip: builder.mutation<Trip, UpdateTripRequest>({
            query: ({ title, data }) => ({
                url: `trips/${encodeURIComponent(title)}/`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: (_result, _error, { title }) => [
                { type: "Trip", id: title },
                { type: "Trip", id: "LIST" },
            ],
        }),

        // PATCH: updates only the supplied fields.
        patchTrip: builder.mutation<Trip, PatchTripRequest>({
            query: ({ title, data }) => ({
                url: `trips/${encodeURIComponent(title)}/`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (_result, _error, { title }) => [
                { type: "Trip", id: title },
                { type: "Trip", id: "LIST" },
            ],
        }),

        deleteTrip: builder.mutation<void, DeleteTripRequest>({
            query: ({ title }) => ({
                url: `trips/${encodeURIComponent(title)}/`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, _error, { title }) => [
                { type: "Trip", id: title },
                { type: "Trip", id: "LIST" },
            ],
        }),

        getTripStops: builder.query<TripStop[], string>({
            query: (title) =>
                `trips/${encodeURIComponent(title)}/stops/`,
            providesTags: (_result, _error, title) => [
                { type: "Trip", id: `${title}-STOPS` },
            ],
        }),

        createTripStop: builder.mutation<TripStop, CreateStopRequest>({
            query: ({ tripTitle, data }) => ({
                url: `trips/${encodeURIComponent(tripTitle)}/stops/`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: (_result, _error, { tripTitle }) => [
                { type: "Trip", id: `${tripTitle}-STOPS` },
            ],
        }),

        deleteTripStop: builder.mutation<void, DeleteStopRequest>({
            query: ({ tripTitle, stopId }) => ({
                url: `trips/${encodeURIComponent(tripTitle)}/stops/${stopId}/`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, _error, { tripTitle }) => [
                { type: "Trip", id: `${tripTitle}-STOPS` },
            ],
        }),
    }),
});

export const {
    useGetTripsQuery,
    useGetTripQuery,
    useCreateTripMutation,
    useUpdateTripMutation,
    usePatchTripMutation,
    useDeleteTripMutation,
    useGetTripStopsQuery,
    useCreateTripStopMutation,
    useDeleteTripStopMutation,
} = tripsApi;