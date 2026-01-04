import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Plus, ChevronLeft, MoreHorizontal, UserPlus, Filter } from 'lucide-react';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';

const socket = io('http://localhost:5000');

function Board() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [activeColumn, setActiveColumn] = useState(null);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchProject();
    socket.emit('join_project', id);

    socket.on('task_created', (newTask) => {
      setProject(prev => {
        const newColumns = prev.columns.map(col => {
          if (col.id === newTask.column_id) {
            return { ...col, tasks: [...col.tasks, newTask] };
          }
          return col;
        });
        return { ...prev, columns: newColumns };
      });
    });

    socket.on('task_updated', (updatedTask) => {
      setProject(prev => {
        const newColumns = prev.columns.map(col => {
          // Remove task from any column it might be in
          const filteredTasks = col.tasks.filter(t => t.id !== updatedTask.id);
          // Add task to the correct column
          if (col.id === updatedTask.column_id) {
            return { ...col, tasks: [...filteredTasks, updatedTask] };
          }
          return { ...col, tasks: filteredTasks };
        });
        return { ...prev, columns: newColumns };
      });
    });

    return () => {
      socket.off('task_created');
      socket.off('task_updated');
    };
  }, [id]);

  const fetchProject = async () => {
    const res = await fetch(`http://localhost:5000/api/projects/${id}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const data = await res.json();
    setProject(data);
  };

  const handleAddTask = (columnId) => {
    setActiveColumn(columnId);
    setSelectedTask(null);
    setShowTaskModal(true);
  };

  const handleOpenTask = (task) => {
    setSelectedTask(task);
    setShowTaskModal(true);
  };

  const handleSearch = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    console.log('Searching frontend for:', query);
    try {
      const res = await fetch(`http://localhost:5000/api/users/search?q=${encodeURIComponent(query)}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      console.log('Search response status:', res.status);
      const data = await res.json();
      console.log('Search data received:', data);
      setSearchResults(data);
    } catch (err) {
      console.error('Search fetch error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddMember = async (userId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/projects/${id}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ user_id: userId })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        setProject(prev => ({
          ...prev,
          members: [...prev.members, data]
        }));
        setSearchQuery('');
        setSearchResults([]);
        setShowMemberModal(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!project) return <div className="loading">Loading board...</div>;

  return (
    <div className="board-container animate-fade-in">
      <div className="board-header">
        <div className="board-title-area">
          <Link to="/" className="back-link"><ChevronLeft size={20} /></Link>
          <div className="title-info">
            <h1>{project.name}</h1>
            <p>{project.members.length} members • Private Project</p>
          </div>
        </div>

        <div className="board-actions">
          <div className="member-avatars">
            {project.members.map(m => (
              <div key={m.id} className="member-avatar" title={m.username}>
                {m.username[0].toUpperCase()}
              </div>
            ))}
            <button className="add-member-btn" onClick={() => setShowMemberModal(true)}><UserPlus size={16} /></button>
          </div>
          <button className="btn-secondary"><Filter size={16} /> Filter</button>
          <button className="btn-primary"><Plus size={16} /> New Column</button>
        </div>
      </div>

      <div className="kanban-board">
        {project.columns.map(column => (
          <div key={column.id} className="kanban-column">
            <div className="column-header">
              <div className="column-title">
                <h3>{column.name}</h3>
                <span className="task-count">{column.tasks.length}</span>
              </div>
              <button className="btn-icon"><MoreHorizontal size={18} /></button>
            </div>

            <div className="column-tasks">
              {column.tasks.map(task => (
                <TaskCard key={task.id} task={task} onClick={() => handleOpenTask(task)} />
              ))}
              <button className="add-task-btn" onClick={() => handleAddTask(column.id)}>
                <Plus size={18} /> Add a task
              </button>
            </div>
          </div>
        ))}
      </div>

      {showTaskModal && (
        <TaskModal
          project={project}
          columnId={activeColumn}
          task={selectedTask}
          onClose={() => setShowTaskModal(false)}
          onRefresh={fetchProject}
        />
      )}

      {showMemberModal && (
        <div className="modal-overlay" onClick={() => setShowMemberModal(false)}>
          <div className="modal-content card glass animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Team Member</h2>
              <button className="btn-icon" onClick={() => setShowMemberModal(false)}><Plus style={{ transform: 'rotate(45deg)' }} /></button>
            </div>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by username or email..."
                value={searchQuery}
                onChange={handleSearch}
                autoFocus
                className="search-input"
              />
            </div>
            <div className="search-results">
              {isSearching ? (
                <div className="search-info">Searching...</div>
              ) : searchResults.length > 0 ? (
                searchResults.map(user => (
                  <div key={user.id} className="search-item">
                    <div className="user-info-brief">
                      <div className="member-avatar">{user.username[0].toUpperCase()}</div>
                      <div className="user-text">
                        <p className="search-username">{user.username}</p>
                        <p className="search-email">{user.email}</p>
                      </div>
                    </div>
                    <button className="btn-primary btn-sm" onClick={() => handleAddMember(user.id)}>Add</button>
                  </div>
                ))
              ) : searchQuery.length >= 2 ? (
                <div className="search-info">No users found</div>
              ) : (
                <div className="search-info">Type at least 2 characters to search</div>
              )}
            </div>

            <div className="current-members">
              <h3>Current Members</h3>
              <div className="member-list-full">
                {project.members.map(member => (
                  <div key={member.id} className="member-item-full">
                    <div className="member-avatar small">{member.username[0].toUpperCase()}</div>
                    <div className="member-info-full">
                      <span className="member-name">{member.username}</span>
                      <span className="member-role">{member.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Board;
