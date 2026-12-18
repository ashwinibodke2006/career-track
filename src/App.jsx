import { supabase } from "./supabaseClient";
import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Auth from "./Auth";

const initialApps = [
  { id: 1, company: "Google", role: "Software Engineer Intern", status: "Applied", date: "2026-12-16", interviewDate: "", notes: "" },
  { id: 2, company: "Microsoft", role: "Frontend Developer Intern", status: "Interview", date: "2026-12-14", interviewDate: "2027-01-05", notes: "Prepare React questions" },
  { id: 3, company: "Amazon", role: "Web Development Intern", status: "Shortlisted", date: "2026-12-12", interviewDate: "", notes: "" },
  { id: 4, company: "Infosys", role: "System Engineer Intern", status: "Rejected", date: "2026-12-10", interviewDate: "", notes: "" },
];

const emptyForm = {
  company: "",
  role: "",
  status: "Applied",
  date: new Date().toISOString().slice(0, 10),
  interviewDate: "",
  notes: "",
};

function App() {
  const [page, setPage] = useState("Dashboard");
  const [dark, setDark] = useState(
    () => localStorage.getItem("careertrack-theme") === "dark"
  );

  const [applications, setApplications] = useState([]);
  const [session, setSession] = useState(null);

useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session);
  });

  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session);
  });

  return () => subscription.unsubscribe();
}, []);

  useEffect(() => {
    async function loadApplications() {
      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading applications:", error);
      } else {
        const formatted = data.map((row) => ({
          ...row,
          date: row.applied_date || "",
          interviewDate: row.interview_date || "",
        }));
        setApplications(formatted);
      }
    }

    loadApplications();
  }, []);

  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("careertrack-profile")) || {
        name: "Student User",
        email: "",
        education: "Computer Engineering",
        skills: "HTML, CSS, JavaScript, React",
        goal: "Software Developer",
      };
    } catch {
      return {
        name: "Student User",
        email: "",
        education: "Computer Engineering",
        skills: "HTML, CSS, JavaScript, React",
        goal: "Software Developer",
      };
    }
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [profileSaved, setProfileSaved] = useState(false);


  useEffect(() => {
    localStorage.setItem("careertrack-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    localStorage.setItem("careertrack-profile", JSON.stringify(profile));
  }, [profile]);

  const stats = useMemo(() => ({
    total: applications.length,
    applied: applications.filter(a => a.status === "Applied").length,
    interviews: applications.filter(a => a.status === "Interview").length,
    shortlisted: applications.filter(a => a.status === "Shortlisted").length,
    selected: applications.filter(a => a.status === "Selected").length,
    rejected: applications.filter(a => a.status === "Rejected").length,
  }), [applications]);

  const upcoming = applications
    .filter(a => a.interviewDate && a.interviewDate >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate));

  const filtered = applications.filter(a => {
    const matchSearch =
      a.company.toLowerCase().includes(search.toLowerCase()) ||
      a.role.toLowerCase().includes(search.toLowerCase());

    const matchStatus = filter === "All" || a.status === filter;
    return matchSearch && matchStatus;
  });

  function openAddForm() {
    setEditing(null);
    setForm({ ...emptyForm, date: new Date().toISOString().slice(0, 10) });
    setFormOpen(true);
  }

  function openEditForm(app) {
    setEditing(app.id);
    setForm({
      company: app.company,
      role: app.role,
      status: app.status,
      date: app.date,
      interviewDate: app.interviewDate || "",
      notes: app.notes || "",
    });
    setFormOpen(true);
  }

  async function saveApplication(e) {
    e.preventDefault();

    const payload = {
      company: form.company,
      role: form.role,
      status: form.status,
      applied_date: form.date || null,
      interview_date: form.interviewDate || null,
      notes: form.notes,
    };

    if (editing !== null) {
      const { data, error } = await supabase
        .from("applications")
        .update(payload)
        .eq("id", editing)
        .select();

      if (error) {
        console.error("Error updating application:", error);
        return;
      }

      const updated = {
        ...data[0],
        date: data[0].applied_date || "",
        interviewDate: data[0].interview_date || "",
      };

      setApplications((prev) =>
        prev.map((a) => (a.id === editing ? updated : a))
      );
    } else {
      const { data, error } = await supabase
        .from("applications")
        .insert([payload])
        .select();

      if (error) {
        console.error("Error adding application:", error);
        return;
      }

      const created = {
        ...data[0],
        date: data[0].applied_date || "",
        interviewDate: data[0].interview_date || "",
      };

      setApplications((prev) => [created, ...prev]);
    }

    setFormOpen(false);
    setEditing(null);
    setForm(emptyForm);
  }
  async function deleteApplication(id) {
    if (!window.confirm("Delete this application permanently?")) return;

    const { error } = await supabase
      .from("applications")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting application:", error);
      return;
    }

    setApplications((prev) => prev.filter((a) => a.id !== id));
  }

  async function updateStatus(id, status) {
    const { error } = await supabase
      .from("applications")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("Error updating status:", error);
      return;
    }

    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
  }

  function exportCSV() {
    const headers = ["Company", "Role", "Status", "Applied Date", "Interview Date", "Notes"];
    const rows = applications.map(a => [
      a.company, a.role, a.status, a.date, a.interviewDate || "", a.notes || ""
    ]);

    const escapeCSV = value =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map(row => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "careertrack-applications.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

const menu = [
  { name: "Dashboard", icon: "▦" },
  { name: "Applications", icon: "▤" },
  { name: "Kanban Board", icon: "▥" },
  { name: "Analytics", icon: "▣" },
  { name: "Interviews", icon: "▢" },
  { name: "My Profile", icon: "◉" },
];


  const statusOptions = ["Applied", "Interview", "Shortlisted", "Rejected", "Selected"];

  function Status({ value, onChange }) {
    return (
      <select
        className={`status-select status-${value.toLowerCase()}`}
        value={value}
        onChange={e => onChange?.(e.target.value)}
      >
        {statusOptions.map(s => <option key={s}>{s}</option>)}
      </select>
    );
  }

  function ApplicationTable({ items }) {
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>COMPANY</th>
              <th>POSITION</th>
              <th>APPLIED DATE</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {items.map(a => (
              <tr key={a.id}>
                <td><strong>{a.company}</strong></td>
                <td>{a.role}</td>
                <td>{a.date}</td>
                <td>
                  <Status value={a.status} onChange={status => updateStatus(a.id, status)} />
                </td>
                <td>
                  <div className="actions">
                    <button className="small-btn edit" onClick={() => openEditForm(a)}>Edit</button>
                    <button className="small-btn delete" onClick={() => deleteApplication(a.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan="5" className="empty">No applications found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  function ApplicationForm() {
    return (
      <div className="modal-backdrop" onMouseDown={e => {
        if (e.target === e.currentTarget) setFormOpen(false);
      }}>
        <form className="modal" onSubmit={saveApplication}>
          <div className="modal-heading">
            <div>
              <h2>{editing !== null ? "Edit Application" : "Add Application"}</h2>
              <p>Enter your job application details.</p>
            </div>
            <button type="button" className="close-btn" onClick={() => setFormOpen(false)}>×</button>
          </div>

          <label>Company Name *
            <input required value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="e.g. Google" />
          </label>

          <label>Job Position *
            <input required value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="e.g. Frontend Developer Intern" />
          </label>

          <label>Application Status
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {statusOptions.map(s => <option key={s}>{s}</option>)}
            </select>
          </label>

          <label>Application Date
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </label>

          <label>Interview Date
            <input type="date" value={form.interviewDate} onChange={e => setForm({ ...form, interviewDate: e.target.value })} />
          </label>

          <label>Notes
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Add reminders or interview preparation notes..." />
          </label>

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={() => setFormOpen(false)}>Cancel</button>
            <button type="submit" className="primary-btn">{editing !== null ? "Save Changes" : "Add Application"}</button>
          </div>
        </form>
      </div>
    );
  }

  function Dashboard() {
    return (
      <>
        <div className="welcome">
          <div>
            <span className="eyebrow">YOUR CAREER JOURNEY</span>
            <h1>Welcome back, {profile.name || "Student"}! 👋</h1>
            <p>Here's an overview of your career progress.</p>
          </div>
          <button className="primary-btn" onClick={openAddForm}>＋ Add Application</button>
        </div>

        <div className="stats-grid">
          {[
            ["Total Applications", stats.total, "📁"],
            ["Interviews", stats.interviews, "💼"],
            ["Shortlisted", stats.shortlisted, "⭐"],
            ["Selected", stats.selected, "🏆"],
          ].map(([label, value, icon]) => (
            <div className="stat-card" key={label}>
              <div className="stat-icon">{icon}</div>
              <p>{label}</p>
              <h2>{value}</h2>
              <span>Current records</span>
            </div>
          ))}
        </div>

        <div className="content-card">
          <div className="card-heading">
            <div><h2>Recent Applications</h2><p>Your latest job application records.</p></div>
            <button className="text-btn" onClick={() => setPage("Applications")}>View all →</button>
          </div>
          <ApplicationTable items={[...applications].slice(-5).reverse()} />
        </div>

        <div className="content-card">
          <div className="card-heading">
            <div><h2>Upcoming Interviews</h2><p>Keep track of your interview dates.</p></div>
            <button className="text-btn" onClick={() => setPage("Interviews")}>View calendar →</button>
          </div>
          {upcoming.length === 0 ? (
            <p className="empty">No upcoming interviews. Add an interview date to an application.</p>
          ) : upcoming.slice(0, 3).map(a => (
            <div className="interview-row" key={a.id}>
              <div className="date-box">{new Date(a.interviewDate + "T00:00:00").toLocaleDateString("en", { day: "2-digit", month: "short" })}</div>
              <div><strong>{a.company}</strong><p>{a.role}</p></div>
            </div>
          ))}
        </div>
      </>
    );
  }

  function ApplicationsPage() {
    return (
      <>
        <div className="page-intro">
          <div><h1>Applications</h1><p>Manage and track all your job applications.</p></div>
          <button className="primary-btn" onClick={openAddForm}>＋ Add Application</button>
        </div>

        <div className="content-card">
          <div className="toolbar">
            <input placeholder="Search company or position..." value={search} onChange={e => setSearch(e.target.value)} />
            <select value={filter} onChange={e => setFilter(e.target.value)}>
              <option>All</option>
              {statusOptions.map(s => <option key={s}>{s}</option>)}
            </select>
            <button className="secondary-btn" onClick={exportCSV}>↓ Export CSV</button>
          </div>
          <p className="result-count">Showing {filtered.length} of {applications.length} applications</p>
          <ApplicationTable items={filtered} />
        </div>
      </>
    );
  }

  function AnalyticsPage() {
    const rows = statusOptions.map(status => ({
      status,
      count: applications.filter(a => a.status === status).length,
    }));
    const positive = stats.interviews + stats.shortlisted + stats.selected;

    return (
      <>
        <div className="page-intro">
          <div><h1>Analytics</h1><p>Understand your application performance.</p></div>
        </div>

        <div className="stats-grid">
          {[
            ["Total Applications", stats.total],
            ["Interview Rate", stats.total ? Math.round(stats.interviews / stats.total * 100) + "%" : "0%"],
            ["Positive Responses", positive],
            ["Rejections", stats.rejected],
          ].map(([label, value]) => (
            <div className="stat-card" key={label}>
              <p>{label}</p><h2>{value}</h2><span>Based on current records</span>
            </div>
          ))}
        </div>

        <div className="content-card">
          <h2>Application Status Overview</h2>
          <p className="muted">Distribution of your current applications.</p>
          {rows.map(row => (
            <div className="bar-row" key={row.status}>
              <div className="bar-label"><span>{row.status}</span><strong>{row.count}</strong></div>
              <div className="bar-track">
                <div className={`bar-fill bar-${row.status.toLowerCase()}`} style={{ width: `${stats.total ? row.count / stats.total * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  function InterviewsPage() {
    const scheduled = applications
      .filter(a => a.interviewDate)
      .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate));

    return (
      <>
        <div className="page-intro">
          <div><h1>Interviews</h1><p>Plan and prepare for your upcoming interviews.</p></div>
          <button className="primary-btn" onClick={openAddForm}>＋ Schedule Interview</button>
        </div>

        <div className="content-card">
          <h2>Interview Schedule</h2>
          <p className="muted">Add an interview date when creating or editing an application.</p>
          {scheduled.length === 0 ? (
            <div className="empty">No interviews scheduled yet. Add an interview date to an application.</div>
          ) : scheduled.map(a => (
            <div className="interview-row interview-card" key={a.id}>
              <div className="date-box">{new Date(a.interviewDate + "T00:00:00").toLocaleDateString("en", { day: "2-digit", month: "short" })}</div>
              <div className="interview-details">
                <strong>{a.company}</strong>
                <p>{a.role}</p>
                <span>{a.interviewDate}</span>
                {a.notes && <p className="muted">Notes: {a.notes}</p>}
              </div>
              <button className="small-btn edit" onClick={() => openEditForm(a)}>Edit</button>
            </div>
          ))}
        </div>
      </>
    );
  }

  function ProfilePage() {
    return (
      <div className="content-card profile-card">
        <div className="profile-avatar">{(profile.name || "S").charAt(0).toUpperCase()}</div>
        <h2>My Profile</h2>
        <p className="muted">Manage your career information.</p>

        <form className="profile-form" onSubmit={e => {
          e.preventDefault();
          setProfileSaved(true);
          setTimeout(() => setProfileSaved(false), 2500);
        }}>
          <label>Full Name
            <input value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} />
          </label>
          <label>Email Address
            <input type="email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} placeholder="your@email.com" />
          </label>
          <label>Education
            <input value={profile.education} onChange={e => setProfile({ ...profile, education: e.target.value })} />
          </label>
          <label>Skills
            <textarea value={profile.skills} onChange={e => setProfile({ ...profile, skills: e.target.value })} />
          </label>
          <label>Career Goal
            <input value={profile.goal} onChange={e => setProfile({ ...profile, goal: e.target.value })} />
          </label>
          <button className="primary-btn" type="submit">Save Profile</button>
          {profileSaved && <span className="success-message">Profile saved successfully!</span>}
        </form>
      </div>
    );
  }

function KanbanPage() {
  const columns = [
    "Applied",
    "Interview",
    "Shortlisted",
    "Selected",
    "Rejected",
  ];

  function handleDrop(e, newStatus) {
    e.preventDefault();

    const id = Number(e.dataTransfer.getData("applicationId"));

    if (id) {
      updateStatus(id, newStatus);
    }
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>Kanban Board</h1>
          <p>Drag and drop applications to update their status.</p>
        </div>

        <button className="primary-btn" onClick={openAddForm}>
          + Add Application
        </button>
      </div>

      <div className="kanban-board">
        {columns.map(status => {
          const items = applications.filter(
            app => app.status === status
          );

          return (
            <div
              className="kanban-column"
              key={status}
              onDragOver={e => e.preventDefault()}
              onDrop={e => handleDrop(e, status)}
            >
              <div className="kanban-column-heading">
                <div>
                  <span className={`kanban-dot dot-${status.toLowerCase()}`} />
                  <strong>{status}</strong>
                </div>

                <span className="kanban-count">
                  {items.length}
                </span>
              </div>

              <div className="kanban-cards">
                {items.map(app => (
                  <div
                    className="kanban-card"
                    key={app.id}
                    draggable
                    onDragStart={e => {
                      e.dataTransfer.setData(
                        "applicationId",
                        String(app.id)
                      );
                    }}
                  >
                    <div className="kanban-card-top">
                      <strong>{app.company}</strong>
                      <span>⠿</span>
                    </div>

                    <p>{app.role}</p>

                    <div className="kanban-card-date">
                      Applied: {app.date}
                    </div>

                    {app.interviewDate && (
                      <div className="kanban-interview">
                        📅 {app.interviewDate}
                      </div>
                    )}

                    <button
                      className="small-btn edit"
                      onClick={() => openEditForm(app)}
                    >
                      Edit Details
                    </button>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="kanban-empty">
                    Drop applications here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}


 const pageComponents = {
  Dashboard: Dashboard(),
  Applications: ApplicationsPage(),
  "Kanban Board": KanbanPage(),
  Analytics: AnalyticsPage(),
  Interviews: InterviewsPage(),
  "My Profile": ProfilePage(),
};

if (!session) {
  return <Auth />;
}
  return (
    <div className={`app-layout ${dark ? "dark" : ""}`}>
      <aside className="sidebar">
        <div className="brand"><span className="brand-icon">C</span> CareerTrack</div>
        <p className="menu-label">WORKSPACE</p>
        <nav>
          <button
  className="nav-link"
  onClick={() => supabase.auth.signOut()}
  style={{ marginTop: "12px", cursor: "pointer" }}
>
  Log Out
</button>
          {menu.map(item => (
            <button
              key={item.name}
              className={`nav-link ${page === item.name ? "active" : ""}`}
              onClick={() => {
                setPage(item.name);
                setSearch("");
                setFilter("All");
              }}
            >
              <span>{item.icon}</span>{item.name}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-box">
            <h4>Keep moving forward!</h4>
            <p>Your next opportunity could be just around the corner.</p>
          </div>
          <div className="user-profile">
            <div className="avatar">{(profile.name || "S").charAt(0).toUpperCase()}</div>
            <div><strong>{profile.name || "Student"}</strong><p>{profile.education}</p></div>
          </div>
          <button
  type="button"
  onClick={() => supabase.auth.signOut()}
  style={{
    marginTop: "12px",
    width: "100%",
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1px solid #fecaca",
    backgroundColor: "#fef2f2",
    color: "#dc2626",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
  }}
>
  Log Out
</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><p className="breadcrumb">Workspace / {page}</p><h2>{page}</h2></div>
          <div className="top-actions">
            <button className="theme-btn" onClick={() => setDark(!dark)}>
              {dark ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
            <div className="avatar">{(profile.name || "S").charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <div className="page-content">
          {pageComponents[page]}
        </div>

        <footer>© {new Date().getFullYear()} CareerTrack · Student Career Management Platform</footer>
      </main>

      {formOpen && ApplicationForm()}
    </div>
  );
}

export default App;
