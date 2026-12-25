import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Film,
  Gamepad2,
  Github,
  Instagram,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Phone,
  Send,
  Shield,
  Sun,
  UserRound,
  X,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: CalendarDays },
  { label: "Personal", path: "/dashboard/personal", icon: UserRound },
  { label: "Movies", path: "/dashboard/movies", icon: Film },
  { label: "Games", path: "/dashboard/games", icon: Gamepad2 },
  { label: "Contact Me", path: "/dashboard/contact", icon: MessageCircle },
];

function UserShell({ children, pageTitle, pageKicker }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("gw-light-mode", !darkMode);
    document.body.classList.toggle("gw-dark-mode", darkMode);

    return () => {
      document.body.classList.remove("gw-light-mode");
      document.body.classList.remove("gw-dark-mode");
    };
  }, [darkMode]);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="gw-user-app">
      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <div
          className="gw-mobile-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`gw-user-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="gw-user-logo-block">
          <div className="gw-user-logo">03</div>

          <div className="gw-user-brand-text">
            <strong>GOPUSWORLD03</strong>
            <span>PRIVATE WORLD</span>
          </div>

          <button
            className="gw-mobile-close"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* USER PROFILE */}
        <div className="gw-user-profile-mini">
          <div className="gw-user-avatar">
            {(user?.name || user?.username || "U")
              .charAt(0)
              .toUpperCase()}
          </div>

          <div>
            <strong>{user?.name || user?.username || "User"}</strong>
            <span>STUDENT</span>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="gw-user-nav">
          {navItems.map(({ label, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setMobileOpen(false)}
              className={`gw-user-nav-item ${
                location.pathname === path ? "active" : ""
              }`}
            >
              <Icon size={19} />
              <span>{label}</span>
              <ArrowRight size={15} />
            </Link>
          ))}
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="gw-user-sidebar-bottom">
          <div className="gw-user-secure-line">
            <Shield size={14} />
            SESSION SECURE
          </div>

          <button
            className="gw-user-logout"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            SIGN OUT
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="gw-user-main">
        {/* TOP HEADER */}
        <header className="gw-user-header">
          <div className="gw-mobile-header-left">
            <button
              className="gw-mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
          </div>

          <div className="gw-header-title">
            <div className="gw-user-kicker">
              {pageKicker || "GOPUSWORLD03"}
            </div>
            <h1>{pageTitle}</h1>
          </div>

          <div className="gw-header-actions">
            <button
              className="gw-header-icon"
              onClick={() => setDarkMode((value) => !value)}
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <button className="gw-header-icon">
              <Bell size={19} />
            </button>

            <div className="gw-header-divider" />

            <div className="gw-header-profile">
              <div className="gw-header-avatar">
                {(user?.name || user?.username || "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="gw-header-user-info">
                <strong>
                  {user?.name || user?.username || "User"}
                </strong>
                <span>STUDENT</span>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="gw-user-content">
          {children}
        </div>
      </main>
    </div>
  );
}

/* =========================================================
   DASHBOARD HOME
========================================================= */

