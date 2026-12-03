
import { useState, useEffect } from "react";

function ManagerDashboard() {
 const [activeMenu, setActiveMenu] = useState("Dashboard");

// Users state
const [users, setUsers] = useState([]);

// Tasks state
const [tasks, setTasks] = useState([]);

// Fetch users from MongoDB
useEffect(() => {
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
       console.log("Manager Token:", token);
      const response = await fetch(
        "https://task-manager-app-gt9w.onrender.com/api/users",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setUsers(data.users || data);
      } else {
        console.error(data.message);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  fetchUsers();
}, []);

// Fetch tasks from MongoDB
useEffect(() => {
  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "https://task-manager-app-gt9w.onrender.com/api/tasks",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setTasks(data.tasks || []);
      } else {
        console.error(data.message);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  fetchTasks();
}, []);


  // Search and filter
  const [searchTask, setSearchTask] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [searchUser, setSearchUser] = useState("");

  // Create task form
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
    dueDate: "",
  });

  const [successMessage, setSuccessMessage] = useState("");
// profile
 const [profile, setProfile] = useState(() => {
  const savedUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  return {
    name: savedUser?.name || "",
    email: savedUser?.email || "",
    role: savedUser?.role || "manager",
  };
});

  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const menuItems = [
    "Dashboard",
    "All Tasks",
    "Create Task",
    "Manage Users",
    "Profile",
  ];

  // Dashboard statistics
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const stats = [
    {
      title: "Total Users",
      count: users.length,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Total Tasks",
      count: totalTasks,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Pending Tasks",
      count: pendingTasks,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
    {
      title: "Completed Tasks",
      count: completedTasks,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  // Handle task form changes
  const handleTaskChange = (e) => {
    setTaskForm({
      ...taskForm,
      [e.target.name]: e.target.value,
    });
  };

  // Create task
 const handleCreateTask = async (e) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      "https://task-manager-app-gt9w.onrender.com/api/tasks",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: taskForm.title,
          description: taskForm.description,
          assignedTo: taskForm.assignedTo,
          priority: taskForm.priority,
          dueDate: taskForm.dueDate || null,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Task creation failed");
    }

    setTasks((prev) => [data.task, ...prev]);

    setTaskForm({
      title: "",
      description: "",
      assignedTo: "",
      priority: "Medium",
      dueDate: "",
    });

    setSuccessMessage("Task created successfully!");

  } catch (error) {
    alert(error.message);
  }
};
 // Delete task
