import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import {
  LogOut,
  PlusCircle,
  FileText,
  Clock,
  CheckCircle,
  Trash2,
  Pencil,
  PlayCircle,
  BarChart3,
  ClipboardList,
  Trophy,
} from "lucide-react";

function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const [stats, setStats] = useState({
    totalAssignments: 0,
    attemptedAssignments: 0,
    averageScore: 0,
  });

  useEffect(() => {
    fetchAssignments();
    fetchDashboardStats();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await api.get("/assignments");
      setAssignments(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Failed to fetch assignments:", error);
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      setStatsLoading(true);
      const res = await api.get("/dashboard/stats");
      setStats({
        totalAssignments: res.data?.totalAssignments || 0,
        attemptedAssignments: res.data?.attemptedAssignments || 0,
        averageScore: res.data?.averageScore || 0,
      });
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
      setStats({
        totalAssignments: 0,
        attemptedAssignments: 0,
        averageScore: 0,
      });
    } finally {
      setStatsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      logout();
      navigate("/login");
    }
  };

  const handleDelete = async (assignmentId) => {
    const confirmed = window.confirm("Are you sure you want to delete this assignment?");
    if (!confirmed) return;

    try {
      setDeletingId(assignmentId);
      await api.delete(`/assignments/${assignmentId}`);
      setAssignments((prev) => prev.filter((item) => item.id !== assignmentId));

      setStats((prev) => ({
        ...prev,
        totalAssignments:
          prev.totalAssignments > 0 ? prev.totalAssignments - 1 : 0,
      }));
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Failed to delete assignment");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No date";
    return new Date(dateString).toLocaleDateString();
  };

 
  const isAdmin = user?.role === "admin";
const isUser = user?.role === "user";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                Dashboard
              </h1>
              <p className="text-gray-600 mt-2">
                Welcome, <span className="font-semibold">{user?.name}</span>
              </p>
              <p className="text-sm text-indigo-600 mt-1 capitalize">
                Role: {user?.role}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
           <button
  onClick={() => navigate("/create-assignment")}
  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold transition-all"
>
  <PlusCircle className="w-5 h-5" />
  Create Assignment
</button>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-5 py-3 rounded-xl font-semibold transition-all"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-indigo-100 p-3 rounded-2xl">
                <ClipboardList className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-2">Total Assignments</p>
            <h3 className="text-3xl font-bold text-gray-900">
              {statsLoading ? "..." : stats.totalAssignments}
            </h3>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-amber-100 p-3 rounded-2xl">
                <BarChart3 className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-2">Attempted Assignments</p>
            <h3 className="text-3xl font-bold text-gray-900">
              {statsLoading ? "..." : stats.attemptedAssignments}
            </h3>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-emerald-100 p-3 rounded-2xl">
                <Trophy className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-2">Average Score</p>
            <h3 className="text-3xl font-bold text-gray-900">
              {statsLoading ? "..." : `${stats.averageScore}%`}
            </h3>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {isAdmin ? "Your Assignments" : "Available Assignments"}
          </h2>
          <p className="text-gray-600">
            {isAdmin
              ? "Manage the assignments you created."
              : "Take available assignments and track your progress."}
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl shadow-xl p-10 text-center text-lg text-gray-600">
            Loading assignments...
          </div>
        ) : assignments.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-xl p-10 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              No assignments found
            </h3>
            <p className="text-gray-500">
              {isAdmin
                ? "You haven’t created any assignments yet."
                : "No assignments are available right now."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100 hover:shadow-2xl transition-all"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
  <div>
    <h3 className="text-2xl font-bold text-gray-900">
      {assignment.title}
    </h3>
    <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-gray-500">
      <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-medium">
        {(assignment.language || assignment.languages || "N/A")
          .toString()
          .toUpperCase()}
      </span>
      <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium">
        Level {assignment.difficulty}
      </span>
    </div>
  </div>

  <div
    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold ${
      assignment.status === "Completed"
        ? "bg-emerald-50 text-emerald-700"
        : "bg-amber-50 text-amber-700"
    }`}
  >
    {assignment.status === "Completed" ? (
      <CheckCircle className="w-4 h-4" />
    ) : (
      <Clock className="w-4 h-4" />
    )}
    {assignment.status || "Pending"}
  </div>
</div>

                <div className="space-y-3 text-gray-600 text-sm mb-6">
                  <p>
                    <span className="font-semibold text-gray-800">Created:</span>{" "}
                    {formatDate(assignment.created_at)}
                  </p>

                  {isUser && assignment.is_submitted && (
                    <>
                      <p>
                        <span className="font-semibold text-gray-800">Score:</span>{" "}
                        {assignment.score ?? 0}%
                      </p>
                      <p>
                        <span className="font-semibold text-gray-800">Questions:</span>{" "}
                        {assignment.total_questions ?? 0}
                      </p>
                    </>
                  )}
                </div>

         <div className="flex flex-wrap gap-3">
  {(isUser || isAdmin) && (
    <button
      onClick={() => navigate(`/take-assignment/${assignment.id}`)}
      className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold transition-all"
    >
      <PlayCircle className="w-5 h-5" />
      {assignment.is_submitted ? "Retake Assignment" : "Take Assignment"}
    </button>
  )}

  {isAdmin && (
    <>
      <button
        onClick={() => navigate(`/update-assignment/${assignment.id}`)}
        className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-semibold transition-all"
      >
        <Pencil className="w-5 h-5" />
        Update
      </button>

      <button
        onClick={() => handleDelete(assignment.id)}
        disabled={deletingId === assignment.id}
        className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-xl font-semibold transition-all disabled:opacity-50"
      >
        <Trash2 className="w-5 h-5" />
        {deletingId === assignment.id ? "Deleting..." : "Delete"}
      </button>
    </>
  )}
</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;