function DashboardHome() {
  const { user } = useAuth();
  const [site, setSite] = useState(null);

  useEffect(() => {
    api
      .get("/site/status")
      .then((response) => setSite(response.data))
      .catch(() => {});
  }, []);
    return (
    <UserShell
      pageTitle={`Welcome back, ${user?.name || user?.username || "User"}`}
      pageKicker="DASHBOARD"
    >

      {/* WELCOME */}
      <section className="gw-dashboard-welcome">

        <div>
          <div className="gw-section-label">
            GOPUSWORLD03
          </div>

          <h2>Everything you need is here.</h2>

          <p>
            Your personal gateway to everything available
            inside GOPUSWORLD03.
          </p>

          {site?.announcement && (
            <div className="gw-dashboard-announcement">
              {site.announcement}
            </div>
          )}
        </div>

        <div className="gw-dashboard-welcome-mark">
          03
        </div>

      </section>

      {/* STATISTICS */}
      <section className="gw-stat-grid">

        <div className="gw-stat-card">
          <span>MY SECTIONS</span>
          <strong>04</strong>
          <UserRound size={22} />
        </div>

        <div className="gw-stat-card">
          <span>MOVIES</span>
          <strong>→</strong>
          <Film size={22} />
        </div>

        <div className="gw-stat-card">
          <span>GAMES</span>
          <strong>→</strong>
          <Gamepad2 size={22} />
        </div>

        <div className="gw-stat-card">
          <span>ACCOUNT</span>
          <strong>01</strong>
          <Shield size={22} />
        </div>

      </section>

      {/* QUICK ACCESS */}
      <section className="gw-dashboard-section">

        <div className="gw-dashboard-section-head">
          <div>
            <span>QUICK ACCESS</span>
            <h2>Explore your world</h2>
          </div>

          <span className="gw-section-count">
            05 SECTIONS
          </span>
        </div>

        <div className="gw-dashboard-access-grid">

          {navItems
            .filter((item) => item.label !== "Dashboard")
            .map(({ label, path, icon: Icon }, index) => (
              <Link
                key={path}
                to={path}
                className="gw-dashboard-access-card"
              >

                <div className="gw-access-top">
                  <span>0{index + 1}</span>
                  <Icon size={22} />
                </div>

                <div>
                  <h3>{label}</h3>

                  <p>
                    {label === "Personal"
                      ? "Your private space"
                      : label === "Movies"
                      ? "Your movie collection"
                      : label === "Games"
                      ? "Your game collection"
                      : "Connect with me"}
                  </p>
                </div>

                <ArrowRight size={18} />

              </Link>
            ))}

          <a
            href="https://shiya.kesug.com/?i=1"
            target="_blank"
            rel="noopener noreferrer"
            className="gw-dashboard-access-card gw-phone-info-card"
          >
            <div className="gw-access-top">
              <span>05</span>
              <Phone size={22} />
            </div>

            <div>
              <h3>Phone Number Info</h3>
              <p>Open the phone information service</p>
            </div>

            <ExternalLink size={18} />
          </a>

        </div>
      </section>

      {/* BOTTOM INFO */}
      <section className="gw-dashboard-bottom-grid">

        <div className="gw-dashboard-info-card">
          <div className="gw-info-icon">
            <Shield size={21} />
          </div>

          <div>
            <span>ACCOUNT STATUS</span>
            <h3>Active Member</h3>
            <p>Your GOPUSWORLD03 session is secure.</p>
          </div>
        </div>

        <div className="gw-dashboard-info-card">
          <div className="gw-info-icon">
            <CalendarDays size={21} />
          </div>

          <div>
            <span>YOUR SPACE</span>
            <h3>Private Dashboard</h3>
            <p>Content available to your account appears here.</p>
          </div>
        </div>

      </section>

    </UserShell>
  );
}

/* =========================================================
   PERSONAL
========================================================= */

function PersonalPage() {
  const { user } = useAuth();
  const [allowed, setAllowed] = useState(null);

  useEffect(() => {
    api
      .get("/content")
      .then((response) =>
        setAllowed(Boolean(response.data?.personal_access))
      )
      .catch(() => setAllowed(false));
  }, []);

  return (
    <UserShell
      pageTitle="Personal"
      pageKicker="PRIVATE SECTION"
    >

      <section className="gw-empty-section">

        {allowed ? (
          <>
            <div className="gw-placeholder-image">
              <UserRound size={65} />
            </div>

            <div className="gw-empty-badge">
              ACCESS GRANTED
            </div>

            <h2>
              {user?.name || user?.username}'s personal space
            </h2>

            <p>
              This space is intentionally empty for now.
              Content can be added later.
            </p>
          </>
        ) : (
          <>
            <div className="gw-lock-visual">
              <Shield size={55} />
            </div>

            <div className="gw-empty-badge">
              PRIVATE / LOCKED
            </div>

            <h2>
              Personal access is not enabled.
            </h2>

            <p>
              The administrator has not granted access
              to this section for your account.
            </p>
          </>
        )}

      </section>

    </UserShell>
  );
}
/* =========================================================
   MOVIES / GAMES
========================================================= */

