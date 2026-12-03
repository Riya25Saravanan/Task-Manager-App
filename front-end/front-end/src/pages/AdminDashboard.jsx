
import { useState, useEffect } from "react";

function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [managerForm, setManagerForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [creating, setCreating] = useState(false);

  const menuItems = [
    "Dashboard",
    "Manage Managers",
    "All Users",
    "All Tasks",
  ];

  // Fetch users, managers and tasks
  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem("token");

      const [usersResponse, tasksResponse] = await Promise.all([
        fetch("https://task-manager-app-gt9w.onrender.com/api/users/admin/all", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch("https://task-manager-app-gt9w.onrender.com/api/tasks", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const usersData = await usersResponse.json();
      const tasksData = await tasksResponse.json();

      if (!usersResponse.ok) {
        throw new Error(usersData.message || "Failed to fetch accounts");
      }

      if (!tasksResponse.ok) {
        throw new Error(tasksData.message || "Failed to fetch tasks");
      }

      setUsers(usersData.users || []);
      setTasks(tasksData.tasks || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  let ignore = false;

  const loadAdminData = async () => {
    try {
      const token = localStorage.getItem("token");

      const [usersResponse, tasksResponse] = await Promise.all([
        fetch("https://task-manager-app-gt9w.onrender.com/api/users/admin/all", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch("https://task-manager-app-gt9w.onrender.com/api/tasks", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const usersData = await usersResponse.json();
      const tasksData = await tasksResponse.json();

      if (!usersResponse.ok) {
        throw new Error(usersData.message || "Failed to fetch accounts");
      }

      if (!tasksResponse.ok) {
        throw new Error(tasksData.message || "Failed to fetch tasks");
      }

      if (!ignore) {
        setUsers(usersData.users || []);
        setTasks(tasksData.tasks || []);
      }
    } catch (error) {
      if (!ignore) {
        setError(error.message);
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  };

  loadAdminData();

  return () => {
    ignore = true;
  };
}, []);

  // Create manager
  const handleCreateManager = async (e) => {
    e.preventDefault();

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "https://task-manager-app-gt9w.onrender.com/api/users/create-manager",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(managerForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Manager creation failed");
      }

      setSuccess("Manager account created successfully!");

      setManagerForm({
        name: "",
        email: "",
        password: "",
      });

      await fetchAdminData();
    } catch (error) {
      setError(error.message);
    } finally {
      setCreating(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  const admin = JSON.parse(localStorage.getItem("user") || "null");

  const totalUsers = users.filter(
    (user) => user.role === "user"
  ).length;

  const totalManagers = users.filter(
    (user) => user.role === "manager"
  ).length;

  const stats = [
    {
      title: "Total Users",
      count: totalUsers,
      color: "text-blue-600",
    },
    {
      title: "Total Managers",
      count: totalManagers,
      color: "text-purple-600",
    },
    {
      title: "Total Tasks",
      count: tasks.length,
      color: "text-green-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col p-5">

        <h2 className="text-2xl font-bold mb-10 text-blue-400">
          Task Manager
        </h2>

        <p className="text-gray-400 text-sm mb-4">
          ADMIN PANEL
        </p>

        <nav className="flex-1 space-y-3">
          {menuItems.map((item) => (
            <button
              key={item}
              onClick={() => {
                setActiveMenu(item);
                setSuccess("");
                setError("");
              }}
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
              Welcome back, {admin?.name || "Admin"}!
            </p>
          </div>

          <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xl">
            {admin?.name?.charAt(0)?.toUpperCase() || "A"}
          </div>
        </header>

        {/* Loading and Error */}
        {loading && (
          <p className="text-blue-600 mb-5">
            Loading admin data...
          </p>
        )}

        {error && (
          <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-5">
            {error}
          </p>
        )}

        {success && (
          <p className="bg-green-100 text-green-700 p-3 rounded-lg mb-5">
            {success}
          </p>
        )}

        {/* Dashboard Overview */}
        {activeMenu === "Dashboard" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {stats.map((stat) => (
                <div
                  key={stat.title}
                  className="bg-white p-6 rounded-xl shadow-sm"
                >
                  <p className="text-gray-500">
                    {stat.title}
                  </p>

                  <h2 className={`text-3xl font-bold mt-3 ${stat.color}`}>
                    {stat.count}
                  </h2>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Admin Overview
              </h2>

              <p className="text-gray-600 mb-2">
                Admin can create Manager accounts and monitor users and tasks.
              </p>

              <p className="text-gray-600">
                All dashboard information is fetched from MongoDB.
              </p>

              <button
                onClick={fetchAdminData}
                className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
              >
                Refresh Data
              </button>
            </div>
          </>
        )}

        {/* Manage Managers */}
        {activeMenu === "Manage Managers" && (
          <section className="bg-white p-8 rounded-xl shadow-sm max-w-2xl">

            <h2 className="text-xl font-bold text-gray-800 mb-6">
              Create Manager Account
            </h2>

            <form onSubmit={handleCreateManager} className="space-y-5">

              <div>
                <label className="block text-gray-600 mb-2">
                  Manager Name
                </label>

                <input
                  type="text"
                  value={managerForm.name}
                  onChange={(e) =>
                    setManagerForm({
                      ...managerForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter manager name"
                  required
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-600 mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  value={managerForm.email}
                  onChange={(e) =>
                    setManagerForm({
                      ...managerForm,
                      email: e.target.value,
                    })
                  }
                  placeholder="Enter manager email"
                  required
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-600 mb-2">
                  Password
                </label>

                <input
                  type="password"
                  value={managerForm.password}
                  onChange={(e) =>
                    setManagerForm({
                      ...managerForm,
                      password: e.target.value,
                    })
                  }
                  placeholder="Enter temporary password"
                  required
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {creating ? "Creating..." : "Create Manager"}
              </button>

            </form>

            <div className="mt-8 border-t pt-5">
              <h3 className="font-semibold text-gray-700 mb-3">
                Existing Managers
              </h3>

              {users
                .filter((user) => user.role === "manager")
                .map((manager) => (
                  <div
                    key={manager._id}
                    className="border-b py-3 flex justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-gray-800">
                        {manager.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {manager.email}
                      </p>
                    </div>

                    <span className="text-purple-600 text-sm font-medium">
                      Manager
                    </span>
                  </div>
                ))}

              {totalManagers === 0 && (
                <p className="text-gray-500">
                  No managers created yet.
                </p>
              )}
            </div>
          </section>
        )}

        {/* All Users */}
        {activeMenu === "All Users" && (
          <section className="bg-white p-6 rounded-xl shadow-sm">

            <h2 className="text-xl font-bold text-gray-800 mb-5">
              All Users and Managers
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left">

                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-3">Name</th>
                    <th className="py-3">Email</th>
                    <th className="py-3">Role</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b">
                      <td className="py-4 font-medium text-gray-800">
                        {user.name}
                      </td>

                      <td className="py-4 text-gray-600">
                        {user.email}
                      </td>

                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm ${
                            user.role === "manager"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>

              {!loading && users.length === 0 && (
                <p className="text-center text-gray-500 py-6">
                  No accounts found.
                </p>
              )}
            </div>
          </section>
        )}

        {/* All Tasks */}
        {activeMenu === "All Tasks" && (
          <section className="bg-white p-6 rounded-xl shadow-sm">

            <h2 className="text-xl font-bold text-gray-800 mb-5">
              All Tasks
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left">

                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-3">Task</th>
                    <th className="py-3">Assigned To</th>
                    <th className="py-3">Priority</th>
                    <th className="py-3">Status</th>
                    <th className="py-3">Due Date</th>
                  </tr>
                </thead>

                <tbody>
                  {tasks.map((task) => (
                    <tr key={task._id} className="border-b">
                      <td className="py-4 font-medium text-gray-800">
                        {task.title}
                      </td>

                      <td className="py-4 text-gray-600">
                        {task.assignedTo?.name || "Unassigned"}
                      </td>

                      <td className="py-4">
                        {task.priority}
                      </td>

                      <td className="py-4">
                        {task.status}
                      </td>

                      <td className="py-4 text-gray-600">
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString()
                          : "Not set"}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>

              {!loading && tasks.length === 0 && (
                <p className="text-center text-gray-500 py-6">
                  No tasks found.
                </p>
              )}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;
