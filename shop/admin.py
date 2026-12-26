from django.contrib import admin

from .models import (
    Product,
    Restaurant,
    MenuItem,
    Order,
    OrderItem
)


# 1. PRODUCT ADMIN
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'name',
        'category',
        'price',
        'stock',
        'is_active'
    )

    search_fields = ('name', 'category')

    list_filter = ('category', 'is_active')


# 2. RESTAURANT ADMIN
@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'name',
        'category',
        'is_active'
    )

    search_fields = ('name', 'category')


# 3. MENU ITEM ADMIN
@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'name',
        'restaurant',
        'category',
        'price',
        'is_available'
    )

    search_fields = ('name', 'category')

    list_filter = (
        'restaurant',
        'category',
        'is_available'
    )


# 4. ORDER ITEM INLINE
class OrderItemInline(admin.TabularInline):

    model = OrderItem

    extra = 0

    readonly_fields = (
        'item_name',
        'item_type',
        'item_id',
        'price',
        'quantity',
        'subtotal'
    )


# 5. ORDER ADMIN
@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'order_id',
        'customer_name',
        'email',
        'mobile',
        'total_amount',
        'status',
        'created_at'
    )

    search_fields = (
        'order_id',
        'customer_name',
        'email',
        'mobile'
    )

    list_filter = (
        'status',
        'created_at'
    )

    readonly_fields = (
        'order_id',
        'created_at'
    )

    inlines = [OrderItemInline]


# 6. ORDER ITEM ADMIN
@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'order',
        'item_name',
        'item_type',
        'price',
        'quantity',
        'subtotal'
    )

    search_fields = (
        'item_name',
        'order__order_id'
    )

    list_filter = ('item_type',)