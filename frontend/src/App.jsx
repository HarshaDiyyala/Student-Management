import { useEffect, useMemo, useState } from "react";
import { BookOpen, GraduationCap, LayoutDashboard, Plus, Search, Pencil, Trash2, Users, X, RefreshCw } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
const emptyForm = { name: "", email: "", course: "", year: "1" };

export default function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadStudents(query = search) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/students?search=${encodeURIComponent(query)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load students");
      setStudents(data);
    } catch (err) {
      setError(`${err.message}. Check that the backend is running and VITE_API_URL is correct.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadStudents(""); }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadStudents(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const total = students.length;
  const courses = useMemo(() => new Set(students.map((student) => student.course)).size, [students]);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setNotice("");
  }

  function openEdit(student) {
    setEditingId(student._id);
    setForm({ name: student.name, email: student.email, course: student.course, year: String(student.year) });
    setShowForm(true);
    setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_URL}/students${editingId ? `/${editingId}` : ""}`, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, year: Number(form.year) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to save student");
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      setNotice(editingId ? "Student details updated." : "Student added successfully.");
      await loadStudents(search);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_URL}/students/${student._id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to delete student");
      setNotice("Student deleted.");
      await loadStudents(search);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-icon"><GraduationCap size={23} /></div><span>Campus<span className="brand-light">Desk</span></span></div>
        <div className="nav-label">WORKSPACE</div>
        <div className="nav-item active"><LayoutDashboard size={18} /> Dashboard</div>
        <div className="nav-item"><Users size={18} /> Students</div>
        <div className="sidebar-bottom"><div className="help-icon">?</div><div><b>Student Portal</b><small>Management workspace</small></div></div>
      </aside>

      <main className="main">
        <header className="topbar"><div><span className="crumb">Workspace</span><span className="slash">/</span><b>Dashboard</b></div><div className="profile"><div className="avatar">AD</div><div><b>Admin Desk</b><small>Administrator</small></div></div></header>
        <section className="content">
          <div className="welcome-row"><div><div className="eyebrow">OVERVIEW</div><h1>Student Dashboard</h1><p>Manage your student records in one place.</p></div><button className="primary-btn" onClick={openAdd}><Plus size={18}/> Add Student</button></div>

          {error && <div className="alert error">{error}</div>}
          {notice && <div className="alert success">{notice}</div>}

          <div className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>Total Students</span><div className="stat-icon purple"><Users size={19}/></div></div><strong>{total}</strong><small>Currently listed records</small></div>
            <div className="stat-card"><div className="stat-top"><span>Courses</span><div className="stat-icon blue"><BookOpen size={19}/></div></div><strong>{courses}</strong><small>Unique courses represented</small></div>
            <div className="stat-card"><div className="stat-top"><span>Academic Years</span><div className="stat-icon green"><GraduationCap size={19}/></div></div><strong>{new Set(students.map(s => s.year)).size}</strong><small>Years represented</small></div>
          </div>

          <section className="table-card">
            <div className="table-heading"><div><h2>All Students</h2><p>View, search and manage student information.</p></div><button className="icon-btn" onClick={() => loadStudents()} title="Refresh"><RefreshCw size={17}/></button></div>
            <div className="toolbar"><div className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email or course..." /></div><span className="result-count">{students.length} records</span></div>
            <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>EMAIL ADDRESS</th><th>COURSE</th><th>YEAR</th><th className="actions-head">ACTIONS</th></tr></thead>
              <tbody>
                {loading ? <tr><td colSpan="5" className="empty">Loading student records...</td></tr> :
                 students.length === 0 ? <tr><td colSpan="5" className="empty"><div className="empty-icon"><Users size={24}/></div><b>No students found</b><span>Add a student or try another search.</span></td></tr> :
                 students.map(student => <tr key={student._id}><td><div className="student-cell"><div className="student-avatar">{student.name.split(" ").map(n => n[0]).slice(0,2).join("").toUpperCase()}</div><b>{student.name}</b></div></td><td className="muted">{student.email}</td><td><span className="course-pill">{student.course}</span></td><td><span className="year-pill">Year {student.year}</span></td><td><div className="row-actions"><button className="action edit" onClick={() => openEdit(student)} title="Edit"><Pencil size={16}/></button><button className="action delete" onClick={() => deleteStudent(student)} title="Delete"><Trash2 size={16}/></button></div></td></tr>)}
              </tbody>
            </table></div>
            <div className="table-footer">Showing <b>{students.length}</b> student record(s)</div>
          </section>
          <footer>CampusDesk · Student Management System <span>Built for learning full-stack deployment</span></footer>
        </section>
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
        <div className="modal"><div className="modal-head"><div><h2>{editingId ? "Edit student" : "Add new student"}</h2><p>Enter the student details below.</p></div><button className="icon-btn" onClick={() => setShowForm(false)}><X size={19}/></button></div>
          <form onSubmit={handleSubmit}><label>Full name<input required maxLength="80" value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="e.g. Anjali Kumar"/></label><label>Email address<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="anjali@example.com"/></label><label>Course<input required maxLength="80" value={form.course} onChange={e => setForm({...form, course:e.target.value})} placeholder="e.g. Information Technology"/></label><label>Academic year<select value={form.year} onChange={e => setForm({...form, year:e.target.value})}>{[1,2,3,4,5,6].map(y => <option key={y} value={y}>Year {y}</option>)}</select></label>
            <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-btn" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add student"}</button></div>
          </form>
        </div>
      </div>}
    </div>
  );
}
