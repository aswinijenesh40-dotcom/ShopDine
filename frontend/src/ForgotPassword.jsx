import { useState } from "react";
import "./Auth.css";

function ForgotPassword({ onLogin }) {

  const [email, setEmail] = useState("");

  return (

    <div className="auth-page">

      <div className="auth-card">

        <h1 className="auth-logo">
          ShopDine<span>.</span>
        </h1>

        <h2>Forgot Password?</h2>

        <p className="auth-subtitle">
          Enter your registered email address.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();

            alert(
              "Password reset email functionality requires email configuration in Django backend."
            );
          }}
        >

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            type="submit"
            className="auth-submit"
          >
            Reset Password
          </button>

        </form>

        <p className="auth-switch">

          Remember your password?

          <button onClick={onLogin}>
            Login
          </button>

        </p>

      </div>

    </div>

  );
}

export default ForgotPassword;