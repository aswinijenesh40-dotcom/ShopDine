import { useState, useEffect } from "react";
import "./App.css";

import Login from "./Login.jsx";
import Register from "./Register.jsx";
import ForgotPassword from "./ForgotPassword.jsx";

function App() {

  // CART STATES
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  // ORDER STATES
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [orderTotal, setOrderTotal] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  // SEARCH
  const [search, setSearch] = useState("");

  // AUTHENTICATION STATES
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("shopdine_user") || "null"
      );
    } catch {
      return null;
    }
  });

  // CUSTOMER
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    mobile: "",
    address: ""
  });

  // PRODUCTS
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // RESTAURANTS
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantLoading, setRestaurantLoading] = useState(true);
  const [restaurantError, setRestaurantError] = useState("");

  // RESTAURANT MENU
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState("");

  // FETCH PRODUCTS
  useEffect(() => {

    fetch("http://127.0.0.1:8000/api/products/")

      .then(response => {
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        return response.json();
      })

      .then(data => {
        setProducts(data);
        setLoading(false);
      })

      .catch(error => {
        console.error(error);
        setError("Unable to load products.");
        setLoading(false);
      });

  }, []);

  // FETCH RESTAURANTS
  useEffect(() => {

    fetch("http://127.0.0.1:8000/api/restaurants/")

      .then(response => {
        if (!response.ok) {
          throw new Error("Failed to fetch restaurants");
        }

        return response.json();
      })

      .then(data => {
        setRestaurants(data);
        setRestaurantLoading(false);
      })

      .catch(error => {
        console.error(error);
        setRestaurantError("Unable to load restaurants.");
        setRestaurantLoading(false);
      });

  }, []);

  // EXPLORE RESTAURANT MENU
  const exploreMenu = async (restaurant) => {

    setSelectedRestaurant(restaurant);
    setMenuItems([]);
    setMenuLoading(true);
    setMenuError("");

    try {

      const response = await fetch(
        `http://127.0.0.1:8000/api/restaurants/${restaurant.id}/menu/`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch menu");
      }

      const data = await response.json();

      setMenuItems(data);

    } catch (error) {

      console.error(error);
      setMenuError("Unable to load food menu.");

    } finally {

      setMenuLoading(false);

    }

  };

  // ADD TO CART
  const addToCart = (item, type) => {

    setCart(previousCart => {

      const existingItem = previousCart.find(
        cartItem =>
          cartItem.id === item.id &&
          cartItem.cartType === type
      );

      if (existingItem) {

        return previousCart.map(cartItem =>
          cartItem.cartId === existingItem.cartId
            ? {
                ...cartItem,
                quantity: cartItem.quantity + 1
              }
            : cartItem
        );

      }

      return [
        ...previousCart,
        {
          ...item,
          cartType: type,
          quantity: 1,
          cartId: `${type}-${item.id}-${Date.now()}`
        }
      ];

    });

    alert(item.name + " added to cart!");

  };

  // SEARCH
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  // CART TOTAL
  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  // CART COUNT
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // INCREASE QUANTITY
  const increaseQuantity = (cartId) => {

    setCart(previousCart =>
      previousCart.map(item =>
        item.cartId === cartId
          ? {
              ...item,
              quantity: item.quantity + 1
            }
          : item
      )
    );

  };

  // DECREASE QUANTITY
  const decreaseQuantity = (cartId) => {

    setCart(previousCart =>
      previousCart.map(item =>
        item.cartId === cartId
          ? {
              ...item,
              quantity: Math.max(1, item.quantity - 1)
            }
          : item
      )
    );

  };

  // REMOVE ITEM
  const removeItem = (cartId) => {

    setCart(previousCart =>
      previousCart.filter(item => item.cartId !== cartId)
    );

  };

// PLACE ORDER - DJANGO API INTEGRATION

const placeOrder = async (e) => {

  e.preventDefault();

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  setPlacingOrder(true);

  try {

    // CUSTOMER + CART DATA

    const orderData = {

      customer_name: customer.name,

      email: customer.email,

      mobile: customer.mobile,

      address: customer.address,

      items: cart.map(item => ({

        item_name: item.name,

        item_type:
          item.cartType === "food" ? "Food" : "Product",

        item_id: item.id,

        price: Number(item.price).toFixed(2),

        quantity: item.quantity

      }))

    };


    // SEND DATA TO DJANGO

    const response = await fetch(
      "http://127.0.0.1:8000/api/orders/",
      {

        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify(orderData)

      }
    );


    const data = await response.json();


    // CHECK RESPONSE

    if (!response.ok) {

      console.error("Order Error:", data);

      throw new Error(JSON.stringify(data));

    }


    // STORE DJANGO RESPONSE

    setOrderId(data.order_id);

    setOrderTotal(data.total_amount);


    // CLEAR CART

    setCart([]);

    setShowCheckout(false);

    setShowCart(false);


    // SHOW SUCCESS PAGE

    setOrderSuccess(true);

    window.scrollTo(0, 0);

    alert("Order placed successfully!");


  } catch (error) {

    console.error("Order placement failed:", error);

    alert(
      "Unable to place order. Please try again.\n" +
      error.message
    );

  } finally {

    setPlacingOrder(false);

  }

};

  // CUSTOMER INPUT
  const handleCustomerChange = (e) => {

    setCustomer({
      ...customer,
      [e.target.name]: e.target.value
    });

  };

  // LOGOUT
  const handleLogout = async () => {

    const token = localStorage.getItem("shopdine_token");

    try {

      if (token) {

        await fetch(
          "http://127.0.0.1:8000/api/logout/",
          {
            method: "POST",

            headers: {
              "Authorization": `Token ${token}`
            }
          }
        );

      }

    } catch (error) {

      console.error("Logout error:", error);

    } finally {

      localStorage.removeItem("shopdine_token");
      localStorage.removeItem("shopdine_user");

      setCurrentUser(null);

      alert("Logged out successfully!");

    }

  };

  // LOGIN SUCCESS
  const handleLoginSuccess = (user) => {

    setCurrentUser(user);

    setShowLogin(false);
    setShowRegister(false);
    setShowForgotPassword(false);

    window.scrollTo(0, 0);

  };

  return (

    <div className="app">

      {/* =========================
          LOGIN PAGE
      ========================= */}

      {showLogin && (

        <Login

          onLoginSuccess={handleLoginSuccess}

          onRegister={() => {
            setShowLogin(false);
            setShowRegister(true);
          }}

          onForgotPassword={() => {
            setShowLogin(false);
            setShowForgotPassword(true);
          }}

        />

      )}

      {/* =========================
          REGISTER PAGE
      ========================= */}

      {showRegister && (

        <Register

          onLogin={() => {
            setShowRegister(false);
            setShowLogin(true);
          }}

        />

      )}

      {/* =========================
          FORGOT PASSWORD PAGE
      ========================= */}

      {showForgotPassword && (

        <ForgotPassword

          onLogin={() => {
            setShowForgotPassword(false);
            setShowLogin(true);
          }}

        />

      )}

      {/* =========================
          ORDER SUCCESS PAGE
      ========================= */}

      {orderSuccess && (

        <section className="success-page">

          <div className="success-card">

            <div style={{
              fontSize: "65px",
              color: "green"
            }}>
              ✓
            </div>

            <h1>Order Placed Successfully!</h1>

            <p>
              Thank you for ordering with ShopDine.
            </p>

            <h3>Your Order ID</h3>

            <h2 style={{ color: "#16a34a" }}>
              {orderId}
            </h2>
            {/* ORDER TOTAL */}

<h3>Order Total</h3>

<h2 style={{ color: "#16a34a" }}>
  ₹{Number(orderTotal).toFixed(2)}
</h2>

            <p>
              Your order has been received successfully.
            </p>

            <button
              onClick={() => {

                setOrderSuccess(false);

                setCustomer({
                  name: "",
                  email: "",
                  mobile: "",
                  address: ""
                });

              }}
            >
              Continue Shopping →
            </button>

          </div>

        </section>

      )}

      {/* =========================
          CHECKOUT PAGE
      ========================= */}

      {showCheckout && !orderSuccess && (

        <section className="checkout-page">

          <button
            className="back-btn"
            onClick={() => setShowCheckout(false)}
          >
            ← Back to Cart
          </button>

          <h1>Checkout 💳</h1>

          <div className="checkout-container">

            {/* CUSTOMER DETAILS */}

            <div className="checkout-form">

              <h2>Customer Details</h2>

              <form onSubmit={placeOrder}>

                <label>Customer Name</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={customer.name}
                  onChange={handleCustomerChange}
                  required
                />

                <label>Email Address</label>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={customer.email}
                  onChange={handleCustomerChange}
                  required
                />

                <label>Mobile Number</label>

                <input
                  type="tel"
                  name="mobile"
                  placeholder="Enter 10 digit mobile number"
                  value={customer.mobile}
                  onChange={handleCustomerChange}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  required
                />

                <label>Delivery Address</label>

                <textarea
                  name="address"
                  placeholder="Enter your complete delivery address"
                  value={customer.address}
                  onChange={handleCustomerChange}
                  rows="4"
                  required
                />

                <button
  type="submit"
  className="place-order-btn"
  disabled={placingOrder}
>
  {placingOrder
    ? "Processing Order..."
    : "Place Order ✓"}
</button>

              </form>

            </div>

            {/* ORDER SUMMARY */}

            <div className="order-summary">

              <h2>Order Summary 🛒</h2>

              {cart.map(item => (

                <div
                  className="summary-item"
                  key={item.cartId}
                >

                  <div>
                    <h4>{item.name}</h4>
                    <p>Quantity: {item.quantity}</p>
                  </div>

                  <h4>
                    ₹{(
                      Number(item.price) * item.quantity
                    ).toFixed(2)}
                  </h4>

                </div>

              ))}

              <hr />

              <h2>
                Total Amount: ₹{cartTotal.toFixed(2)}
              </h2>

              <p>Payment Method: Cash on Delivery</p>

            </div>

          </div>

        </section>

      )}

      {/* =========================
          NORMAL WEBSITE
      ========================= */}

      {!showCheckout &&
       !orderSuccess &&
       !showCart &&
       !showLogin &&
       !showRegister &&
       !showForgotPassword && (

        <>

          {/* NAVBAR */}

          <header className="navbar">

            <h1 className="logo">
              ShopDine<span>.</span>
            </h1>

            <nav>
              <a href="#home">Home</a>
              <a href="#products">Products</a>
              <a href="#restaurants">Restaurants</a>
              <a href="#contact">Contact</a>
            </nav>

            <div className="nav-actions">

              {/* LOGIN / LOGOUT */}

              {currentUser ? (

                <>

                  <span className="welcome-user">
                    Hi, {currentUser.name}
                  </span>

                  <button
                    className="login-btn"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>

                </>

              ) : (

                <button
                  className="login-btn"
                  onClick={() => setShowLogin(true)}
                >
                  👤 Login
                </button>

              )}

              {/* CART */}

              <button
                className="cart-btn"
                onClick={() => setShowCart(true)}
              >
                🛒 Cart ({cartCount})
              </button>

            </div>

          </header>

          {/* HERO */}

          <section className="hero" id="home">

            <div className="hero-content">

              <p className="tagline">
                WELCOME TO SHOPDINE
              </p>

              <h2>
                Everything You Love,
                <br />
                <span>All in One Place.</span>
              </h2>

              <p className="hero-description">
                Discover amazing products and delicious food
                from your favourite restaurants.
              </p>

              <a href="#products" className="shop-btn">
                Explore Now →
              </a>

            </div>

            <div className="hero-image">

              <img
                src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=700"
                alt="Delicious food"
              />

            </div>

          </section>

          {/* SEARCH */}

          <section className="search-section">

            <input
              type="text"
              placeholder="Search your favourite products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <button>Search</button>

          </section>

          {/* PRODUCTS */}

          <section className="section" id="products">

            <div className="section-heading">

              <div>
                <p className="small-title">
                  SHOP ONLINE
                </p>

                <h2>Popular Products</h2>
              </div>

              <a href="#products">
                View All →
              </a>

            </div>

            {loading && <p>Loading products...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && (

              <div className="card-container">

                {filteredProducts.map(product => (

                  <div
                    className="product-card"
                    key={product.id}
                  >

                    <img
                      src={
                        product.image_url ||
                        "https://placehold.co/500x350?text=No+Image"
                      }
                      alt={product.name}
                    />

                    <div className="card-details">

                      <p className="category">
                        {product.category}
                      </p>

                      <h3>{product.name}</h3>

                      <p>{product.description}</p>

                      <div className="card-bottom">

                        <h3>₹{product.price}</h3>

                        <button
                          onClick={() =>
                            addToCart(product, "product")
                          }
                          disabled={product.stock === 0}
                        >
                          {product.stock === 0
                            ? "Out of Stock"
                            : "Add +"}
                        </button>

                      </div>

                    </div>

                  </div>

                ))}

                {filteredProducts.length === 0 && (
                  <p>No products found.</p>
                )}

              </div>

            )}

          </section>

          {/* RESTAURANTS */}

          <section
            className="section restaurant-section"
            id="restaurants"
          >

            <div className="section-heading">

              <div>
                <p className="small-title">
                  ORDER YOUR FAVOURITE FOOD
                </p>

                <h2>Popular Restaurants</h2>
              </div>

              <a href="#restaurants">
                View All →
              </a>

            </div>

            {restaurantLoading && (
              <p>Loading restaurants...</p>
            )}

            {restaurantError && (
              <p>{restaurantError}</p>
            )}

            {!restaurantLoading && !restaurantError && (

              <div className="card-container">

                {restaurants.map(restaurant => (

                  <div
                    className="restaurant-card"
                    key={restaurant.id}
                  >

                    <img
                      src={
                        restaurant.image_url ||
                        "https://placehold.co/500x350?text=Restaurant"
                      }
                      alt={restaurant.name}
                    />

                    <div className="card-details">

                      <h3>{restaurant.name}</h3>

                      <p>{restaurant.category}</p>

                      <p>{restaurant.description}</p>

                      <button
                        onClick={() => exploreMenu(restaurant)}
                      >
                        Explore Menu →
                      </button>

                    </div>

                  </div>

                ))}

                {restaurants.length === 0 && (
                  <p>No restaurants available.</p>
                )}

              </div>

            )}

          </section>

          {/* RESTAURANT MENU */}

          {selectedRestaurant && (

            <section
              className="section menu-section"
              id="menu"
            >

              <div className="section-heading">

                <h2>
                  {selectedRestaurant.name} - Menu
                </h2>

                <button
                  onClick={() => {
                    setSelectedRestaurant(null);
                    setMenuItems([]);
                  }}
                >
                  ✕ Close Menu
                </button>

              </div>

              {menuLoading && (
                <p>Loading food menu...</p>
              )}

              {menuError && (
                <p>{menuError}</p>
              )}

              {!menuLoading && !menuError && (

                <div className="card-container">

                  {menuItems.map(item => (

                    <div
                      className="product-card"
                      key={item.id}
                    >

                      <img
                        src={
                          item.image_url ||
                          "https://placehold.co/500x350?text=Food"
                        }
                        alt={item.name}
                      />

                      <div className="card-details">

                        <p className="category">
                          {item.category}
                        </p>

                        <h3>{item.name}</h3>

                        <p>{item.description}</p>

                        <div className="card-bottom">

                          <h3>₹{item.price}</h3>

                          <button
                            onClick={() =>
                              addToCart(item, "food")
                            }
                            disabled={!item.is_available}
                          >
                            {item.is_available
                              ? "Add +"
                              : "Unavailable"}
                          </button>

                        </div>

                      </div>

                    </div>

                  ))}

                  {menuItems.length === 0 && (
                    <p>No food items available.</p>
                  )}

                </div>

              )}

            </section>

          )}

          {/* CART SUMMARY */}

          <section className="section">

            <div className="section-heading">
              <h2>Cart Summary</h2>
            </div>

            {cart.length === 0 ? (

              <p>
                Your cart is empty. Start shopping!
              </p>

            ) : (

              <div className="cart-summary">

                {cart.map(item => (

                  <div
                    className="cart-item"
                    key={item.cartId}
                  >

                    <div>

                      <h3>{item.name}</h3>

                      <p>
                        Quantity: {item.quantity}
                      </p>

                    </div>

                    <h3>
                      ₹{(
                        Number(item.price) * item.quantity
                      ).toFixed(2)}
                    </h3>

                    <button
                      onClick={() => removeItem(item.cartId)}
                    >
                      Remove
                    </button>

                  </div>

                ))}

                <h2>
                  Total Amount: ₹{cartTotal.toFixed(2)}
                </h2>

              </div>

            )}

          </section>

          {/* FOOTER */}

          <footer id="contact">

            <h2>
              ShopDine<span>.</span>
            </h2>

            <p>
              Shop Smart. Eat Fresh. Live Better.
            </p>

            <p>
              © 2026 ShopDine. All Rights Reserved.
            </p>

          </footer>

        </>

      )}

      {/* =========================
          CART PAGE
      ========================= */}

      {showCart && !showCheckout && !orderSuccess && (

        <section className="cart-page">

          <button
            className="back-btn"
            onClick={() => setShowCart(false)}
          >
            ← Continue Shopping
          </button>

          <h1>My Shopping Cart 🛒</h1>

          {cart.length === 0 ? (

            <h3>Your cart is empty!</h3>

          ) : (

            <div className="cart-container">

              {cart.map(item => (

                <div
                  className="cart-item"
                  key={item.cartId}
                >

                  <div>

                    <h3>{item.name}</h3>

                    <p>
                      {item.cartType === "food"
                        ? "Restaurant Food"
                        : "Shopping Product"}
                    </p>

                    <h3>
                      ₹{Number(item.price).toFixed(2)}
                    </h3>

                    <p>
                      Subtotal: ₹{(
                        Number(item.price) * item.quantity
                      ).toFixed(2)}
                    </p>

                  </div>

                  <div className="quantity-controls">

                    <button
                      onClick={() =>
                        decreaseQuantity(item.cartId)
                      }
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        increaseQuantity(item.cartId)
                      }
                    >
                      +
                    </button>

                  </div>

                  <button
                    onClick={() => removeItem(item.cartId)}
                    style={{
                      background: "#dc2626",
                      color: "white",
                      padding: "10px 15px",
                      borderRadius: "6px"
                    }}
                  >
                    Remove
                  </button>

                </div>

              ))}

              <div className="cart-total">

                <h2>
                  Total: ₹{cartTotal.toFixed(2)}
                </h2>

                <button
                  className="checkout-btn"
                  onClick={() => setShowCheckout(true)}
                >
                  Proceed to Checkout →
                </button>

              </div>

            </div>

          )}

        </section>

      )}

    </div>

  );

}

export default App;