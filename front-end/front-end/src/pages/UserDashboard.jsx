
import { useState, useEffect } from "react";

function UserDashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [searchTask, setSearchTask] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isEditing, setIsEditing] = useState(false);

  // Profile from logged-in user
  const [profile, setProfile] = useState(() => {
    const savedUser = JSON.parse(localStorage.getItem("user") || "null");

    return {
      name: savedUser?.name || "",
      email: savedUser?.email || "",
      role: savedUser?.role || "user",
    };
  });

  // Tasks from MongoDB
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const menuItems = ["Dashboard", "My Tasks", "Profile"];

  // Fetch logged-in user's assigned tasks
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "https://task-manager-app-gt9w.onrender.com/api/tasks",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();
        console.log("Tasks from backend:", data);
        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch tasks");
        }

        setTasks(data.tasks);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // Dashboard statistics
  const stats = [
    {
      title: "Total Tasks",
      count: tasks.length,
      color: "text-blue-600",
    },
    {
      title: "Pending",
      count: tasks.filter((task) => task.status === "Pending").length,
      color: "text-yellow-600",
    },
    {
      title: "In Progress",
      count: tasks.filter((task) => task.status === "In Progress").length,
      color: "text-purple-600",
    },
    {
      title: "Completed",
      count: tasks.filter((task) => task.status === "Completed").length,
      color: "text-green-600",
    },
  ];

  // Search and status filtering
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchTask.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Priority colors
  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-600";
      case "Medium":
        return "bg-yellow-100 text-yellow-600";
      case "Low":
        return "bg-green-100 text-green-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // Status colors
  const getStatusStyle = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-700";
      case "In Progress":
        return "bg-blue-100 text-blue-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // Update task status in MongoDB