const handleDeleteTask = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this task?"
  );

  if (!confirmDelete) return;

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `https://task-manager-app-gt9w.onrender.com/api/tasks/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Task deletion failed");
    }

    setTasks((prev) =>
      prev.filter((task) => task._id !== id)
    );

    alert("Task deleted successfully!");
  } catch (error) {
    alert(error.message);
  }
};


const handleDeleteUser = async (id) => {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `https://task-manager-app-gt9w.onrender.com/api/users/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete user");
    }

    // Remove user from UI
    setUsers((prev) =>
      prev.filter((user) => user._id !== id)
    );

    // Remove user's tasks from UI
    setTasks((prev) =>
      prev.filter((task) => task.assignedTo?._id !== id)
    );

    alert("User and assigned tasks deleted successfully!");

  } catch (error) {
    console.error("Delete user error:", error);
    alert(error.message);
  }
};

  // Profile changes
  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    setIsEditingProfile(false);
    alert("Profile updated successfully!");
  };

  // Styles
  const getPriorityStyle = (priority) => {
    if (priority === "High") {
      return "bg-red-100 text-red-700";
    }

    if (priority === "Medium") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-green-100 text-green-700";
  };

  const getStatusStyle = (status) => {
    if (status === "Completed") {
      return "bg-green-100 text-green-700";
    }

    if (status === "In Progress") {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTask.toLowerCase()) ||
     (task.assignedTo?.name || "")
        .toLowerCase()
        .includes(searchTask.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Filter users
  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchUser.toLowerCase()) ||
    user.email.toLowerCase().includes(searchUser.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col p-5">

        <h2 className="text-2xl font-bold mb-8 text-blue-400">
          Task Manager
        </h2>

        <p className="text-xs uppercase text-gray-400 mb-4">
          Manager Panel
        </p>

        <nav className="flex-1 space-y-2">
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
          onClick={() => (window.location.href = "/")}
          className="mt-6 px-4 py-3 text-left text-red-400 hover:bg-slate-800 rounded-lg"
        >
          Logout
        </button>

      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8">

        {/* Header */}
        <header className="flex justify-between items-center mb-8">

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              {activeMenu}
            </h1>

            <p className="text-gray-500 mt-2">
              Welcome to your Manager Dashboard.
            </p>
          </div>

          <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-xl">
            M
          </div>

        </header>

        {/* DASHBOARD */}
        {activeMenu === "Dashboard" && (
          <>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">

              {stats.map((stat) => (
                <div
                  key={stat.title}
                  className="bg-white p-6 rounded-xl shadow-sm"
                >
                  <div className={`w-10 h-10 ${stat.bg} rounded-lg flex items-center justify-center mb-3`}>
                    <span className={`text-xl font-bold ${stat.color}`}>
                      {stat.count}
                    </span>
                  </div>

                  <p className="text-gray-500">
                    {stat.title}
                  </p>

                  <h2 className={`text-3xl font-bold mt-2 ${stat.color}`}>
                    {stat.count}
                  </h2>
                </div>
              ))}

            </div>

            {/* Recent Tasks */}
            <section className="bg-white p-6 rounded-xl shadow-sm">

              <div className="flex flex-col sm:flex-row justify-between gap-3 mb-5">
                <h2 className="text-xl font-bold text-gray-800">
                  Recent Tasks
                </h2>

                <button
                  onClick={() => setActiveMenu("All Tasks")}
                  className="text-blue-600 font-medium hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">

                  <thead>
                    <tr className="border-b text-gray-500">
                      <th className="py-3">Task</th>
                      <th className="py-3">Assigned To</th>
                      <th className="py-3">Priority</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {tasks.slice(0, 5).map((task) => (
                      <tr key={task._id} className="border-b last:border-0">

                        <td className="py-4 font-medium text-gray-800">
                          {task.title}
                        </td>

                        <td className="py-4 text-gray-600">
                          {task.assignedTo?.name || "Unassigned"}
                        </td>

                        <td className="py-4">
                          <span className={`px-3 py-1 rounded-full text-sm ${getPriorityStyle(task.priority)}`}>
                            {task.priority}
                          </span>
                        </td>

                        <td className="py-4">
                          <span className={`px-3 py-1 rounded-full text-sm ${getStatusStyle(task.status)}`}>
                            {task.status}
                          </span>
                        </td>

                      </tr>
                    ))}

                    {tasks.length === 0 && (
                      <tr>
                        <td colSpan="4" className="text-center py-8 text-gray-500">
                          No tasks available.
                        </td>
                      </tr>
                    )}

                  </tbody>

                </table>
              </div>

            </section>
          </>
        )}

        {/* ALL TASKS */}
        {activeMenu === "All Tasks" && (
          <section className="bg-white p-6 rounded-xl shadow-sm">

            <div className="flex flex-col lg:flex-row justify-between gap-4 mb-6">

              <input
                type="text"
                placeholder="Search task or user..."
                value={searchTask}
                onChange={(e) => setSearchTask(e.target.value)}
                className="border rounded-lg px-4 py-3 w-full lg:max-w-sm outline-none focus:ring-2 focus:ring-blue-500"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border rounded-lg px-4 py-3 outline-none"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[850px]">

                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-3">Task</th>
                    <th className="py-3">Assigned To</th>
                    <th className="py-3">Priority</th>
                    <th className="py-3">Due Date</th>
                    <th className="py-3">Status</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTasks.map((task) => (
                    <tr key={task._id} className="border-b last:border-0">

                      <td className="py-4 font-medium text-gray-800">
                        {task.title}
                        <p className="text-xs text-gray-400 mt-1">
                          {task.description}
                        </p>
                      </td>

                      <td className="py-4 text-gray-600">
                        {task.assignedTo?.name || "Unassigned"}
                      </td>

                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-sm ${getPriorityStyle(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>

                      <td className="py-4 text-gray-600">
                        {task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                })
                            : "-"}
                        </td>

                      <td className="py-4">
                        <span
                        className={`px-3 py-1 rounded-full text-sm ${getStatusStyle(
                            task.status
                        )}`}
                        >
                        {task.status}
                        </span>
                      </td>

                      <td className="py-4">
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Delete
                        </button>
                      </td>

                    </tr>
                  ))}

                  {filteredTasks.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-8 text-gray-500">
                        No tasks found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>
            </div>

          </section>
        )}

        {/* CREATE TASK */}
        {activeMenu === "Create Task" && (
          <section className="bg-white p-6 sm:p-8 rounded-xl shadow-sm max-w-3xl">

            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Create New Task
            </h2>

            {successMessage && (
              <p className="bg-green-100 text-green-700 p-3 rounded-lg mb-5">
                {successMessage}
              </p>
            )}

            <form onSubmit={handleCreateTask} className="space-y-5">

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Task Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={taskForm.title}
                  onChange={handleTaskChange}
                  placeholder="Enter task title"
                  required
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Description
                </label>

                <textarea
                  name="description"
                  value={taskForm.description}
                  onChange={handleTaskChange}
                  placeholder="Enter task description"
                  rows="4"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Assign To
                </label>

                <select
                  name="assignedTo"
                  value={taskForm.assignedTo}
                  onChange={handleTaskChange}
                  required
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a user</option>

                  {users.map((user) => (
                    <option key={user._id} value={user._id}>
                         {user.name}
                    </option>
                  ))}

                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Priority
                  </label>

                  <select
                    name="priority"
                    value={taskForm.priority}
                    onChange={handleTaskChange}
                    className="w-full border rounded-lg px-4 py-3"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Due Date
                  </label>

                  <input
                    type="date"
                    name="dueDate"
                    value={taskForm.dueDate}
                    onChange={handleTaskChange}
                    required
                    className="w-full border rounded-lg px-4 py-3"
                  />
                </div>

              </div>

              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
              >
                Create Task
              </button>

            </form>
          </section>
        )}

        {/* MANAGE USERS */}
        {activeMenu === "Manage Users" && (
          <section className="bg-white p-6 rounded-xl shadow-sm">

            <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">

              <h2 className="text-xl font-bold text-gray-800">
                Registered Users
              </h2>

              <input
                type="text"
                placeholder="Search users..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[550px]">

                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-3">Name</th>
                    <th className="py-3">Email</th>
                    <th className="py-3">Role</th>
                    <th className="py-3">Tasks Assigned</th>
                    <th className="py-3">Action</th>
                    
                    
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => {

                    const assignedCount = tasks.filter(
                    (task) => task.assignedTo?._id === user._id
                    ).length;

                    return (
                      <tr key={user._id} className="border-b last:border-0">

                        <td className="py-4 font-medium text-gray-800">
                          {user.name}
                        </td>

                        <td className="py-4 text-gray-600">
                          {user.email}
                        </td>

                        <td className="py-4">
                          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                            {user.role}
                          </span>
                        </td>

                        <td className="py-4 text-gray-600">
                            {assignedCount}
                            </td>

                            <td className="py-4">
                            <button
                                onClick={() => handleDeleteUser(user._id)}
                                className="text-red-600 hover:text-red-800 font-medium"
                            >
                                Delete
                            </button>
                            </td>

                      </tr>
                    );
                  })}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center py-8 text-gray-500">
                        No users found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>
            </div>

          </section>
        )}

        {/* PROFILE */}
        {activeMenu === "Profile" && (
          <section className="bg-white p-6 sm:p-8 rounded-xl shadow-sm max-w-2xl">

            <div className="flex flex-col items-center mb-8">

              <div className="w-24 h-24 rounded-full bg-purple-600 text-white flex items-center justify-center text-4xl font-bold mb-4">
                {profile.name.charAt(0).toUpperCase()}
              </div>

              <h2 className="text-2xl font-bold text-gray-800">
                {profile.name}
              </h2>

              <p className="text-gray-500">
                {profile.role}
              </p>

            </div>

            <form onSubmit={handleProfileSave} className="space-y-5">

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  disabled={!isEditingProfile}
                  required
                  className="w-full border rounded-lg px-4 py-3 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  disabled={!isEditingProfile}
                  required
                  className="w-full border rounded-lg px-4 py-3 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Role
                </label>

                <input
                  type="text"
                  value={profile.role}
                  disabled
                  className="w-full border rounded-lg px-4 py-3 bg-gray-100"
                />
              </div>

              {isEditingProfile ? (
                <div className="flex gap-3">

                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                  >
                    Save Changes
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300"
                  >
                    Cancel
                  </button>

                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                >
                  Edit Profile
                </button>
              )}

            </form>
          </section>
        )}

      </main>
    </div>
  );
}

export default ManagerDashboard;
