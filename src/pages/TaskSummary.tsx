// src/pages/TaskSummary.tsx
import React, { useState } from 'react';
import { Task, TaskCategory, TaskPriority, TaskStatus, CategoryColor } from '../types/task';
import { formatDate, formatTime } from '../utils/helpers';
import './TaskSummary.css';

interface TaskSummaryProps {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'isCompleted'>) => void;
  deleteTask: (taskId: string) => void;
  toggleTaskCompletion: (taskId: string) => void;
}

const categoryColors: CategoryColor = {
  [TaskCategory.WORK]: '#3498db',
  [TaskCategory.LIFE]: '#27ae60',
  [TaskCategory.STUDY]: '#f39c12',
  [TaskCategory.OTHER]: '#9b59b6'
};

const TaskSummary: React.FC<TaskSummaryProps> = ({
  tasks,
  addTask,
  deleteTask,
  toggleTaskCompletion
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'group'>('list');
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'pending'>('all');
  const [groupBy, setGroupBy] = useState<'date' | 'category' | 'priority'>('date');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskStatus, setTaskStatus] = useState<TaskStatus>(TaskStatus.TODO);

  // 过滤任务
  const filteredTasks = tasks.filter(task => {
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'completed' && task.status === TaskStatus.COMPLETED) ||
                         (filterStatus === 'pending' && task.status !== TaskStatus.COMPLETED);
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // 按分组方式组织任务
  const groupedTasks = () => {
    const groups: { [key: string]: Task[] } = {};
    
    filteredTasks.forEach(task => {
      let key = '';
      switch (groupBy) {
        case 'date':
          key = formatDate(new Date(task.startTime));
          break;
        case 'category':
          key = task.category;
          break;
        case 'priority':
          key = task.priority;
          break;
      }
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(task);
    });
    
    // 按时间排序任务
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    });
    
    return groups;
  };

  const handleAddTask = () => {
    const now = new Date();
    const endTime = new Date(now);
    endTime.setHours(now.getHours() + 1);
    
    addTask({
      title: '新任务',
      startTime: now.toISOString(),
      endTime: endTime.toISOString(),
      category: TaskCategory.WORK,
      priority: TaskPriority.MEDIUM,
      description: '',
      status: TaskStatus.TODO
    });
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setTaskTitle(task.title);
    setTaskStatus(task.status);
    setShowAddModal(true);
  };

  // 统计信息
  const todayTasks = tasks.filter(task => {
    const taskDate = formatDate(new Date(task.startTime));
    const today = formatDate(new Date());
    return taskDate === today;
  });
  
  const todayCompleted = todayTasks.filter(task => task.status === TaskStatus.COMPLETED).length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === TaskStatus.COMPLETED).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="task-summary">
      <div className="summary-header">
        <h2>任务汇总</h2>
        <button className="btn btn-primary" onClick={handleAddTask}>+ 添加任务</button>
      </div>

      {/* 统计信息 */}
      <div className="stats-card">
        <div className="stat-item">
          <span className="stat-label">今日任务</span>
          <span className="stat-value">{todayTasks.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">今日完成</span>
          <span className="stat-value">{todayCompleted}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">总完成率</span>
          <span className="stat-value">{completionRate}%</span>
        </div>
      </div>

      {/* 筛选和搜索 */}
      <div className="filter-section">
        <div className="search-box">
          <input 
            type="text" 
            placeholder="搜索任务..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-controls">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)}>
            <option value="all">全部</option>
            <option value="pending">未完成</option>
            <option value="completed">已完成</option>
          </select>
          <select value={viewMode} onChange={(e) => setViewMode(e.target.value as any)}>
            <option value="list">列表视图</option>
            <option value="group">分组视图</option>
          </select>
          {viewMode === 'group' && (
            <select value={groupBy} onChange={(e) => setGroupBy(e.target.value as any)}>
              <option value="date">按日期</option>
              <option value="category">按分类</option>
              <option value="priority">按优先级</option>
            </select>
          )}
        </div>
      </div>

      {/* 任务列表 */}
      <div className="task-list">
        {viewMode === 'list' ? (
          filteredTasks.map(task => (
            <div 
              key={task.id} 
              className={`task-card ${task.status === TaskStatus.COMPLETED ? 'completed' : ''} ${task.status === TaskStatus.IN_PROGRESS ? 'in-progress' : ''}`}
              style={{ borderLeft: `4px solid ${categoryColors[task.category]}` }}
              onClick={() => handleTaskClick(task)}
            >
              <div className="task-info">
                <div className="task-header">
                  <h3 className="task-title">{task.title}</h3>
                  <button 
                    className="btn btn-sm" 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTaskCompletion(task.id);
                    }}
                  >
                    {task.status === TaskStatus.COMPLETED ? '✓' : '○'}
                  </button>
                </div>
                <div className="task-meta">
                  <span className="task-time">
                    {formatDate(new Date(task.startTime))} {formatTime(new Date(task.startTime))} - {formatTime(new Date(task.endTime))}
                  </span>
                  <span className="task-category" style={{ backgroundColor: categoryColors[task.category] }}>
                    {task.category}
                  </span>
                  <span className="task-priority">
                    {task.priority === TaskPriority.HIGH ? '高' : task.priority === TaskPriority.MEDIUM ? '中' : '低'}
                  </span>
                  <span className="task-status">
                    {task.status === TaskStatus.TODO ? '待办' : task.status === TaskStatus.IN_PROGRESS ? '进行中' : '已完成'}
                  </span>
                </div>
                {task.description && (
                  <div className="task-description">{task.description}</div>
                )}
              </div>
            </div>
          ))
        ) : (
          Object.entries(groupedTasks()).map(([group, tasks]) => (
            <div key={group} className="group-section">
              <h3 className="group-title">{group}</h3>
              {tasks.map(task => (
                <div 
                  key={task.id} 
                  className={`task-card ${task.status === TaskStatus.COMPLETED ? 'completed' : ''} ${task.status === TaskStatus.IN_PROGRESS ? 'in-progress' : ''}`}
                  style={{ borderLeft: `4px solid ${categoryColors[task.category]}` }}
                  onClick={() => handleTaskClick(task)}
                >
                  <div className="task-info">
                    <div className="task-header">
                      <h3 className="task-title">{task.title}</h3>
                      <button 
                        className="btn btn-sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTaskCompletion(task.id);
                        }}
                      >
                        {task.status === TaskStatus.COMPLETED ? '✓' : '○'}
                      </button>
                    </div>
                    <div className="task-meta">
                      <span className="task-time">
                        {formatTime(new Date(task.startTime))} - {formatTime(new Date(task.endTime))}
                      </span>
                      <span className="task-category" style={{ backgroundColor: categoryColors[task.category] }}>
                        {task.category}
                      </span>
                      <span className="task-priority">
                        {task.priority === TaskPriority.HIGH ? '高' : task.priority === TaskPriority.MEDIUM ? '中' : '低'}
                      </span>
                      <span className="task-status">
                        {task.status === TaskStatus.TODO ? '待办' : task.status === TaskStatus.IN_PROGRESS ? '进行中' : '已完成'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
        {filteredTasks.length === 0 && (
          <div className="empty-state">
            <p>暂无任务</p>
          </div>
        )}
      </div>

      {/* 编辑任务弹窗 */}
      {showAddModal && selectedTask && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>编辑任务</h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
            </div>
            <div className="form-group">
              <label>任务标题</label>
              <input 
                type="text" 
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>开始时间</label>
              <input 
                type="datetime-local" 
                defaultValue={new Date(selectedTask.startTime).toISOString().slice(0, 16)}
              />
            </div>
            <div className="form-group">
              <label>结束时间</label>
              <input 
                type="datetime-local" 
                defaultValue={new Date(selectedTask.endTime).toISOString().slice(0, 16)}
              />
            </div>
            <div className="form-group">
              <label>分类</label>
              <select defaultValue={selectedTask.category}>
                {Object.entries(TaskCategory).map(([key, value]) => (
                  <option key={key} value={value as string}>{key}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>优先级</label>
              <select defaultValue={selectedTask.priority}>
                {Object.entries(TaskPriority).map(([key, value]) => (
                  <option key={key} value={value as string}>{key}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>状态</label>
              <select value={taskStatus} onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}>
                {Object.entries(TaskStatus).map(([key, value]) => (
                  <option key={key} value={value as string}>{key}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>备注</label>
              <textarea defaultValue={selectedTask.description}></textarea>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={() => setShowAddModal(false)}>保存</button>
              <button 
                className="btn btn-danger" 
                onClick={() => {
                  deleteTask(selectedTask.id);
                  setShowAddModal(false);
                }}
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskSummary;