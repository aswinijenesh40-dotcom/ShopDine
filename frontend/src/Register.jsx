import { useState } from "react";
import "./Auth.css";

function Register({ onLogin }) {

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirm_password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {

    e.preventDefault();

    setError("");
    setSuccess("");

    // Password validation
    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // Confirm password validation
    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    // Mobile validation
    if (!/^[0-9]{10}$/.test(form.mobile)) {
      setError("Please enter a valid 10 digit mobile number.");
      return;
    }

    setLoading(true);

    try {

      const response = await fetch(
        "http://127.0.0.1:8000/api/register/",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.detail ||
          "Registration failed. Please try again."
        );
      }

      // Registration success
      setSuccess("Registration successful! Please login.");

      // Clear form
      setForm({
        name: "",
        email: "",
        mobile: "",
        password: "",
        confirm_password: ""
      });

      // Automatically redirect to Login page
      setTimeout(() => {
        onLogin();
      }, 1500);

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="auth-page">

      <div className="auth-card register-card">

        <h1 className="auth-logo">
          ShopDine<span>.</span>
        </h1>

        <h2>Create Account</h2>

        <p className="auth-subtitle">
          Join ShopDine and enjoy shopping!
        </p>

        {/* Error Message */}

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        {/* Success Message */}

        {success && (
          <div className="auth-success">
            {success}
          </div>
        )}

        <form onSubmit={handleRegister}>

          <label>Full Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Mobile Number</label>

          <input
            type="tel"
            name="mobile"
            placeholder="Enter 10 digit mobile number"
            value={form.mobile}
            onChange={handleChange}
            pattern="[0-9]{10}"
            maxLength="10"
            required
          />

          <label>Password</label>

          <div className="password-box">

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>

          </div>

          <label>Confirm Password</label>

          <input
            type={showPassword ? "text" : "password"}
            name="confirm_password"
            placeholder="Confirm your password"
            value={form.confirm_password}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p className="auth-switch">
          Already have an account?

          <button
            type="button"
            onClick={onLogin}
          >
            Login
          </button>

        </p>

      </div>

    </div>

  );

}

export default Register;