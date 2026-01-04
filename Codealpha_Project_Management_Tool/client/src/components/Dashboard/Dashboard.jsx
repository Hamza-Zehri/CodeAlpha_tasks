import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Users, Clock, ChevronRight } from 'lucide-react';

function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/projects', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setProjects(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newProject)
      });
      const data = await res.json();
      setProjects([...projects, data]);
      setShowModal(false);
      setNewProject({ name: '', description: '' });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard-container animate-fade-in">
      <div className="dashboard-header">
        <div>
          <h1>My Projects</h1>
          <p>Manage and collaborate on your team projects</p>
        </div>
        <button className="btn-primary create-btn" onClick={() => setShowModal(true)}>
          <Plus size={20} /> Create Project
        </button>
      </div>

      {loading ? (
        <div className="loading-state">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="empty-state card glass">
          <img src="https://illustrations.popsy.co/white/teamwork.svg" alt="Work" />
          <h2>No projects yet</h2>
          <p>Create your first project to start collaborating with your team.</p>
          <button className="btn-primary" onClick={() => setShowModal(true)}>Get Started</button>
        </div>
      ) : (
        <div className="project-grid">
          {projects.map(project => (
            <Link to={`/project/${project.id}`} key={project.id} className="project-card card glass">
              <div className="project-card-header">
                <h3>{project.name}</h3>
                <ChevronRight size={18} className="arrow" />
              </div>
              <p className="project-desc">{project.description}</p>
              <div className="project-card-footer">
                <div className="project-stat">
                  <Clock size={14} />
                  <span>{new Date(project.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content card glass animate-fade-in" onClick={e => e.stopPropagation()}>
            <h2>Create New Project</h2>
            <form onSubmit={handleCreateProject}>
              <div className="input-group">
                <label>Project Name</label>
                <input
                  type="text"
                  value={newProject.name}
                  onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                  placeholder="e.g. Website Redesign"
                  required
                />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea
                  value={newProject.description}
                  onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                  placeholder="What is this project about?"
                  rows="3"
                ></textarea>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Project</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Dashboard;
