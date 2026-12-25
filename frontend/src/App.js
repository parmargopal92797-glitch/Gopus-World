import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  Link,
} from "react-router-dom";

import {
  ArrowRight,
  Check,
  ChevronRight,
  Globe2,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Save,
  Settings2,
  ShieldCheck,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  UserRound,
  Users,
  X,
  Zap,
  MessageSquareText,
  BellRing,
} from "lucide-react";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext";

import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboardPage from "./pages/AdminDashboard";
import UserDashboard, { PersonalPage, ContentPage, ContactPage } from "./pages/UserDashboard";
import api from "./lib/api";

import "./App.css";

/* =========================================================
   HELPERS
   ========================================================= */

function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function getIdentifier(user) {
  return (
    user?.email ||
    user?.phone ||
    "No email / mobile"
  );
}

/* =========================================================
   LOADER
   ========================================================= */

function FullScreenLoader({
  label = "LOADING",
}) {
  return (
    <div className="gw-loader-screen">
      <div className="gw-loader-core" />

      <div className="gw-loader-title">
        GOPUSWORLD03
      </div>

      <div className="gw-loader-sub">
        {label}
      </div>
    </div>
  );
}

/* =========================================================
   NORMAL USER PROTECTION
   ========================================================= */

function ProtectedRoute({
  children,
}) {
  const {
    user,
    loading,
  } = useAuth();

  if (loading) {
    return (
      <FullScreenLoader
        label="CHECKING SESSION"
      />
    );
  }

  return user ? (
    children
  ) : (
    <Navigate
      to="/login"
      replace
    />
  );
}

/* =========================================================
   NORMAL USER DASHBOARD
========================================================= */

const NormalDashboard = UserDashboard;

/* =========================================================
   PUBLIC MAINTENANCE SCREEN
   ========================================================= */

