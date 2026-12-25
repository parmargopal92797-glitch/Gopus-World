import React, { useState } from "react";
import {
  ArrowRight,
  ShieldCheck,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Enter admin username and password.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/admin/login", {
        username: username.trim(),
        password,
      });

      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Admin login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Background effects */}
      <div style={styles.grid}></div>
      <div style={styles.redGlow}></div>
      <div style={styles.redGlowBottom}></div>

      {/* Top branding */}
      <div style={styles.topBar}>
        <div style={styles.logo}>
          <span>GOPUS</span> WORLD
        </div>

        <div style={styles.access}>
          <ShieldCheck size={15} />
          ADMIN ACCESS ONLY
        </div>
      </div>

      {/* Main */}
      <main style={styles.main}>
        <div style={styles.hero}>
          <div style={styles.globe}>
            <div style={styles.globeLine}></div>
            <div style={styles.globeLineTwo}></div>
            <div style={styles.globeDot}></div>
          </div>

          <h1 style={styles.title}>
            GOPUS <span>WORLD</span>
          </h1>

          <div style={styles.subtitle}>ADMIN PORTAL</div>

          <p style={styles.description}>
            Secure Access. Greater Control.
          </p>

          <p style={styles.smallDescription}>
            MANAGE • UPDATE • CONTROL
          </p>
        </div>

        {/* Login card */}
        <form onSubmit={handleLogin} style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.lockIcon}>
              <LockKeyhole size={24} />
            </div>

            <div>
              <h2 style={styles.cardTitle}>Admin Login</h2>
              <p style={styles.cardText}>
                Only authorized personnel can access this area.
              </p>
            </div>
          </div>

          {/* Username */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>ADMIN USERNAME</label>

            <div style={styles.inputWrapper}>
              <Mail size={18} style={styles.inputIcon} />

              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                autoComplete="username"
                style={styles.input}
              />
            </div>
          </div>

          {/* Password */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>ADMIN PASSWORD</label>

            <div style={styles.inputWrapper}>
              <LockKeyhole size={18} style={styles.inputIcon} />

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                autoComplete="current-password"
                style={styles.input}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={styles.error}>
              <X size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Remember / Forgot */}
          <div style={styles.options}>
            <label style={styles.remember}>
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              style={styles.forgot}
              onClick={() =>
                setError("Please contact the administrator to reset the password.")
              }
            >
              Forgot password?
            </button>
          </div>

          {/* Login button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.loginButton,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? (
              <>
                <ShieldCheck size={18} />
                AUTHENTICATING...
              </>
            ) : (
              <>
                LOGIN TO DASHBOARD
                <ArrowRight size={18} />
              </>
            )}
          </button>

          {/* Security text */}
          <div style={styles.security}>
            <ShieldCheck size={15} />
            UNAUTHORIZED ACCESS IS PROHIBITED
          </div>
        </form>

        {/* Bottom branding */}
        <div style={styles.bottom}>
          <div style={styles.bottomBrand}>GOPUSWORLD03</div>
          <div style={styles.bottomText}>
            EVERYTHING YOU NEED IS HERE.
          </div>
        </div>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    background:
      "radial-gradient(circle at 50% 35%, rgba(180,0,20,.18), transparent 32%), #05070a",
    color: "#fff",
    position: "relative",
    overflow: "hidden",
    fontFamily:
      "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    display: "flex",
    flexDirection: "column",
  },

  grid: {
    position: "absolute",
    inset: 0,
    opacity: 0.18,
    backgroundImage:
      "linear-gradient(rgba(255,40,60,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,40,60,.12) 1px, transparent 1px)",
    backgroundSize: "55px 55px",
    maskImage:
      "radial-gradient(circle at center, black, transparent 80%)",
  },

  redGlow: {
    position: "absolute",
    width: 500,
    height: 500,
    borderRadius: "50%",
    background: "rgba(255,20,40,.12)",
    filter: "blur(100px)",
    top: -250,
    right: -150,
  },

  redGlowBottom: {
    position: "absolute",
    width: 450,
    height: 450,
    borderRadius: "50%",
    background: "rgba(255,20,40,.09)",
    filter: "blur(100px)",
    bottom: -280,
    left: -180,
  },

  topBar: {
    position: "relative",
    zIndex: 2,
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "28px 42px",
    boxSizing: "border-box",
  },

  logo: {
    fontSize: 19,
    fontWeight: 800,
    letterSpacing: "0.03em",
  },

  access: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "#ff3348",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: "0.18em",
  },

  main: {
    position: "relative",
    zIndex: 2,
    width: "100%",
    maxWidth: 620,
    margin: "20px auto 0",
    padding: "0 24px 40px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },

  hero: {
    textAlign: "center",
    marginBottom: 28,
  },

  globe: {
    width: 72,
    height: 72,
    borderRadius: "50%",
    border: "1px solid rgba(255,45,65,.7)",
    margin: "0 auto 20px",
    position: "relative",
    boxShadow: "0 0 35px rgba(255,30,50,.2)",
  },

  globeLine: {
    position: "absolute",
    left: "50%",
    top: 3,
    bottom: 3,
    width: 1,
    background: "rgba(255,50,70,.65)",
    transform: "translateX(-50%)",
  },

  globeLineTwo: {
    position: "absolute",
    left: 5,
    right: 5,
    top: "50%",
    height: 1,
    background: "rgba(255,50,70,.65)",
    transform: "translateY(-50%)",
  },

  globeDot: {
    position: "absolute",
    inset: 13,
    border: "1px solid rgba(255,50,70,.4)",
    borderRadius: "50%",
  },

  title: {
    margin: 0,
    fontSize: "clamp(38px, 7vw, 62px)",
    lineHeight: 1,
    fontWeight: 900,
    letterSpacing: "-0.045em",
  },

  subtitle: {
    marginTop: 14,
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: "0.5em",
    color: "#ff3348",
  },

  description: {
    margin: "18px 0 0",
    fontSize: 16,
    color: "#d0d0d0",
  },

  smallDescription: {
    margin: "8px 0 0",
    fontSize: 9,
    color: "#65686d",
    letterSpacing: "0.25em",
    fontWeight: 700,
  },

  card: {
    width: "100%",
    boxSizing: "border-box",
    padding: 30,
    borderRadius: 24,
    border: "1px solid rgba(255,50,70,.25)",
    background: "rgba(10,12,17,.78)",
    boxShadow:
      "0 25px 90px rgba(0,0,0,.65), 0 0 45px rgba(255,20,40,.07)",
    backdropFilter: "blur(20px)",
  },

  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: 15,
    marginBottom: 28,
  },

  lockIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#ff3348",
    background: "rgba(255,35,55,.08)",
    border: "1px solid rgba(255,35,55,.2)",
    flexShrink: 0,
  },

  cardTitle: {
    margin: 0,
    fontSize: 22,
    fontWeight: 800,
  },

  cardText: {
    margin: "5px 0 0",
    color: "#777c84",
    fontSize: 11,
  },

  fieldGroup: {
    marginBottom: 20,
  },

  label: {
    display: "block",
    marginBottom: 8,
    color: "#777c84",
    fontSize: 9,
    fontWeight: 800,
    letterSpacing: "0.2em",
  },

  inputWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },

  inputIcon: {
    position: "absolute",
    left: 16,
    color: "#747982",
    pointerEvents: "none",
  },

  input: {
    width: "100%",
    height: 54,
    boxSizing: "border-box",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,.09)",
    background: "rgba(255,255,255,.035)",
    color: "#fff",
    outline: "none",
    padding: "0 48px",
    fontSize: 14,
  },

  eyeButton: {
    position: "absolute",
    right: 10,
    width: 38,
    height: 38,
    border: 0,
    background: "transparent",
    color: "#777c84",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  error: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    padding: "12px 14px",
    borderRadius: 12,
    background: "rgba(255,40,55,.06)",
    border: "1px solid rgba(255,40,55,.2)",
    color: "#ff7583",
    fontSize: 11,
    marginBottom: 18,
  },

  options: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    margin: "2px 0 22px",
  },

  remember: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "#898e95",
    fontSize: 11,
    cursor: "pointer",
  },

  forgot: {
    border: 0,
    background: "transparent",
    color: "#ff3b50",
    fontSize: 11,
    cursor: "pointer",
  },

  loginButton: {
    width: "100%",
    height: 55,
    border: 0,
    borderRadius: 12,
    background: "linear-gradient(90deg, #ff263d, #d9142b)",
    color: "#fff",
    fontSize: 12,
    fontWeight: 900,
    letterSpacing: "0.08em",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    boxShadow: "0 12px 35px rgba(255,25,50,.25)",
  },

  security: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 18,
    color: "#555b63",
    fontSize: 8,
    fontWeight: 800,
    letterSpacing: "0.16em",
  },

  bottom: {
    textAlign: "center",
    marginTop: 22,
  },

  bottomBrand: {
    color: "#ff3348",
    fontSize: 10,
    fontWeight: 900,
    letterSpacing: "0.35em",
  },

  bottomText: {
    marginTop: 7,
    color: "#50555c",
    fontSize: 9,
    letterSpacing: "0.18em",
  },
};