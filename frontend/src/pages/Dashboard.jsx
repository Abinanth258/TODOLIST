// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const Dashboard = () => {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
  });
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTask, setEditingTask] = useState({
    title: "",
    description: "",
    status: "pending",
  });
  const [error, setError] = useState("");

  const loadTasks = async () => {
    try {
      const res = await api.get("/api/tasks/");
      setTasks(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      } else {
        setError("Failed to load tasks");
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    loadTasks();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleNewTaskChange = (e) => {
    setNewTask((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      await api.post("/api/tasks/", {
        title: newTask.title,
        description: newTask.description,
      });
      setNewTask({ title: "", description: "" });
      loadTasks();
    } catch {
      setError("Failed to add task");
    }
  };

  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditingTask({
      title: task.title,
      description: task.description,
      status: task.status,
    });
  };

  const handleEditChange = (e) => {
    setEditingTask((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const saveEdit = async (id) => {
    try {
      await api.patch(`/api/tasks/${id}/`, editingTask);
      setEditingTaskId(null);
      loadTasks();
    } catch {
      setError("Failed to update task");
    }
  };

  const deleteTask = async (id) => {
    const confirmDelete = window.confirm("Delete this task?");
    if (!confirmDelete) return;
    try {
      await api.delete(`/api/tasks/${id}/`);
      loadTasks();
    } catch {
      setError("Failed to delete task");
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-inner">
        <div className="dashboard-header">
          <h2>Dashboard</h2>
          <button className="btn btn-primary" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {error && <p className="error-text">{error}</p>}

        {/* Add Task card */}
        <div className="card">
          <h3>Add New Task</h3>
          <form onSubmit={handleAddTask}>
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                name="title"
                value={newTask.title}
                onChange={handleNewTaskChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={newTask.description}
                onChange={handleNewTaskChange}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Add Task
            </button>
          </form>
        </div>

        {/* Task List card */}
        <div className="card">
          <h3>Your Tasks</h3>
          {tasks.length === 0 ? (
            <p>No tasks yet.</p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <li key={task.id} className="task-item">
                  {editingTaskId === task.id ? (
                    <div>
                      <div className="form-group">
                        <label>Title</label>
                        <input
                          name="title"
                          value={editingTask.title}
                          onChange={handleEditChange}
                        />
                      </div>

                      <div className="form-group">
                        <label>Description</label>
                        <textarea
                          name="description"
                          value={editingTask.description}
                          onChange={handleEditChange}
                        />
                      </div>

                      <div className="form-group">
                        <label>Status</label>
                        <select
                          name="status"
                          value={editingTask.status}
                          onChange={handleEditChange}
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>

                      <div className="task-actions">
                        <button
                          className="btn btn-primary"
                          onClick={() => saveEdit(task.id)}
                        >
                          Save
                        </button>
                        <button
                          className="btn btn-plain"
                          onClick={() => setEditingTaskId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p>
                        <strong>{task.title}</strong> ({task.status})
                      </p>
                      <p>{task.description}</p>
                      <div className="task-actions">
                        <button
                          className="btn btn-primary"
                          onClick={() => startEditing(task)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-plain"
                          onClick={() => deleteTask(task.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
