from rest_framework import serializers
from django.db import transaction
from decimal import Decimal

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):

    subtotal = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = OrderItem

        fields = [
            'id',
            'item_name',
            'item_type',
            'item_id',
            'price',
            'quantity',
            'subtotal'
        ]

        read_only_fields = ['id', 'subtotal']


class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True)

    total_amount = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Order

        fields = [
            'id',
            'order_id',
            'customer_name',
            'email',
            'mobile',
            'address',
            'items',
            'total_amount',
            'status',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'order_id',
            'total_amount',
            'status',
            'created_at'
        ]

    @transaction.atomic
    def create(self, validated_data):

        items_data = validated_data.pop('items')

        total = Decimal('0.00')

        for item in items_data:
            subtotal = item['price'] * item['quantity']
            total += subtotal

        order = Order.objects.create(
            total_amount=total,
            **validated_data
        )

        for item in items_data:

            subtotal = item['price'] * item['quantity']

            OrderItem.objects.create(
                order=order,
                subtotal=subtotal,
                **item
            )

        return order