from django.db import transaction
from .order_serializers import OrderSerializer
from django.contrib.auth import get_user_model, authenticate
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.validators import validate_email

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.authtoken.models import Token

from .models import Product, Restaurant, MenuItem

from .serializers import (
    ProductSerializer,
    RestaurantSerializer,
    MenuItemSerializer
)

User = get_user_model()


# 1. Product API
@api_view(['GET'])
def product_list(request):

    products = Product.objects.filter(is_active=True)

    serializer = ProductSerializer(products, many=True)

    return Response(serializer.data)


# 2. Restaurant API
@api_view(['GET'])
def restaurant_list(request):

    restaurants = Restaurant.objects.filter(is_active=True)

    serializer = RestaurantSerializer(restaurants, many=True)

    return Response(serializer.data)


# 3. Restaurant Food Menu API
@api_view(['GET'])
def restaurant_menu(request, restaurant_id):

    menu_items = MenuItem.objects.filter(
        restaurant_id=restaurant_id,
        is_available=True
    )

    serializer = MenuItemSerializer(menu_items, many=True)

    return Response(serializer.data)


# 4. USER REGISTRATION API
@api_view(['POST'])
def register_user(request):

    name = request.data.get('name', '').strip()
    email = request.data.get('email', '').strip().lower()
    mobile = request.data.get('mobile', '').strip()
    password = request.data.get('password', '')
    confirm_password = request.data.get('confirm_password', '')

    if not all([name, email, mobile, password, confirm_password]):
        return Response(
            {"error": "All fields are required."},
            status=400
        )

    try:
        validate_email(email)
    except ValidationError:
        return Response(
            {"error": "Enter a valid email address."},
            status=400
        )

    if len(mobile) != 10 or not mobile.isdigit():
        return Response(
            {"error": "Enter a valid 10 digit mobile number."},
            status=400
        )

    if len(password) < 8:
        return Response(
            {"error": "Password must contain at least 8 characters."},
            status=400
        )

    if password != confirm_password:
        return Response(
            {"error": "Passwords do not match."},
            status=400
        )

    if User.objects.filter(username__iexact=email).exists():
        return Response(
            {"error": "Email already registered."},
            status=400
        )

    user = User.objects.create_user(
        username=email,
        email=email,
        first_name=name,
        password=password
    )

    return Response(
        {
            "message": "Registration successful!",
            "user": {
                "id": user.id,
                "name": user.first_name,
                "email": user.email
            }
        },
        status=201
    )


# 5. USER LOGIN API
@api_view(['POST'])
def login_user(request):

    email = request.data.get('email', '').strip().lower()
    password = request.data.get('password', '')

    if not email or not password:
        return Response(
            {"error": "Email and password are required."},
            status=400
        )

    user = authenticate(
        request,
        username=email,
        password=password
    )

    if user is None:
        return Response(
            {"error": "Invalid email or password."},
            status=401
        )

    token, created = Token.objects.get_or_create(user=user)

    return Response({
        "message": "Login successful!",
        "token": token.key,
        "user": {
            "id": user.id,
            "name": user.first_name,
            "email": user.email
        }
    })


# 6. USER LOGOUT API
@api_view(['POST'])
def logout_user(request):

    token = request.auth

    if token:
        token.delete()

    return Response({
        "message": "Logout successful!"
    })
# 7. CUSTOMER ORDER API

@api_view(['POST'])
def create_order(request):

    serializer = OrderSerializer(data=request.data)

    if serializer.is_valid():

        try:
            with transaction.atomic():

                order = serializer.save()

            return Response(
                {
                    "message": "Order placed successfully!",
                    "order_id": order.order_id,
                    "customer_name": order.customer_name,
                    "total_amount": str(order.total_amount),
                    "status": order.status,
                    "items": OrderSerializer(order).data['items']
                },
                status=201
            )

        except Exception as e:

            return Response(
                {"error": "Unable to place order."},
                status=500
            )

    return Response(
        serializer.errors,
        status=400
    )