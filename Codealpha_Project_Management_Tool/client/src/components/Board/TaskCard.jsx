import React from 'react';
import { Calendar, MessageSquare, Flag } from 'lucide-react';

function TaskCard({ task, onClick }) {
  const getPriorityColor = (p) => {
    switch (p) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      default: return '#10b981';
    }
  };

  return (
    <div className="task-card card animate-fade-in" onClick={onClick}>
      <div className="task-badges">
        <span className="priority-badge" style={{ backgroundColor: `${getPriorityColor(task.priority)}15`, color: getPriorityColor(task.priority) }}>
          {task.priority}
        </span>
      </div>

      <h4 className="task-title">{task.title}</h4>
      <p className="task-desc-short">{task.description}</p>

      <div className="task-footer">
        <div className="task-meta">
          {task.due_date && (
            <div className="meta-item">
              <Calendar size={12} />
              <span>{new Date(task.due_date).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        <div className="task-assignee">
          {task.assignee_name ? (
            <div className="mini-avatar" title={task.assignee_name}>
              {task.assignee_name[0].toUpperCase()}
            </div>
          ) : (
            <div className="unassigned">?</div>
          )}
        </div>
      </div>

    </div>
  );
}

export default TaskCard;