const handleStatusChange = async (id, newStatus) => {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `https://task-manager-app-gt9w.onrender.com/api/tasks/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Status update failed");
    }

    setTasks((prev) =>
      prev.map((task) =>
        task._id === id
          ? { ...task, status: newStatus }
          : task
      )
    );

    alert("Task status updated successfully!");
  } catch (error) {
    alert(error.message);
  }
};

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col p-5">

        <h2 className="text-2xl font-bold mb-10 text-blue-400">
          Task Manager
        </h2>

        <nav className="flex-1 space-y-3">
          {menuItems.map((item) => (
            <button
              key={item}
              onClick={() => setActiveMenu(item)}
              className={`w-full text-left px-4 py-3 rounded-lg transition ${
                activeMenu === item
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-slate-800"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="px-4 py-3 text-left text-red-400 hover:bg-slate-800 rounded-lg"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">

        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {activeMenu}
            </h1>

            <p className="text-gray-500 mt-2">
              Welcome back! Here's your task overview.
            </p>
          </div>

          <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xl">
            {profile.name.charAt(0).toUpperCase() || "U"}
          </div>
        </header>

        {/* Loading and Error */}
        {loading && (
          <p className="text-blue-600 mb-5">Loading your tasks...</p>
        )}

        {error && (
          <p className="text-red-600 mb-5">{error}</p>
        )}

        {/* Dashboard */}
        {activeMenu === "Dashboard" && (
          <>
            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
              {stats.map((stat) => (
                <div
                  key={stat.title}
                  className="bg-white p-6 rounded-xl shadow-sm"
                >
                  <p className="text-gray-500">{stat.title}</p>

                  <h2 className={`text-3xl font-bold mt-3 ${stat.color}`}>
                    {stat.count}
                  </h2>
                </div>
              ))}
            </div>

            {/* Recent Tasks */}
            <section className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-xl font-bold text-gray-800 mb-5">
                Recent Tasks
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b text-gray-500">
                      <th className="py-3">Task</th>
                      <th className="py-3">Priority</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {tasks.map((task) => (
                      <tr key={task._id} className="border-b last:border-0">
                        <td className="py-4 font-medium text-gray-800">
                          {task.title}
                        </td>

                        <td className="py-4">
                          <span className={`px-3 py-1 rounded-full text-sm ${getPriorityStyle(task.priority)}`}>
                            {task.priority}
                          </span>
                        </td>

                        <td className="py-4">
                          <select
                            value={task.status}
                            onChange={(e) =>
                                handleStatusChange(task._id, e.target.value)
                            }
                            className={`px-3 py-2 rounded-lg text-sm font-medium outline-none ${getStatusStyle(task.status)}`}
                            >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                            </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!loading && tasks.length === 0 && (
                  <p className="text-center text-gray-500 py-6">
                    No tasks assigned yet.
                  </p>
                )}
              </div>
            </section>
          </>
        )}

        {/* My Tasks */}
        {activeMenu === "My Tasks" && (
          <section className="space-y-6">

            {/* Search and Filter */}
            <div className="bg-white p-5 rounded-xl shadow-sm flex flex-col md:flex-row gap-4 justify-between">

              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTask}
                onChange={(e) => setSearchTask(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 w-full md:w-1/2 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Tasks</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Task Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

              {filteredTasks.map((task) => (
                <div
                  key={task._id}
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-bold text-gray-800">
                      {task.title}
                    </h3>

                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityStyle(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>

                  <p className="text-gray-500 text-sm mb-5">
                    {task.description}
                  </p>

                  <div className="flex justify-between items-center flex-wrap gap-3">
                    <span className={`px-3 py-1 rounded-full text-sm ${getStatusStyle(task.status)}`}>
                      {task.status}
                    </span>

                    <span className="text-sm text-gray-500">
                      Due: {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "Not set"}
                    </span>
                  </div>
                </div>
              ))}

            </div>

            {/* Empty State */}
            {!loading && filteredTasks.length === 0 && (
              <div className="bg-white rounded-xl p-10 text-center">
                <h3 className="text-lg font-semibold text-gray-700">
                  No tasks found
                </h3>

                <p className="text-gray-500 mt-2">
                  Try changing your search or status filter.
                </p>
              </div>
            )}
          </section>
        )}

        {/* Profile */}
        {activeMenu === "Profile" && (
          <section className="space-y-6">

            {/* Profile Card */}
            <div className="bg-white rounded-xl shadow-sm p-8">

              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold text-gray-800">
                  Personal Information
                </h2>

                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
                >
                  {isEditing ? "Cancel" : "Edit Profile"}
                </button>
              </div>

              <div className="flex items-center gap-5 mb-8">
                <div className="w-20 h-20 rounded-full bg-blue-600 text-white flex items-center justify-center text-3xl font-bold">
                  {profile.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    {profile.name}
                  </h3>
                  <p className="text-gray-500">{profile.role}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div>
                  <label className="block text-gray-600 mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    disabled={!isEditing}
                    className="w-full border rounded-lg px-4 py-3 disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-gray-600 mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    disabled={!isEditing}
                    className="w-full border rounded-lg px-4 py-3 disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-gray-600 mb-2">
                    Account Type
                  </label>

                  <input
                    type="text"
                    value={profile.role}
                    disabled
                    className="w-full border rounded-lg px-4 py-3 bg-gray-100"
                  />
                </div>
              </div>

              {isEditing && (
                <button
                  onClick={() => setIsEditing(false)}
                  className="mt-6 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
                >
                  Save Changes
                </button>
              )}
            </div>

            {/* Change Password */}
            <div className="bg-white rounded-xl shadow-sm p-8">

              <h2 className="text-xl font-bold text-gray-800 mb-5">
                Security
              </h2>

              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-700">
                    Change Password
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Update your account password.
                  </p>
                </div>

                <button
                  className="border border-blue-600 text-blue-600 px-5 py-2 rounded-lg hover:bg-blue-50"
                  onClick={() => alert("Password change will be added later")}
                >
                  Change Password
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default UserDashboard;