function MaintenanceScreen({
  settings,
}) {
  return (
    <div className="gw-maintenance-screen">

      <div className="gw-maintenance-grid" />

      <div className="gw-maintenance-orb" />

      <div className="relative z-10 mx-auto max-w-2xl px-6 text-center">

        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-2 text-xs font-bold tracking-[0.2em] text-emerald-300">

          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

          MAINTENANCE MODE

        </div>

        <h1 className="text-5xl font-black tracking-tight text-white md:text-7xl">
          {settings?.maintenance_title ||
            "WE'LL BE BACK SOON"}
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-zinc-400 md:text-lg">
          {settings?.maintenance_message ||
            "GOPUSWORLD03 is temporarily offline for maintenance."}
        </p>

        <div className="mt-10 flex justify-center">

          <Link
            to="/admin/login"
            className="gw-button-secondary"
          >
            <ShieldCheck
              size={16}
            />
            ADMIN ACCESS
          </Link>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   PUBLIC WEBSITE GATE
   ========================================================= */

function PublicSiteGate({
  children,
}) {
  const [
    settings,
    setSettings,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const checkStatus =
    useCallback(
      async () => {
        try {
          const response =
            await api.get(
              "/site/status"
            );

          setSettings(
            response.data
          );
        } catch {
          // Keep website available if status endpoint is unavailable.
        } finally {
          setLoading(
            false
          );
        }
      },
      []
    );

  useEffect(() => {
    checkStatus();

    const timer =
      window.setInterval(
        checkStatus,
        3000
      );

    return () => {
      window.clearInterval(
        timer
      );
    };
  }, [
    checkStatus,
  ]);

  if (loading) {
    return (
      <FullScreenLoader
        label="CHECKING WEBSITE STATUS"
      />
    );
  }

  if (
    settings?.maintenance_mode
  ) {
    return (
      <MaintenanceScreen
        settings={
          settings
        }
      />
    );
  }

  return children;
}

/* =========================================================
   ADMIN PROTECTION
   ========================================================= */

function AdminProtectedRoute({
  children,
}) {
  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    authorized,
    setAuthorized,
  ] = useState(false);

  useEffect(() => {
    let alive = true;

    api
      .get("/admin/me")
      .then(() => {
        if (alive) {
          setAuthorized(
            true
          );
        }
      })
      .catch(() => {
        if (alive) {
          setAuthorized(
            false
          );
        }
      })
      .finally(() => {
        if (alive) {
          setLoading(
            false
          );
        }
      });

    return () => {
      alive = false;
    };
  }, []);

  if (loading) {
    return (
      <FullScreenLoader
        label="VERIFYING ADMIN ACCESS"
      />
    );
  }

  return authorized ? (
    children
  ) : (
    <Navigate
      to="/admin/login"
      replace
    />
  );
}

/* =========================================================
   SIDEBAR NAV ITEM
   ========================================================= */

function AdminNavItem({
  active,
  icon: Icon,
  label,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={
        onClick
      }
      className={`gw-nav-item ${
        active
          ? "gw-nav-item-active"
          : ""
      }`}
    >
      <span className="gw-nav-icon">
        <Icon size={17} />
      </span>

      <span className="flex-1 text-left">
        {label}
      </span>

      {active ? (
        <ChevronRight
          size={15}
        />
      ) : null}
    </button>
  );
}

/* =========================================================
   ANIMATED PANEL
   ========================================================= */

function AnimatedPanel({
  children,
  panelKey,
}) {
  return (
    <div
      key={
        panelKey
      }
      className="gw-panel-enter"
    >
      {children}
    </div>
  );
}

/* =========================================================
   TOAST
   ========================================================= */

function Toast({
  toast,
  onClose,
}) {
  if (!toast) {
    return null;
  }

  return (
    <div className="gw-toast">

      <div className="gw-toast-icon">
        {toast.type ===
        "error" ? (
          <X size={16} />
        ) : (
          <Check size={16} />
        )}
      </div>

      <div className="min-w-0 flex-1">

        <div className="text-sm font-bold text-white">
          {toast.title}
        </div>

        <div className="mt-1 text-xs text-zinc-400">
          {toast.message}
        </div>

      </div>

      <button
        type="button"
        onClick={
          onClose
        }
        className="text-zinc-500 hover:text-white"
      >
        <X size={16} />
      </button>

    </div>
  );
}

/* =========================================================
   ADMIN DASHBOARD
   ========================================================= */

function AdminDashboard() {
  const [
    activeSection,
    setActiveSection,
  ] = useState(
    "users"
  );

  const [
    mobileOpen,
    setMobileOpen,
  ] = useState(false);

  const [
    users,
    setUsers,
  ] = useState([]);

  const [
    settings,
    setSettings,
  ] = useState({
    maintenance_mode:
      false,

    site_title:
      "GOPUSWORLD03",

    site_tagline:
      "Games, Movies & Shows",

    announcement:
      "",

    maintenance_title:
      "WE'LL BE BACK SOON",

    maintenance_message:
      "GOPUSWORLD03 is temporarily offline for maintenance.",

    popup_enabled:
      false,

    popup_title:
      "Welcome to GOPUSWORLD03",

    popup_message:
      "Everything you need is here.",

    popup_button_text:
      "CONTINUE",
  });

  const [
    loadingUsers,
    setLoadingUsers,
  ] = useState(true);

  const [
    loadingSettings,
    setLoadingSettings,
  ] = useState(true);

  const [
    savingSettings,
    setSavingSettings,
  ] = useState(false);

  const [
    toast,
    setToast,
  ] = useState(null);

  const [
    now,
    setNow,
  ] = useState(
    Date.now()
  );

  /* -------------------------------------------------------
     Load users
     ------------------------------------------------------- */

  const loadUsers =
    useCallback(
      async (
        showSpinner = false
      ) => {
        try {
          if (
            showSpinner
          ) {
            setLoadingUsers(
              true
            );
          }

          const response =
            await api.get(
              "/admin/users"
            );

          const data =
            response.data ||
            {};

          setUsers(
            Array.isArray(
              data.users
            )
              ? data.users
              : []
          );
        } catch {
          // Keep old data on screen.
        } finally {
          setLoadingUsers(
            false
          );
        }
      },
      []
    );

  /* -------------------------------------------------------
     Load settings
     ------------------------------------------------------- */

  const loadSettings =
    useCallback(
      async () => {
        try {
          const response =
            await api.get(
              "/admin/settings"
            );

          if (
            response?.data
          ) {
            setSettings(
              (
                current
              ) => ({
                ...current,
                ...response.data,
              })
            );
          }
        } catch {
          // Defaults stay visible until backend settings endpoint exists.
        } finally {
          setLoadingSettings(
            false
          );
        }
      },
      []
    );

  /* -------------------------------------------------------
     Auto refresh
     ------------------------------------------------------- */

  useEffect(() => {
    loadUsers(
      true
    );

    loadSettings();

    const usersTimer =
      window.setInterval(
        () => {
          loadUsers(
            false
          );
        },
        3000
      );

    const clockTimer =
      window.setInterval(
        () => {
          setNow(
            Date.now()
          );
        },
        1000
      );

    return () => {
      window.clearInterval(
        usersTimer
      );

      window.clearInterval(
        clockTimer
      );
    };
  }, [
    loadUsers,
    loadSettings,
  ]);

  /* -------------------------------------------------------
     Derived user data
     ------------------------------------------------------- */

  const sortedUsers =
    useMemo(() => {
      return [
        ...users,
      ].sort(
        (a, b) => {
          const first =
            new Date(
              a?.last_login_at ||
                0
            ).getTime();

          const second =
            new Date(
              b?.last_login_at ||
                0
            ).getTime();

          return (
            second - first
          );
        }
      );
    }, [
      users,
    ]);

  const recentLogins =
    sortedUsers.slice(
      0,
      50
    );

  /* -------------------------------------------------------
     Section change
     ------------------------------------------------------- */

  const selectSection =
    (section) => {
      setActiveSection(
        section
      );

      setMobileOpen(
        false
      );
    };

  /* -------------------------------------------------------
     Logout
     ------------------------------------------------------- */

  const handleLogout =
    async () => {
      try {
        await api.post(
          "/admin/logout"
        );
      } finally {
        window.location.href =
          "/admin/login";
      }
    };

  /* -------------------------------------------------------
     Save website settings
     ------------------------------------------------------- */

  const saveSettings =
    async () => {
      try {
        setSavingSettings(
          true
        );

        const payload = {
          maintenance_mode:
            Boolean(
              settings.maintenance_mode
            ),

          site_title:
            settings.site_title ||
            "GOPUSWORLD03",

          site_tagline:
            settings.site_tagline ||
            "Games, Movies & Shows",

          announcement:
            settings.announcement ||
            "",

          maintenance_title:
            settings.maintenance_title ||
            "WE'LL BE BACK SOON",

          maintenance_message:
            settings.maintenance_message ||
            "GOPUSWORLD03 is temporarily offline for maintenance.",

          popup_enabled:
            Boolean(
              settings.popup_enabled
            ),

          popup_title:
            settings.popup_title ||
            "Welcome to GOPUSWORLD03",

          popup_message:
            settings.popup_message ||
            "Everything you need is here.",

          popup_button_text:
            settings.popup_button_text ||
            "CONTINUE",
        };

        const response =
          await api.post(
            "/admin/settings",
            payload
          );

        if (
          response?.data
        ) {
          setSettings(
            (
              current
            ) => ({
              ...current,
              ...response.data,
            })
          );
        }

        setToast({
          type: "success",
          title:
            "CHANGES SAVED",
          message:
            "Website settings were sent to the server.",
        });
      } catch (error) {
        setToast({
          type: "error",
          title:
            "SAVE FAILED",
          message:
            error?.response?.data
              ?.detail ||
            "The settings endpoint is not available yet.",
        });
      } finally {
        setSavingSettings(
          false
        );

        window.setTimeout(
          () => {
            setToast(
              null
            );
          },
          3500
        );
      }
    };

  /* -------------------------------------------------------
     Navigation
     ------------------------------------------------------- */

  const navItems =
    useMemo(
      () => [
        {
          key: "users",
          label:
            "User Details",
          icon: Users,
        },

        {
          key:
            "maintenance",
          label:
            "Maintenance Mode",
          icon: Settings2,
        },

        {
          key: "popup",
          label:
            "Popup Management",
          icon:
            MessageSquareText,
        },
      ],
      []
    );

  /* -------------------------------------------------------
     Sidebar
     ------------------------------------------------------- */

  const sidebar = (
    <aside
      className={`gw-admin-sidebar ${
        mobileOpen
          ? "gw-admin-sidebar-open"
          : ""
      }`}
    >

      <div className="flex items-center justify-between gap-4 px-5 py-5">

        <div className="flex items-center gap-3">

          <div className="gw-admin-mark">
            GW
          </div>

          <div>

            <div className="text-sm font-black tracking-[0.25em] text-emerald-300">
              GOPUSWORLD03
            </div>

            <div className="mt-1 text-[9px] font-bold tracking-[0.28em] text-zinc-500">
              ADMIN CONTROL
            </div>

          </div>

        </div>

        <button
          type="button"
          onClick={() =>
            setMobileOpen(
              false
            )
          }
          className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white lg:hidden"
        >
          <X size={18} />
        </button>

      </div>


      <div className="mx-4 border-t border-white/5 pt-5">

        <div className="px-2 pb-3 text-[9px] font-bold tracking-[0.3em] text-zinc-500">
          CONTROL MODULES
        </div>

        <div className="space-y-1">

          {navItems.map(
            (item) => (
              <AdminNavItem
                key={
                  item.key
                }
                active={
                  activeSection ===
                  item.key
                }
                icon={
                  item.icon
                }
                label={
                  item.label
                }
                onClick={() =>
                  selectSection(
                    item.key
                  )
                }
              />
            )
          )}

        </div>

      </div>


      <div className="mt-auto p-4">

        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">

          <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-emerald-300">

            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

            SYSTEM ONLINE

          </div>

          <p className="mt-2 text-xs leading-5 text-zinc-500">
            User details refresh every 3 seconds.
          </p>

        </div>

      </div>

    </aside>
  );

  /* -------------------------------------------------------
     Render
     ------------------------------------------------------- */

  return (
    <div className="gw-admin-shell">

      <div className="gw-admin-grid" />

      <div className="gw-admin-glow" />


      {sidebar}


      {mobileOpen ? (
        <button
          type="button"
          className="gw-admin-overlay lg:hidden"
          onClick={() =>
            setMobileOpen(
              false
            )
          }
          aria-label="Close navigation"
        />
      ) : null}


      <main className="gw-admin-main">

        <header className="gw-admin-header">

          <div className="flex min-w-0 items-center gap-3">

            <button
              type="button"
              onClick={() =>
                setMobileOpen(
                  true
                )
              }
              className="rounded-xl border border-white/10 bg-white/[0.03] p-2 text-zinc-300 hover:bg-white/[0.06] lg:hidden"
            >
              <Menu size={19} />
            </button>


            <div>

              <div className="text-[10px] font-bold tracking-[0.25em] text-zinc-500">
                GOPUSWORLD03
              </div>

              <div className="mt-1 text-sm font-bold text-white">
                {activeSection ===
                "users"
                  ? "User Details"
                  : activeSection ===
                      "maintenance"
                    ? "Maintenance Mode"
                    : "Popup Management"}
              </div>

            </div>

          </div>


          <div className="flex items-center gap-3">

            <div className="hidden items-center gap-2 rounded-full border border-emerald-400/10 bg-emerald-400/[0.04] px-3 py-2 text-[9px] font-bold tracking-[0.18em] text-emerald-300 sm:flex">

              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />

              LIVE

            </div>


            <div className="hidden text-right md:block">

              <div className="text-[9px] font-bold tracking-[0.18em] text-zinc-600">
                ADMIN TIME
              </div>

              <div className="mt-1 font-mono text-xs text-zinc-300">
                {new Date(
                  now
                ).toLocaleTimeString(
                  "en-IN"
                )}
              </div>

            </div>


            <button
              type="button"
              onClick={
                handleLogout
              }
              className="gw-button-ghost"
            >
              <LogOut
                size={14}
              />
              LOGOUT
            </button>

          </div>

        </header>


        <div className="gw-admin-content">

          <AnimatedPanel
            panelKey={
              activeSection
            }
          >

            {activeSection ===
            "users" ? (

              <UserDetailsPanel
                users={
                  users
                }
                recentLogins={
                  recentLogins
                }
                loading={
                  loadingUsers
                }
                onRefresh={() =>
                  loadUsers(
                    true
                  )
                }
              />

            ) : null}


            {activeSection ===
            "maintenance" ? (

              <MaintenancePanel
                settings={
                  settings
                }
                onChange={
                  setSettings
                }
                onSave={
                  saveSettings
                }
                saving={
                  savingSettings
                }
                loading={
                  loadingSettings
                }
              />

            ) : null}


            {activeSection ===
            "popup" ? (

              <PopupPanel
                settings={
                  settings
                }
                onChange={
                  setSettings
                }
                onSave={
                  saveSettings
                }
                saving={
                  savingSettings
                }
                loading={
                  loadingSettings
                }
              />

            ) : null}

          </AnimatedPanel>

        </div>


        <footer className="gw-admin-footer">
          GOPUSWORLD03 • ADMIN CONTROL •{" "}
          {new Date().getFullYear()}
        </footer>

      </main>


      <Toast
        toast={
          toast
        }
        onClose={() =>
          setToast(
            null
          )
        }
      />

    </div>
  );
}

/* =========================================================
   USER DETAILS PANEL
   ========================================================= */

function UserDetailsPanel({
  users,
  recentLogins,
  loading,
  onRefresh,
}) {
  return (
    <div>

      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

        <div>

          <div className="gw-eyebrow">

            <Users
              size={14}
            />

            USER DETAILS

          </div>

          <h1 className="mt-3 text-4xl font-black tracking-tight text-zinc-900 md:text-5xl">
            Website Users
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
            All registered website users and their latest login time.
          </p>

        </div>


        <button
          type="button"
          onClick={
            onRefresh
          }
          className="gw-button-secondary self-start"
        >

          <RefreshCw
            size={15}
            className={
              loading
                ? "animate-spin"
                : ""
            }
          />

          REFRESH

        </button>

      </div>


      <div className="mb-5 grid gap-4 sm:grid-cols-2">

        <div className="gw-simple-summary">

          <div className="gw-simple-summary-icon">
            <Users
              size={20}
            />
          </div>

          <div>

            <div className="gw-simple-summary-label">
              TOTAL USERS
            </div>

            <div className="gw-simple-summary-value">
              {users.length}
            </div>

          </div>

        </div>


        <div className="gw-simple-summary">

          <div className="gw-simple-summary-icon">
            <Zap
              size={20}
            />
          </div>

          <div>

            <div className="gw-simple-summary-label">
              RECENT LOGINS
            </div>

            <div className="gw-simple-summary-value">
              {recentLogins.length}
            </div>

          </div>

        </div>

      </div>


      <section className="gw-section-card">

        <div className="gw-section-header">

          <div>

            <div className="text-sm font-bold text-zinc-900">
              Registered Users
            </div>

            <div className="mt-1 text-xs text-zinc-500">
              Automatically refreshed every 3 seconds.
            </div>

          </div>


          <div className="gw-live-label">

            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />

            LIVE

          </div>

        </div>


        <div className="overflow-x-auto">

          <table className="gw-users-table">

            <thead>

              <tr>

                <th>
                  USER
                </th>

                <th>
                  EMAIL
                </th>

                <th>
                  MOBILE
                </th>

                <th>
                  LAST LOGIN
                </th>

                <th>
                  JOINED
                </th>

              </tr>

            </thead>


            <tbody>

              {loading &&
              users.length ===
                0 ? (

                <tr>

                  <td
                    colSpan="5"
                    className="py-14 text-center text-sm text-zinc-500"
                  >
                    Loading users…
                  </td>

                </tr>

              ) : users.length ===
                0 ? (

                <tr>

                  <td
                    colSpan="5"
                    className="py-14 text-center text-sm text-zinc-500"
                  >
                    No users found.
                  </td>

                </tr>

              ) : (

                users.map(
                  (
                    user
                  ) => (

                    <tr
                      key={
                        user.user_id
                      }
                    >

                      <td>

                        <div className="flex items-center gap-3">

                          <div className="gw-user-avatar">

                            <UserRound
                              size={15}
                            />

                          </div>

                          <div>

                            <div className="font-bold text-zinc-900">
                              {user.name}
                            </div>

                            <div className="mt-1 text-[10px] font-mono text-zinc-400">
                              {user.user_id}
                            </div>

                          </div>

                        </div>

                      </td>


                      <td>

                        <div className="text-sm text-zinc-600">
                          {user.email ||
                            "—"}
                        </div>

                      </td>


                      <td>

                        <div className="text-sm text-zinc-600">
                          {user.phone ||
                            "—"}
                        </div>

                      </td>


                      <td>

                        <div className="text-sm font-medium text-emerald-700">
                          {formatDateTime(
                            user.last_login_at
                          )}
                        </div>

                      </td>


                      <td>

                        <div className="text-sm text-zinc-500">
                          {formatDateTime(
                            user.created_at
                          )}
                        </div>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </section>


      <section className="mt-5 gw-section-card">

        <div className="gw-section-header">

          <div>

            <div className="text-sm font-bold text-zinc-900">
              Recent Login Activity
            </div>

            <div className="mt-1 text-xs text-zinc-500">
              Latest login information from the user records.
            </div>

          </div>

        </div>


        <div className="divide-y divide-zinc-100">

          {recentLogins.length ===
          0 ? (

            <div className="p-7 text-sm text-zinc-500">
              No login activity yet.
            </div>

          ) : (

            recentLogins
              .slice(
                0,
                10
              )
              .map(
                (
                  user
                ) => (

                  <div
                    key={
                      `${user.user_id}-activity`
                    }
                    className="gw-login-event"
                  >

                    <div className="gw-event-dot">

                      <Zap
                        size={13}
                      />

                    </div>


                    <div className="min-w-0 flex-1">

                      <div className="text-sm font-bold text-zinc-900">
                        {user.name}
                      </div>

                      <div className="mt-1 truncate text-xs text-zinc-500">
                        {getIdentifier(
                          user
                        )}
                      </div>

                    </div>


                    <div className="text-right">

                      <div className="font-mono text-[10px] text-emerald-700">
                        {formatTime(
                          user.last_login_at
                        )}
                      </div>

                      <div className="mt-1 text-[9px] text-zinc-400">
                        LAST LOGIN
                      </div>

                    </div>

                  </div>

                )
              )

          )}

        </div>

      </section>

    </div>
  );
}

/* =========================================================
   MAINTENANCE PANEL
   ========================================================= */

function MaintenancePanel({
  settings,
  onChange,
  onSave,
  saving,
  loading,
}) {
  if (
    loading ||
    !settings
  ) {
    return (
      <FullScreenLoader
        label="LOADING MAINTENANCE CONTROLS"
      />
    );
  }

  const update =
    (
      field,
      value
    ) => {
      onChange(
        (current) => ({
          ...current,
          [field]: value,
        })
      );
    };

  return (
    <div>

      <div className="mb-8">

        <div className="gw-eyebrow">

          <Settings2
            size={14}
          />

          MAINTENANCE MODE

        </div>

        <h1 className="mt-3 text-4xl font-black tracking-tight text-zinc-900 md:text-5xl">
          Website Maintenance
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
          Turn your public website ON or OFF without changing the code.
        </p>

      </div>


      <section className="gw-section-card p-6 md:p-8">

        <div className="flex flex-col gap-6 border-b border-zinc-100 pb-7 md:flex-row md:items-center md:justify-between">

          <div>

            <div className="text-lg font-bold text-zinc-900">
              Maintenance Mode
            </div>

            <div className="mt-2 max-w-xl text-sm leading-6 text-zinc-500">
              When enabled, normal visitors see the maintenance screen instead of the website.
            </div>

          </div>


          <button
            type="button"
            onClick={() =>
              update(
                "maintenance_mode",
                !settings.maintenance_mode
              )
            }
            className={`gw-maintenance-toggle ${
              settings.maintenance_mode
                ? "gw-maintenance-toggle-on"
                : ""
            }`}
            aria-pressed={
              settings.maintenance_mode
            }
          >

            {settings.maintenance_mode ? (
              <ToggleRight
                size={31}
              />
            ) : (
              <ToggleLeft
                size={31}
              />
            )}

            <span>
              {settings.maintenance_mode
                ? "ON"
                : "OFF"}
            </span>

          </button>

        </div>


        <div className="mt-7 grid gap-5 md:grid-cols-2">

          <AdminField
            label="MAINTENANCE TITLE"
            value={
              settings.maintenance_title
            }
            onChange={(
              value
            ) =>
              update(
                "maintenance_title",
                value
              )
            }
            placeholder="WE'LL BE BACK SOON"
          />


          <AdminField
            label="WEBSITE TITLE"
            value={
              settings.site_title
            }
            onChange={(
              value
            ) =>
              update(
                "site_title",
                value
              )
            }
            placeholder="GOPUSWORLD03"
          />

        </div>


        <div className="mt-5">

          <AdminField
            label="MAINTENANCE MESSAGE"
            value={
              settings.maintenance_message
            }
            onChange={(
              value
            ) =>
              update(
                "maintenance_message",
                value
              )
            }
            placeholder="GOPUSWORLD03 is temporarily offline for maintenance."
            multiline
          />

        </div>


        <div className="mt-5">

          <AdminField
            label="WEBSITE TAGLINE"
            value={
              settings.site_tagline
            }
            onChange={(
              value
            ) =>
              update(
                "site_tagline",
                value
              )
            }
            placeholder="Games, Movies & Shows"
          />

        </div>


        <div className="mt-5">

          <AdminField
            label="LIVE ANNOUNCEMENT"
            value={
              settings.announcement
            }
            onChange={(
              value
            ) =>
              update(
                "announcement",
                value
              )
            }
            placeholder="Optional announcement for visitors."
            multiline
          />

        </div>


        <div className="mt-7 flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-5">

          <div className="flex items-center gap-3">

            <div
              className={`gw-control-status-icon ${
                settings.maintenance_mode
                  ? "off"
                  : ""
              }`}
            >
              <Globe2
                size={19}
              />
            </div>

            <div>

              <div className="text-sm font-bold text-zinc-900">
                Public Website
              </div>

              <div className="mt-1 text-xs text-zinc-500">
                {settings.maintenance_mode
                  ? "Currently in maintenance"
                  : "Currently live"}
              </div>

            </div>

          </div>


          <div
            className={`gw-control-status-text ${
              settings.maintenance_mode
                ? "off"
                : ""
            }`}
          >
            {settings.maintenance_mode
              ? "OFFLINE"
              : "LIVE"}
          </div>

        </div>


        <div className="mt-7 flex justify-end">

          <button
            type="button"
            onClick={
              onSave
            }
            disabled={
              saving
            }
            className="gw-button-primary"
          >

            {saving ? (
              <RefreshCw
                size={15}
                className="animate-spin"
              />
            ) : (
              <Save
                size={15}
              />
            )}

            {saving
              ? "SAVING..."
              : "SAVE CHANGES"}

          </button>

        </div>

      </section>

    </div>
  );
}

/* =========================================================
   POPUP PANEL
   ========================================================= */

function PopupPanel({
  settings,
  onChange,
  onSave,
  saving,
  loading,
}) {
  if (
    loading ||
    !settings
  ) {
    return (
      <FullScreenLoader
        label="LOADING POPUP CONTROLS"
      />
    );
  }

  const update =
    (
      field,
      value
    ) => {
      onChange(
        (current) => ({
          ...current,
          [field]: value,
        })
      );
    };

  return (
    <div>

      <div className="mb-8">

        <div className="gw-eyebrow">

          <MessageSquareText
            size={14}
          />

          POPUP MANAGEMENT

        </div>

        <h1 className="mt-3 text-4xl font-black tracking-tight text-zinc-900 md:text-5xl">
          Website Popup
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
          Create and control a popup that can be shown to visitors.
        </p>

      </div>


      <div className="grid gap-5 xl:grid-cols-[1fr_420px]">


        <section className="gw-section-card p-6 md:p-8">

          <div className="flex flex-col gap-5 border-b border-zinc-100 pb-7 md:flex-row md:items-center md:justify-between">

            <div>

              <div className="text-lg font-bold text-zinc-900">
                Popup Status
              </div>

              <div className="mt-2 text-sm leading-6 text-zinc-500">
                Enable the popup when you want it displayed on the public website.
              </div>

            </div>


            <button
              type="button"
              onClick={() =>
                update(
                  "popup_enabled",
                  !settings.popup_enabled
                )
              }
              className={`gw-maintenance-toggle ${
                settings.popup_enabled
                  ? "gw-maintenance-toggle-on"
                  : ""
              }`}
              aria-pressed={
                settings.popup_enabled
              }
            >

              {settings.popup_enabled ? (
                <ToggleRight
                  size={31}
                />
              ) : (
                <ToggleLeft
                  size={31}
                />
              )}

              <span>
                {settings.popup_enabled
                  ? "ON"
                  : "OFF"}
              </span>

            </button>

          </div>


          <div className="mt-7">

            <AdminField
              label="POPUP TITLE"
              value={
                settings.popup_title
              }
              onChange={(
                value
              ) =>
                update(
                  "popup_title",
                  value
                )
              }
              placeholder="Welcome to GOPUSWORLD03"
            />

          </div>


          <div className="mt-5">

            <AdminField
              label="POPUP MESSAGE"
              value={
                settings.popup_message
              }
              onChange={(
                value
              ) =>
                update(
                  "popup_message",
                  value
                )
              }
              placeholder="Everything you need is here."
              multiline
            />

          </div>


          <div className="mt-5">

            <AdminField
              label="BUTTON TEXT"
              value={
                settings.popup_button_text
              }
              onChange={(
                value
              ) =>
                update(
                  "popup_button_text",
                  value
                )
              }
              placeholder="CONTINUE"
            />

          </div>


          <div className="mt-7 flex justify-end">

            <button
              type="button"
              onClick={
                onSave
              }
              disabled={
                saving
              }
              className="gw-button-primary"
            >

              {saving ? (
                <RefreshCw
                  size={15}
                  className="animate-spin"
                />
              ) : (
                <Save
                  size={15}
                />
              )}

              {saving
                ? "SAVING..."
                : "SAVE POPUP"}

            </button>

          </div>

        </section>


        {/* POPUP PREVIEW */}

        <section className="gw-section-card p-6">

          <div className="flex items-center justify-between">

            <div>

              <div className="text-[9px] font-bold tracking-[0.24em] text-zinc-400">
                PREVIEW
              </div>

              <div className="mt-2 text-lg font-black text-zinc-900">
                Visitor Popup
              </div>

            </div>


            <div
              className={`gw-preview-badge ${
                settings.popup_enabled
                  ? ""
                  : "gw-preview-badge-off"
              }`}
            >

              {settings.popup_enabled
                ? "ENABLED"
                : "DISABLED"}

            </div>

          </div>


          <div className="mt-7 flex min-h-[360px] items-center justify-center rounded-3xl bg-zinc-100 p-5">

            <div className="w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl">

              <div className="flex items-start justify-between gap-4">

                <div className="gw-popup-preview-icon">

                  <BellRing
                    size={19}
                  />

                </div>

                <button
                  type="button"
                  className="text-zinc-300"
                >
                  <X
                    size={18}
                  />
                </button>

              </div>


              <div className="mt-5 text-xl font-black text-zinc-900">
                {settings.popup_title ||
                  "Welcome to GOPUSWORLD03"}
              </div>


              <div className="mt-3 text-sm leading-6 text-zinc-500">
                {settings.popup_message ||
                  "Everything you need is here."}
              </div>


              <button
                type="button"
                className="mt-7 w-full rounded-xl bg-zinc-900 px-4 py-3 text-xs font-black tracking-[0.16em] text-white transition hover:bg-black"
              >
                {settings.popup_button_text ||
                  "CONTINUE"}
              </button>

            </div>

          </div>

        </section>

      </div>

    </div>
  );
}

/* =========================================================
   ADMIN FIELD
   ========================================================= */

function AdminField({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
}) {
  const commonProps = {
    value:
      value || "",
    onChange: (
      event
    ) =>
      onChange(
        event.target.value
      ),
    placeholder,
    className:
      "gw-admin-input",
  };

  return (
    <label className="block">

      <span className="mb-2 block text-[9px] font-bold tracking-[0.22em] text-zinc-500">
        {label}
      </span>

      {multiline ? (
        <textarea
          {...commonProps}
          rows={4}
        />
      ) : (
        <input
          {...commonProps}
        />
      )}

    </label>
  );
}

/* =========================================================
   ROUTER
   ========================================================= */

function AppRouter() {
  return (
    <Routes>

      <Route
        path="/login"
        element={
          <PublicSiteGate>
            <Login />
          </PublicSiteGate>
        }
      />

      <Route
        path="/dashboard"
        element={
          <PublicSiteGate>
            <ProtectedRoute>
              <NormalDashboard />
            </ProtectedRoute>
          </PublicSiteGate>
        }
      />

      <Route
        path="/dashboard/personal"
        element={
          <PublicSiteGate>
            <ProtectedRoute>
              <PersonalPage />
            </ProtectedRoute>
          </PublicSiteGate>
        }
      />

      <Route
        path="/dashboard/movies"
        element={
          <PublicSiteGate>
            <ProtectedRoute>
              <ContentPage type="movies" />
            </ProtectedRoute>
          </PublicSiteGate>
        }
      />

      <Route
        path="/dashboard/games"
        element={
          <PublicSiteGate>
            <ProtectedRoute>
              <ContentPage type="games" />
            </ProtectedRoute>
          </PublicSiteGate>
        }
      />

      <Route
        path="/dashboard/contact"
        element={
          <PublicSiteGate>
            <ProtectedRoute>
              <ContactPage />
            </ProtectedRoute>
          </PublicSiteGate>
        }
      />

      <Route
        path="/admin/login"
        element={
          <AdminLogin />
        }
      />

      <Route
  path="/admin/dashboard"
  element={
    <AdminProtectedRoute>
      <AdminDashboardPage />
    </AdminProtectedRoute>
  }
/>

      <Route
        path="/"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />

    </Routes>
  );
}

/* =========================================================
   APP
   ========================================================= */

function App() {
  return (
    <BrowserRouter>

      <AuthProvider>

        <AppRouter />

      </AuthProvider>

    </BrowserRouter>
  );
}

export default App;