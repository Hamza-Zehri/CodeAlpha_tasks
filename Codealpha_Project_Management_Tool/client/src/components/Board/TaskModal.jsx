import React, { useState, useEffect } from 'react';
import { X, Clock, AlignLeft, MessageSquare, Send, User, ChevronDown } from 'lucide-react';

function TaskModal({ project, columnId, task, onClose, onRefresh }) {
  const isEditing = !!task;
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [dueDate, setDueDate] = useState(task?.due_date?.split('T')[0] || '');
  const [assignedTo, setAssignedTo] = useState(task?.assigned_to || '');
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (isEditing) {
      fetchComments();
    }
  }, [task]);

  const fetchComments = async () => {
    const res = await fetch(`http://localhost:5000/api/comments/${task.id}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const data = await res.json();
    setComments(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title,
      description,
      priority,
      due_date: dueDate,
      assigned_to: assignedTo,
      column_id: columnId || task?.column_id,
      project_id: project.id
    };

    const url = isEditing ? `http://localhost:5000/api/tasks/${task.id}` : 'http://localhost:5000/api/tasks';
    const method = isEditing ? 'PATCH' : 'POST';

    await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(payload)
    });

    onRefresh();
    onClose();
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    await fetch('http://localhost:5000/api/comments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ task_id: task.id, content: newComment })
    });

    setNewComment('');
    fetchComments();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="task-modal card glass animate-fade-in" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}><X size={20} /></button>

        <form onSubmit={handleSubmit} className="task-modal-layout">
          <div className="task-modal-main">
            <div className="task-modal-header">
              <input
                className="task-title-input"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Task Title"
                required
              />
              <p className="task-context">in column <span>{project.columns.find(c => c.id === (columnId || task?.column_id))?.name}</span></p>
            </div>

            <section className="task-modal-section">
              <div className="section-header">
                <AlignLeft size={18} />
                <h3>Description</h3>
              </div>
              <textarea
                className="task-desc-input"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Add a more detailed description..."
                rows="5"
              />
            </section>

            {isEditing && (
              <section className="task-modal-section comments-section">
                <div className="section-header">
                  <MessageSquare size={18} />
                  <h3>Discussion</h3>
                </div>

                <div className="comment-list">
                  {comments.map(c => (
                    <div key={c.id} className="comment-item">
                      <div className="comment-avatar">
                        {c.username[0].toUpperCase()}
                      </div>
                      <div className="comment-body">
                        <div className="comment-info">
                          <span className="comment-author">{c.username}</span>
                          <span className="comment-date">{new Date(c.created_at).toLocaleString()}</span>
                        </div>
                        <p className="comment-content">{c.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="comment-input-area">
                  <textarea
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    rows="2"
                  />
                  <button className="btn-primary" onClick={handleAddComment}><Send size={16} /></button>
                </div>
              </section>
            )}
          </div>

          <aside className="task-modal-sidebar">
            <div className="sidebar-group">
              <label>Assignee</label>
              <select value={assignedTo} onChange={e => setAssignedTo(e.target.value)}>
                <option value="">Unassigned</option>
                {project.members.map(m => (
                  <option key={m.id} value={m.id}>{m.username}</option>
                ))}
              </select>
            </div>

            <div className="sidebar-group">
              <label>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="sidebar-group">
              <label>Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-primary full-width">
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </aside>
        </form>
      </div>

    </div>
  );
}

export default TaskModal;