function ContentPage({ type }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const isMovies = type === "movies";
  const title = isMovies ? "Movies" : "Games";
  const Icon = isMovies ? Film : Gamepad2;

  useEffect(() => {
    let alive = true;

    setLoading(true);

    api
      .get("/content", { params: { type } })
      .then((response) => {
        if (alive) {
          setItems(response.data?.items || []);
        }
      })
      .catch(() => {
        if (alive) {
          setItems([]);
        }
      })
      .finally(() => {
        if (alive) {
          setLoading(false);
        }
      });

    return () => {
      alive = false;
    };
  }, [type]);

  return (
    <UserShell
      pageTitle={title}
      pageKicker={`GOPUSWORLD03 / ${title.toUpperCase()}`}
    >

      <section className="gw-content-page-head">

        <div>
          <div className="gw-user-chip">
            <Icon size={15} />
            {title.toUpperCase()}
          </div>

          <h2>
            Choose what you want to open.
          </h2>

          <p>
            Content added from the admin panel appears here automatically.
          </p>
        </div>

        <div className="gw-content-count">
          {String(items.length).padStart(2, "0")} ITEMS
        </div>

      </section>

      <section className="gw-content-table-wrap">

        {loading ? (
          <div className="gw-content-empty">
            Loading {title.toLowerCase()}...
          </div>
        ) : items.length === 0 ? (
          <div className="gw-content-empty">

            <Icon size={42} />

            <strong>
              No {title.toLowerCase()} added yet.
            </strong>

            <span>
              When the administrator adds content,
              it will appear here.
            </span>

          </div>
        ) : (
          <div className="gw-content-list">

            {items.map((item, index) => (
              <a
                className="gw-content-row"
                href={item.url}
                target="_blank"
                rel="noreferrer"
                key={item.content_id || index}
              >

                <div className="gw-content-index">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="gw-content-icon">
                  <Icon size={20} />
                </div>

                <div className="gw-content-info">
                  <strong>
                    {item.title}
                  </strong>

                  <span>
                    {item.description ||
                      `Open ${title.toLowerCase()} link`}
                  </span>
                </div>

                <ExternalLink size={17} />

              </a>
            ))}

          </div>
        )}

      </section>

    </UserShell>
  );
}
/* =========================================================
   CONTACT
========================================================= */

function ContactPage() {
  const [links, setLinks] = useState({});

  useEffect(() => {
    api
      .get("/site/status")
      .then((response) =>
        setLinks(response.data?.contact_links || {})
      )
      .catch(() => {});
  }, []);

  const contacts = [
    {
      label: "Instagram",
      key: "instagram",
      icon: Instagram,
      fallback: "#",
    },
    {
      label: "Telegram",
      key: "telegram",
      icon: Send,
      fallback: "#",
    },
    {
      label: "GitHub",
      key: "github",
      icon: Github,
      fallback: "#",
    },
    {
      label: "WhatsApp",
      key: "whatsapp",
      icon: MessageCircle,
      fallback: "#",
    },
  ];

  return (
    <UserShell
      pageTitle="Contact Me"
      pageKicker="CONNECT"
    >

      <section className="gw-contact-intro">

        <div className="gw-user-chip">
          <MessageCircle size={15} />
          DIRECT CONNECTION
        </div>

        <h2>
          Find me outside GOPUSWORLD03.
        </h2>

        <p>
          Choose a platform below. Links are controlled
          from the website settings.
        </p>

      </section>

      <section className="gw-contact-grid">

        {contacts.map(
          ({ label, key, icon: Icon, fallback }) => (
            <a
              className="gw-contact-card"
              href={links[key] || fallback}
              target="_blank"
              rel="noreferrer"
              key={key}
            >

              <div className="gw-contact-icon">
                <Icon size={27} />
              </div>

              <div>
                <span>CONNECT</span>
                <h3>{label}</h3>
              </div>

              <ArrowRight size={17} />

            </a>
          )
        )}

      </section>

    </UserShell>
  );
}

export {
  DashboardHome,
  PersonalPage,
  ContentPage,
  ContactPage,
};

export default DashboardHome;