from django.urls import path
from . import views

urlpatterns = [

    # Product
    path(
        'products/',
        views.product_list,
        name='product_list'
    ),

    # Restaurants
    path(
        'restaurants/',
        views.restaurant_list,
        name='restaurant_list'
    ),

    # Restaurant Menu
    path(
        'restaurants/<int:restaurant_id>/menu/',
        views.restaurant_menu,
        name='restaurant_menu'
    ),

    # User Registration
    path(
        'register/',
        views.register_user,
        name='register'
    ),

    # User Login
    path(
        'login/',
        views.login_user,
        name='login'
    ),

    # User Logout
    path(
        'logout/',
        views.logout_user,
        name='logout'
    ),
        # Customer Order
    path(
        'orders/',
        views.create_order,
        name='create_order'
    ),

]