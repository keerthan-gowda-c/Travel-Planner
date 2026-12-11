from rest_framework import serializers
from .models import Trip, TripStop
from .access import has_premium_access, has_trip_access
from decimal import Decimal

class TripSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    destination = serializers.CharField(max_length=100,required=False,allow_blank=True)
    class Meta:
        model = Trip
        fields = ["id","title","origin","destination","image_url","start_date","end_date","budget","status","requires_payment","created_at"]
        read_only_fields = ["id","requires_payment","created_at"]

    def validate(self, data):
        title = data.get("title", getattr(self.instance, "title", None))
        request = self.context.get("request")

        if request and title:
            duplicate_trips = Trip.objects.filter(
                user=request.user,
                title__iexact=title.strip()
            )

            if self.instance:
                duplicate_trips = duplicate_trips.exclude(pk=self.instance.pk)

            if duplicate_trips.exists():
                raise serializers.ValidationError({
                    "title": "A trip with this name already exists. Please choose a different name."
                })

        start = data.get("start_date", getattr(self.instance, "start_date", None))
        end = data.get("end_date", getattr(self.instance, "end_date", None))
        budget = data.get("budget", getattr(self.instance, "budget", None))
        if start and end and end < start:
            raise serializers.ValidationError({"end_date": "End date must be on or after the start date."})
        if budget is not None and budget <= 0:
            raise serializers.ValidationError({"budget": "Budget must be greater than zero."})
        if request and start and end and not has_premium_access(request.user) and (end-start).days >= 3:
            if not self.instance or start != self.instance.start_date or end != self.instance.end_date:
                raise serializers.ValidationError({"end_date": "Free trips can last up to 3 days."})
        return data

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["requires_payment"] = not has_trip_access(instance.user, instance)
        return data


class TripStopSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    trip = serializers.CharField(read_only=True, source="trip_id")

    class Meta:
        model = TripStop
        fields = ["id", "trip", "name", "arrival_date", "order", "notes"]
        read_only_fields = ["id", "trip"]

    def validate(self, data):
        trip = self.context.get("trip") or getattr(self.instance, "trip", None)
        arrival = data.get("arrival_date", getattr(self.instance, "arrival_date", None))
        if trip and arrival and not trip.start_date <= arrival <= trip.end_date:
            raise serializers.ValidationError({"arrival_date": "Choose a date within the trip dates."})
        return data


class RecommendationRequestSerializer(serializers.Serializer):
    TRANSPORT_CHOICES = [
        ("train", "Train"),
        ("bus", "Bus"),
        ("car", "Car"),
        ("flight", "Flight"),
    ]

    origin = serializers.CharField(max_length=100)
    start_date = serializers.DateField()
    end_date = serializers.DateField()
    budget = serializers.DecimalField(max_digits=12,decimal_places=2,min_value=Decimal("0.01"))
    travel_mode = serializers.ChoiceField(choices=TRANSPORT_CHOICES)

    def validate(self, data):
        if data["end_date"] < data["start_date"]:
            raise serializers.ValidationError({"end_date":"End date must be on or after the start date."})

        return data
