import { useEffect, useMemo, useState } from 'react';
import API from '../api';
import Navbar from '../components/Navbar';
import StudentModal from '../components/StudentModal';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [genderFilter, setGenderFilter] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/students');
      setStudents(Array.isArray(data) ? data : data.students || []);
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message || 'Failed to load students'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const courses = useMemo(() => {
    const unique = new Set(
      students.map((s) => s.course?.trim()).filter(Boolean)
    );
    return ['ALL', ...Array.from(unique)];
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((st) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        st.rollNo?.toLowerCase().includes(q) ||
        st.fullName?.toLowerCase().includes(q) ||
        st.email?.toLowerCase().includes(q) ||
        st.course?.toLowerCase().includes(q);

      const matchesCourse =
        courseFilter === 'ALL' ||
        st.course?.toLowerCase() === courseFilter.toLowerCase();

      const matchesGender =
        genderFilter === 'ALL' ||
        st.gender?.toLowerCase() === genderFilter.toLowerCase();

      return matchesSearch && matchesCourse && matchesGender;
    });
  }, [students, search, courseFilter, genderFilter]);

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setModalOpen(true);
  };

  const handleSaveStudent = async (formData) => {
    setSubmitting(true);
    try {
      if (editingStudent) {
        await API.put(`/students/${editingStudent._id}`, formData);
        showToast('success', 'Student record updated successfully.');
      } else {
        await API.post('/students', formData);
        showToast('success', 'New student added successfully.');
      }
      setModalOpen(false);
      setEditingStudent(null);
      fetchStudents();
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message || 'Could not save student record.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${student.fullName}" (${student.rollNo})?`
    );
    if (!confirmed) return;

    try {
      await API.delete(`/students/${student._id}`);
      showToast('success', 'Student deleted successfully.');
      fetchStudents();
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message || 'Failed to delete student.'
      );
    }
  };

  const maleCount = students.filter((s) => s.gender === 'Male').length;
  const femaleCount = students.filter((s) => s.gender === 'Female').length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {toast && (
          <div
            className={`mb-5 px-4 py-3 rounded-xl text-sm font-medium border ${
              toast.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {toast.text}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Students Directory
            </h2>
            <p className="text-sm text-slate-500">
              {isAdmin
                ? 'Manage student enrollments, profiles, and records.'
                : 'Read-only directory view. Contact an administrator to modify records.'}
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl shadow-xs transition cursor-pointer"
            >
              <span className="text-base leading-none">+</span>
              Add Student
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Total Students
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-1">
              {students.length}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Active Courses
            </p>
            <p className="text-3xl font-bold text-indigo-600 mt-1">
              {Math.max(courses.length - 1, 0)}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Male / Female
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {maleCount}{' '}
              <span className="text-sm font-normal text-slate-400">/</span>{' '}
              {femaleCount}
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 mb-6 grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Search by Roll No, Name, Email, Course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="md:col-span-2 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {courses.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Courses' : c}
              </option>
            ))}
          </select>

          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Mobile View (< md): Clean Stacked Cards */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {loading ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
              Loading student records...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
              No matching student records found.
            </div>
          ) : (
            filteredStudents.map((st) => (
              <div
                key={st._id}
                className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-semibold text-indigo-700">
                      #{st.rollNo}
                    </span>
                    <h3 className="text-base font-semibold text-slate-900 truncate">
                      {st.fullName}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{st.email}</p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded-md">
                    {st.course}
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1 pt-1 border-t border-slate-100">
                  <p>
                    <strong className="text-slate-700">Phone:</strong> {st.phone}
                  </p>
                  <p>
                    <strong className="text-slate-700">Gender:</strong>{' '}
                    {st.gender}
                  </p>
                  <p className="break-words">
                    <strong className="text-slate-700">Address:</strong>{' '}
                    {st.address || '—'}
                  </p>
                </div>

                {isAdmin && (
                  <div className="pt-2 flex items-center gap-2 border-t border-slate-100">
                    <button
                      onClick={() => handleOpenEdit(st)}
                      className="flex-1 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(st)}
                      className="flex-1 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Desktop / Tablet View (>= md): Full Data Table */}
        <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-600">
                  <th className="py-3.5 px-4">Roll No</th>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">Course</th>
                  <th className="py-3.5 px-4">Gender</th>
                  <th className="py-3.5 px-4">Address</th>
                  {isAdmin && (
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 7 : 6}
                      className="py-10 text-center text-slate-500"
                    >
                      Loading student records...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 7 : 6}
                      className="py-10 text-center text-slate-500"
                    >
                      No matching student records found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st) => (
                    <tr
                      key={st._id}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-indigo-700">
                        {st.rollNo}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-900">
                          {st.fullName}
                        </p>
                        <p className="text-xs text-slate-500">{st.email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {st.phone}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded-md">
                          {st.course}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {st.gender}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                        {st.address || '—'}
                      </td>
                      {isAdmin && (
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => handleOpenEdit(st)}
                            className="px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg mr-2 transition cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(st)}
                            className="px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {isAdmin && (
        <StudentModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingStudent(null);
          }}
          onSave={handleSaveStudent}
          editingStudent={editingStudent}
          submitting={submitting}
        />
      )}
    </div>
  );
}