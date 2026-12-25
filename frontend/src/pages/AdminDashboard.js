import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Activity,
  CheckCircle2,
  Film,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

const emptySettings = {
  maintenance_mode: false,
  site_title: "GOPUSWORLD03",
  site_tagline: "Everything You Need Is Here",
  announcement: "",
  maintenance_title: "WE'LL BE BACK SOON",
  maintenance_message:
    "GOPUSWORLD03 is temporarily offline for maintenance.",
  contact_links: {
    instagram: "",
    telegram: "",
    github: "",
    whatsapp: "",
  },
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [users, setUsers] = useState([]);
  const [loginEvents, setLoginEvents] = useState([]);
  const [content, setContent] = useState([]);
  const [settings, setSettings] = useState(emptySettings);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [contentType, setContentType] = useState("movies");
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({
    title: "",
    url: "",
    description: "",
  });
  const [savingContent, setSavingContent] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);

      const [
        usersResponse,
        contentResponse,
        settingsResponse,
      ] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/content"),
        api.get("/admin/settings"),
      ]);

      setUsers(usersResponse.data?.users || []);
      setLoginEvents(usersResponse.data?.recent_logins || []);
      setContent(contentResponse.data?.items || []);

      setSettings({
        ...emptySettings,
        ...(settingsResponse.data || {}),
        contact_links: {
          ...emptySettings.contact_links,
          ...(settingsResponse.data?.contact_links || {}),
        },
      });
    } catch (error) {
      console.error(error);

      showToast(
        error?.response?.data?.detail ||
          "Could not load admin data."
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();

    const timer = window.setInterval(
      loadAll,
      15000
    );

    return () => window.clearInterval(timer);
  }, [loadAll]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return users;
    }

    return users.filter((user) =>
      [
        user.name,
        user.email,
        user.phone,
        user.date_of_birth,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query)
      )
    );
  }, [users, search]);

  const movies = content.filter(
    (item) => item.content_type === "movies"
  );

  const games = content.filter(
    (item) => item.content_type === "games"
  );

  const setMenu = (menu) => {
    setActiveMenu(menu);
  };

  const togglePersonal = async (user) => {
    try {
      const response = await api.patch(
        `/admin/users/${user.user_id}/personal-access`,
        {
          enabled: !user.personal_access,
        }
      );

      setUsers((current) =>
        current.map((item) =>
          item.user_id === user.user_id
            ? {
                ...item,
                personal_access:
                  response.data.personal_access,
              }
            : item
        )
      );

      showToast("Information saved");
    } catch (error) {
      showToast(
        error?.response?.data?.detail ||
          "Could not save permission."
      );
    }
  };

  const addContent = async (event) => {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.url.trim()
    ) {
      showToast("Title and link are required.");
      return;
    }

    try {
      setSavingContent(true);

      const response = await api.post(
        "/admin/content",
        {
          content_type: contentType,
          title: form.title.trim(),
          url: form.url.trim(),
          description:
            form.description.trim(),
        }
      );

      setContent((current) => [
        response.data,
        ...current,
      ]);

      setForm({
        title: "",
        url: "",
        description: "",
      });

      showToast(
        `${
          contentType === "movies"
            ? "Movie"
            : "Game"
        } saved`
      );
    } catch (error) {
      showToast(
        error?.response?.data?.detail ||
          "Could not save content."
      );
    } finally {
      setSavingContent(false);
    }
  };

  const removeContent = async (item) => {
    if (
      !window.confirm(
        `Delete ${item.title}?`
      )
    ) {
      return;
    }

    try {
      await api.delete(
        `/admin/content/${item.content_id}`
      );

      setContent((current) =>
        current.filter(
          (entry) =>
            entry.content_id !==
            item.content_id
        )
      );

      showToast("Content deleted");
    } catch (error) {
      showToast(
        error?.response?.data?.detail ||
          "Could not delete content."
      );
    }
  };

  const saveSettings = async (event) => {
    event.preventDefault();

    try {
      setSavingSettings(true);

      const response = await api.post(
        "/admin/settings",
        {
          maintenance_mode:
            Boolean(
              settings.maintenance_mode
            ),
          site_title:
            settings.site_title,
          site_tagline:
            settings.site_tagline,
          announcement:
            settings.announcement,
          maintenance_title:
            settings.maintenance_title,
          maintenance_message:
            settings.maintenance_message,
          instagram:
            settings.contact_links.instagram,
          telegram:
            settings.contact_links.telegram,
          github:
            settings.contact_links.github,
          whatsapp:
            settings.contact_links.whatsapp,
        }
      );

      setSettings(response.data);

      showToast(
        "Website settings saved"
      );
    } catch (error) {
      showToast(
        error?.response?.data?.detail ||
          "Could not save settings."
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const logout = async () => {
    try {
      await api.post("/admin/logout");
    } finally {
      navigate("/admin/login", {
        replace: true,
      });
    }
  };

  const updateContact = (
    key,
    value
  ) => {
    setSettings((current) => ({
      ...current,
      contact_links: {
        ...current.contact_links,
        [key]: value,
      },
    }));
  };

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-logo">
            03
          </div>

          <div>
            <h2>GOPUSWORLD03</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <nav className="admin-nav">
          {[
            [
              "Dashboard",
              LayoutDashboard,
            ],
            ["Users", Users],
            ["Movies", Film],
            ["Games", Gamepad2],
            ["Settings", Settings],
          ].map(([label, Icon]) => (
            <button
              key={label}
              className={`admin-nav-item ${
                activeMenu === label
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                setMenu(label)
              }
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-note">
          <ShieldCheck size={16} />
          <span>
            LIVE DATABASE CONTROL
          </span>
        </div>

        <button
          className="admin-logout"
          onClick={logout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="admin-header-small">
              GOPUSWORLD03 / CONTROL CENTER
            </p>

            <h1>{activeMenu}</h1>
          </div>

          <div className="admin-header-actions">
            <div className="admin-search">
              <Search size={17} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="Search users..."
              />
            </div>

            <button
              className="admin-icon-button"
              onClick={loadAll}
              title="Refresh"
            >
              <RefreshCw
                size={18}
                className={
                  loading
                    ? "admin-spin"
                    : ""
                }
              />
            </button>

            <div className="admin-profile">
              <div className="admin-avatar">
                A
              </div>

              <div>
                <strong>
                  Administrator
                </strong>

                <span>
                  Super Admin
                </span>
              </div>
            </div>
          </div>
        </header>

        {toast ? (
          <div className="admin-toast">
            <CheckCircle2 size={17} />
            {toast}
          </div>
        ) : null}

        {activeMenu === "Dashboard" ? (
          <>
            <section className="admin-welcome">
              <div>
                <span>
                  WELCOME BACK
                </span>

                <h2>
                  Everything is under
                  your control.
                </h2>

                <p>
                  Users, permissions,
                  movies, games and
                  website settings are
                  connected to the live
                  database.
                </p>
              </div>

              <button
                className="admin-primary-button"
                onClick={() =>
                  setMenu("Movies")
                }
              >
                <Plus size={17} />
                Add Content
              </button>
            </section>

            <section className="admin-stats">
              <Stat
                icon={Users}
                label="Total Users"
                value={users.length}
                note="Live database"
              />

              <Stat
                icon={Film}
                label="Total Movies"
                value={movies.length}
                note="Published links"
              />

              <Stat
                icon={Gamepad2}
                label="Total Games"
                value={games.length}
                note="Published links"
              />

              <Stat
                icon={Activity}
                label="Login Events"
                value={loginEvents.length}
                note="Recent activity"
              />
            </section>

            <section className="admin-content-grid">
              <UserPanel
                users={filteredUsers.slice(
                  0,
                  8
                )}
                onToggle={
                  togglePersonal
                }
                loading={loading}
                onOpen={() =>
                  setMenu("Users")
                }
              />

              <ContentPanel
                items={content.slice(
                  0,
                  8
                )}
                onDelete={
                  removeContent
                }
                onOpen={() =>
                  setMenu("Movies")
                }
              />
            </section>
          </>
        ) : null}

        {activeMenu === "Users" ? (
          <section className="admin-panel admin-large-panel">
            <PanelHeader
              title="User Information"
              subtitle="Every registered user and their saved verification details."
            />

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Date of Birth</th>
                    <th>Status</th>
                    <th>Personal</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map(
                    (user) => (
                      <tr
                        key={
                          user.user_id
                        }
                      >
                        <td>
                          <strong>
                            {user.name}
                          </strong>

                          <small>
                            Information
                            saved
                          </small>
                        </td>

                        <td>
                          {user.phone}
                        </td>

                        <td>
                          {user.email}
                        </td>

                        <td>
                          {
                            user.date_of_birth
                          }
                        </td>

                        <td>
                          <span className="admin-saved">
                            <CheckCircle2
                              size={13}
                            />
                            INFORMATION
                            SAVED
                          </span>
                        </td>

                        <td>
                          <button
                            className={`admin-permission ${
                              user.personal_access
                                ? "on"
                                : ""
                            }`}
                            onClick={() =>
                              togglePersonal(
                                user
                              )
                            }
                          >
                            {user.personal_access
                              ? "ALLOWED"
                              : "LOCKED"}
                          </button>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>

              {!loading &&
              filteredUsers.length ===
                0 ? (
                <EmptyState
                  icon={Users}
                  text="No users found."
                />
              ) : null}
            </div>
          </section>
        ) : null}

        {activeMenu === "Movies" ||
        activeMenu === "Games" ? (
          <ContentManager
            type={activeMenu.toLowerCase()}
            items={
              activeMenu === "Movies"
                ? movies
                : games
            }
            form={form}
            setForm={setForm}
            saving={savingContent}
            onSubmit={addContent}
            onDelete={removeContent}
          />
        ) : null}

        {activeMenu === "Settings" ? (
          <form
            className="admin-panel admin-settings-form"
            onSubmit={saveSettings}
          >
            <PanelHeader
              title="Website Settings"
              subtitle="Control the public name, announcement and Contact Me links."
            />

            <div className="admin-settings-grid">
              <Field
                label="Website Name"
                value={settings.site_title}
                onChange={(value) =>
                  setSettings({
                    ...settings,
                    site_title: value,
                  })
                }
              />

              <Field
                label="Tagline"
                value={settings.site_tagline}
                onChange={(value) =>
                  setSettings({
                    ...settings,
                    site_tagline: value,
                  })
                }
              />

              <Field
                label="Announcement"
                value={settings.announcement}
                onChange={(value) =>
                  setSettings({
                    ...settings,
                    announcement: value,
                  })
                }
              />

              {Object.keys(
                settings.contact_links || {}
              ).map((key) => (
                <Field
                  key={key}
                  label={`${key} link`}
                  value={
                    settings.contact_links[
                      key
                    ]
                  }
                  onChange={(value) =>
                    updateContact(
                      key,
                      value
                    )
                  }
                />
              ))}
            </div>

            <label className="admin-toggle-row">
              <span>
                <strong>
                  Maintenance mode
                </strong>

                <small>
                  Temporarily block
                  normal user login.
                </small>
              </span>

              <input
                type="checkbox"
                checked={Boolean(
                  settings.maintenance_mode
                )}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    maintenance_mode:
                      event.target
                        .checked,
                  })
                }
              />
            </label>

            <button
              className="admin-primary-button"
              type="submit"
              disabled={
                savingSettings
              }
            >
              {savingSettings
                ? "SAVING..."
                : "SAVE SETTINGS"}
            </button>
          </form>
        ) : null}
      </main>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  note,
}) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-icon">
        <Icon size={20} />
      </div>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </div>
  );
}

function PanelHeader({
  title,
  subtitle,
}) {
  return (
    <div className="admin-panel-header">
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function UserPanel({
  users,
  onToggle,
  loading,
  onOpen,
}) {
  return (
    <div className="admin-panel">
      <PanelHeader
        title="Recent Users"
        subtitle="Live account information from the database."
      />

      <div className="admin-user-list">
        {loading ? (
          <div className="admin-user">
            <div className="user-avatar">
              ...
            </div>

            <div>
              <strong>
                Loading users...
              </strong>

              <span>
                Fetching database
              </span>
            </div>
          </div>
        ) : (
          users.map((user) => (
            <div
              className="admin-user"
              key={user.user_id}
            >
              <div className="user-avatar">
                {user.name
                  ?.charAt(0)
                  ?.toUpperCase() ||
                  "U"}
              </div>

              <div>
                <strong>
                  {user.name}
                </strong>

                <span>
                  {user.email} ·{" "}
                  {user.phone}
                </span>

                <small>
                  DOB:{" "}
                  {user.date_of_birth}
                </small>
              </div>

              <button
                className={`admin-mini-permission ${
                  user.personal_access
                    ? "on"
                    : ""
                }`}
                onClick={() =>
                  onToggle(user)
                }
              >
                {user.personal_access
                  ? "PERSONAL ON"
                  : "PERSONAL OFF"}
              </button>
            </div>
          ))
        )}
      </div>

      <button
        className="admin-panel-link"
        onClick={onOpen}
      >
        OPEN ALL USERS →
      </button>
    </div>
  );
}

function ContentPanel({
  items,
  onDelete,
  onOpen,
}) {
  return (
    <div className="admin-panel">
      <PanelHeader
        title="Recent Content"
        subtitle="What users can open right now."
      />

      <div className="admin-content-list">
        {items.map((item) => (
          <div
            className="content-item"
            key={item.content_id}
          >
            <div className="content-icon">
              {item.content_type ===
              "movies" ? (
                <Film size={19} />
              ) : (
                <Gamepad2 size={19} />
              )}
            </div>

            <div>
              <strong>
                {item.title}
              </strong>

              <span>
                {item.content_type.toUpperCase()}{" "}
                · {item.url}
              </span>
            </div>

            <button
              className="admin-delete-icon"
              onClick={() =>
                onDelete(item)
              }
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Film}
          text="No content added yet."
        />
      ) : null}

      <button
        className="admin-panel-link"
        onClick={onOpen}
      >
        MANAGE CONTENT →
      </button>
    </div>
  );
}

function ContentManager({
  type,
  items,
  form,
  setForm,
  saving,
  onSubmit,
  onDelete,
}) {
  const label =
    type === "movies"
      ? "Movie"
      : "Game";

  return (
    <section className="admin-content-manager">
      <div className="admin-manager-head">
        <div>
          <span>
            CONTENT LIBRARY
          </span>

          <h2>
            {label}s
          </h2>

          <p>
            Add a title and the link
            users should open. It
            appears on the user page
            immediately.
          </p>
        </div>

        <div className="admin-manager-count">
          {items.length} LIVE
        </div>
      </div>

      <div className="admin-content-manager-grid">
        <form
          className="admin-panel admin-add-form"
          onSubmit={onSubmit}
        >
          <PanelHeader
            title={`Add ${label}`}
            subtitle="Paste the link you want users to open."
          />

          <Field
            label="Title"
            value={form.title}
            onChange={(value) =>
              setForm({
                ...form,
                title: value,
              })
            }
          />

          <Field
            label="Link / URL"
            value={form.url}
            onChange={(value) =>
              setForm({
                ...form,
                url: value,
              })
            }
          />

          <label className="admin-field">
            <span>
              Description
            </span>

            <textarea
              value={form.description}
              onChange={(event) =>
                setForm({
                  ...form,
                  description:
                    event.target
                      .value,
                })
              }
              placeholder="Optional description"
            />
          </label>

          <button
            className="admin-primary-button"
            type="submit"
            disabled={saving}
          >
            {saving
              ? "SAVING..."
              : `SAVE ${label.toUpperCase()}`}
          </button>
        </form>

        <div className="admin-panel">
          <PanelHeader
            title="Published"
            subtitle="Visible to normal users."
          />

          <div className="admin-content-list">
            {items.map((item) => (
              <div
                className="content-item"
                key={item.content_id}
              >
                <div className="content-icon">
                  {type ===
                  "movies" ? (
                    <Film size={19} />
                  ) : (
                    <Gamepad2
                      size={19}
                    />
                  )}
                </div>

                <div>
                  <strong>
                    {item.title}
                  </strong>

                  <span>
                    {item.url}
                  </span>
                </div>

                <button
                  className="admin-delete-icon"
                  onClick={() =>
                    onDelete(item)
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {items.length === 0 ? (
            <EmptyState
              icon={
                type === "movies"
                  ? Film
                  : Gamepad2
              }
              text={`No ${type} added yet.`}
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
}) {
  return (
    <label className="admin-field">
      <span>{label}</span>

      <input
        value={value || ""}
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
      />
    </label>
  );
}

function EmptyState({
  icon: Icon,
  text,
}) {
  return (
    <div className="admin-empty-state">
      <Icon size={28} />
      <span>{text}</span>
    </div>
  );
}