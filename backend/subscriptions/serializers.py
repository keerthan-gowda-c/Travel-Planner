from rest_framework import serializers
from .models import Subscription

class SubscriptionSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    class Meta:
        model = Subscription
        fields = ["id","plan","billing_period","status","free_trips_created","extra_trip_credits","current_period_start","current_period_end","cancel_at_period_end"]
        read_only_fields = fields