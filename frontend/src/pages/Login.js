import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  LockKey,
  Eye,
  EyeSlash,
  Warning,
  ArrowRight,
  ShieldCheck,
  Sparkle,
} from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [mode, setMode] = useState("signin");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccess("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanUsername = username.trim();

    if (!cleanUsername) {
      setError("Please enter your username.");
      return;
    }

    if (cleanUsername.length < 3) {
      setError("Username must contain at least 3 characters.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      if (mode === "signin") {
        await login(cleanUsername, password, rememberMe);

  window.location.href = "/dashboard";
      } else {
        await register(cleanUsername, password);

        setSuccess(
          "Account created successfully. You can now sign in to GOPUSWORLD03."
        );

        setMode("signin");
        setPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      const detail = err?.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item?.msg || "Invalid input")
            .join(" ")
        );
      } else if (typeof detail === "string") {
        setError(detail);
      } else if (detail && typeof detail === "object") {
        setError(
          detail.msg ||
            "Unable to create your account. Please try again."
        );
      } else {
        setError(
          err?.message ||
            "Unable to create your account. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gw-login-page">
      {/* BACKGROUND */}
      <div className="gw-login-grid" />
      <div className="gw-login-glow gw-login-glow-one" />
      <div className="gw-login-glow gw-login-glow-two" />
      <div className="gw-login-scanline" />

      <div className="gw-login-shell">

        {/* LEFT SIDE */}
        <section className="gw-login-hero">

          <div className="gw-login-brand">
            <div className="gw-login-brand-mark">
              03
            </div>

            <div>
              <div className="gw-login-brand-title">
                GOPUSWORLD03
              </div>

              <div className="gw-login-brand-sub">
                YOUR DIGITAL WORLD
              </div>
            </div>
          </div>

          <div className="gw-login-hero-copy">

            <div className="gw-login-kicker">
              <Sparkle size={15} weight="fill" />
              SECURE ENTRY
            </div>

            <h1>
              EVERYTHING
              <br />
              <span>YOU NEED</span>
              <br />
              IS HERE.
            </h1>

            <p>
              One secure gateway for your personal space, movies,
              games and everything else you choose to keep inside
              GOPUSWORLD03.
            </p>

          </div>

          <div className="gw-login-feature-row">

            <div>
              <ShieldCheck size={17} />
              <span>PRIVATE ACCESS</span>
            </div>

            <div>
              <span>01</span>
              <small>IDENTITY</small>
            </div>

            <div>
              <span>02</span>
              <small>CONTENT</small>
            </div>

            <div>
              <span>03</span>
              <small>YOUR WORLD</small>
            </div>

          </div>

        </section>

        {/* RIGHT SIDE */}
        <section className="gw-login-card">

          <div className="gw-login-card-topline" />

          <div className="gw-login-card-head">

            <span>
              {mode === "signin"
                ? "WELCOME BACK"
                : "JOIN GOPUSWORLD03"}
            </span>

            <h2>
              {mode === "signin"
                ? "Enter your account"
                : "Create your account"}
            </h2>

            <p>
              {mode === "signin"
                ? "Sign in with your username and password."
                : "Create your private GOPUSWORLD03 account."}
            </p>

          </div>

          {/* ERROR */}
          {error ? (
            <div className="gw-login-error">
              <Warning size={18} />
              <span>{error}</span>
            </div>
          ) : null}

          {/* SUCCESS */}
          {success ? (
            <div
              className="gw-login-error"
              style={{
                borderColor: "rgba(70, 255, 160, 0.45)",
                color: "#65ffad",
              }}
            >
              <ShieldCheck size={18} />
              <span>{success}</span>
            </div>
          ) : null}

          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="gw-login-form"
          >

            {/* USERNAME */}
            <label className="gw-login-field">

              <span>USERNAME</span>

              <div className="gw-login-input-wrap">

                <User size={19} />

                <input
                  type="text"
                  value={username}
                  onChange={(event) =>
                    setUsername(event.target.value)
                  }
                  placeholder="Enter your username"
                  autoComplete="username"
                  maxLength={40}
                />

              </div>

            </label>

            {/* PASSWORD */}
            <label className="gw-login-field">

              <span>PASSWORD</span>

              <div className="gw-login-input-wrap">

                <LockKey size={19} />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete={
                    mode === "signin"
                      ? "current-password"
                      : "new-password"
                  }
                  maxLength={100}
                />

                <button
                  type="button"
                  className="gw-login-eye"
                  onClick={() =>
                    setShowPassword(
                      (value) => !value
                    )
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeSlash size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </label>

            {/* CONFIRM PASSWORD */}
            {mode === "signup" ? (
              <label className="gw-login-field">

                <span>CONFIRM PASSWORD</span>

                <div className="gw-login-input-wrap">

                  <LockKey size={19} />

                  <input
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(
                        event.target.value
                      )
                    }
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    maxLength={100}
                  />

                  <button
                    type="button"
                    className="gw-login-eye"
                    onClick={() =>
                      setShowConfirmPassword(
                        (value) => !value
                      )
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeSlash size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>

              </label>
            ) : null}

            {/* REMEMBER ME */}
            {mode === "signin" ? (
              <div className="gw-login-options">

                <label className="gw-login-remember">

                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) =>
                      setRememberMe(
                        event.target.checked
                      )
                    }
                  />

                  <span className="gw-login-checkmark" />

                  <span>REMEMBER ME</span>

                </label>

                <button
                  type="button"
                  className="gw-login-link"
                  onClick={() =>
                    setError(
                      "Password recovery will be added next."
                    )
                  }
                >
                  FORGOT PASSWORD?
                </button>

              </div>
            ) : null}

            {/* SUBMIT */}
            <button
              className="gw-login-submit"
              type="submit"
              disabled={loading}
            >

              <span>
                {loading
                  ? mode === "signin"
                    ? "SIGNING IN..."
                    : "CREATING ACCOUNT..."
                  : mode === "signin"
                  ? "SIGN IN TO GOPUSWORLD03"
                  : "CREATE GOPUSWORLD03 ACCOUNT"}
              </span>

              <ArrowRight size={19} />

            </button>

          </form>

          {/* SIGN IN / SIGN UP SWITCH */}
          <div
            style={{
              marginTop: "24px",
              textAlign: "center",
              fontSize: "13px",
              color: "rgba(255,255,255,0.58)",
            }}
          >

            {mode === "signin" ? (
              <>
                DON'T HAVE AN ACCOUNT?{" "}

                <button
                  type="button"
                  onClick={() =>
                    switchMode("signup")
                  }
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ff2038",
                    fontWeight: 800,
                    cursor: "pointer",
                    letterSpacing: "1px",
                  }}
                >
                  SIGN UP
                </button>
              </>
            ) : (
              <>
                ALREADY HAVE AN ACCOUNT?{" "}

                <button
                  type="button"
                  onClick={() =>
                    switchMode("signin")
                  }
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ff2038",
                    fontWeight: 800,
                    cursor: "pointer",
                    letterSpacing: "1px",
                  }}
                >
                  SIGN IN
                </button>
              </>
            )}

          </div>

          {/* SECURITY NOTE */}
          <div className="gw-login-note">

            <ShieldCheck size={15} />

            <span>
              Your account is protected by GOPUSWORLD03
              authentication.
            </span>

          </div>

        </section>

      </div>
    </div>
  );
}