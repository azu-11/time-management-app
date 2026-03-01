// src/pages/CalendarView.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Task, TaskCategory, TaskPriority, TaskStatus, CategoryColor } from '../types/task';
import { getWeekDates, formatDate, formatTime, isTaskInDateRange, getTaskPosition } from '../utils/helpers';
import './CalendarView.css';

interface CalendarViewProps {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'isCompleted'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
}

const categoryColors: CategoryColor = {
  [TaskCategory.WORK]: '#3498db',
  [TaskCategory.LIFE]: '#27ae60',
  [TaskCategory.STUDY]: '#f39c12',
  [TaskCategory.OTHER]: '#9b59b6'
};

const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  addTask,
  updateTask,
  deleteTask,
  selectedDate,
  setSelectedDate
}) => {
  const [weekDates, setWeekDates] = useState<Date[]>(getWeekDates(selectedDate));
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedTime, setSelectedTime] = useState({ start: new Date(), end: new Date() });
  const [dragTask, setDragTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskStatus, setTaskStatus] = useState<TaskStatus>(TaskStatus.TODO);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWeekDates(getWeekDates(selectedDate));
  }, [selectedDate]);

  const handlePrevWeek = () => {
    const prevWeek = new Date(selectedDate);
    prevWeek.setDate(selectedDate.getDate() - 7);
    setSelectedDate(prevWeek);
  };

  const handleNextWeek = () => {
    const nextWeek = new Date(selectedDate);
    nextWeek.setDate(selectedDate.getDate() + 7);
    setSelectedDate(nextWeek);
  };

  const handleLongPress = (_e: React.MouseEvent, date: Date, hour: number) => {
    const startTime = new Date(date);
    startTime.setHours(hour, 0, 0, 0);
    
    // 检查是否为过去的时间
    if (startTime < new Date()) {
      alert('不能给已过去的时间添加任务');
      return;
    }
    
    const endTime = new Date(startTime);
    endTime.setHours(hour + 1, 0, 0, 0);
    setSelectedTime({ start: startTime, end: endTime });
    setEditingTask(null);
    setTaskTitle('新任务');
    setTaskStatus(TaskStatus.TODO);
    setShowAddModal(true);
  };

  const handleTaskClick = (task: Task) => {
    setEditingTask(task);
    setSelectedTime({ start: new Date(task.startTime), end: new Date(task.endTime) });
    setTaskTitle(task.title);
    setTaskStatus(task.status);
    setShowAddModal(true);
  };

  const handleSaveTask = () => {
    if (!taskTitle.trim()) {
      alert('任务标题不能为空');
      return;
    }

    if (!editingTask) {
      addTask({
        title: taskTitle,
        startTime: selectedTime.start.toISOString(),
        endTime: selectedTime.end.toISOString(),
        category: TaskCategory.WORK,
        priority: TaskPriority.MEDIUM,
        description: '',
        status: taskStatus
      });
    } else {
      updateTask({
        ...editingTask,
        title: taskTitle,
        startTime: selectedTime.start.toISOString(),
        endTime: selectedTime.end.toISOString(),
        status: taskStatus
      });
    }
    setShowAddModal(false);
  };

  const handleDragStart = (_e: React.MouseEvent, task: Task) => {
    setDragTask(task);
  };

  const handleDragEnd = () => {
    setDragTask(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (_e: React.DragEvent, date: Date, hour: number) => {
    if (dragTask) {
      const startTime = new Date(date);
      startTime.setHours(hour, 0, 0, 0);
      
      // 检查是否为过去的时间
      if (startTime < new Date()) {
        alert('不能将任务拖动到已过去的时间');
        return;
      }
      
      const duration = new Date(dragTask.endTime).getTime() - new Date(dragTask.startTime).getTime();
      const endTime = new Date(startTime.getTime() + duration);
      updateTask({
        ...dragTask,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString()
      });
    }
    handleDragEnd();
  };

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <button className="btn btn-secondary" onClick={handlePrevWeek}>← 上周</button>
        <h2>{formatDate(weekDates[0])} 至 {formatDate(weekDates[6])}</h2>
        <button className="btn btn-secondary" onClick={handleNextWeek}>下周 →</button>
      </div>
      
      <div className="calendar-container" ref={calendarRef}>
        {/* 时间轴 */}
        <div className="time-axis">
          {Array.from({ length: 24 }).map((_, hour) => (
            <div key={hour} className={`time-slot ${hour >= 0 && hour < 6 ? 'non-working' : ''}`}>
              <span className="time-label">{hour.toString().padStart(2, '0')}:00</span>
            </div>
          ))}
        </div>
        
        {/* 日期列 */}
        <div className="date-columns">
          {weekDates.map((date, index) => {
            const isToday = date.toDateString() === new Date().toDateString();
            return (
              <div 
                key={index} 
                className={`date-column ${isToday ? 'today' : ''}`}
              >
                <div className="date-header">
                  <div className="weekday">{['日', '一', '二', '三', '四', '五', '六'][date.getDay()]}</div>
                  <div className="date">{date.getDate()}</div>
                </div>
                <div className="date-content">
                  {Array.from({ length: 24 }).map((_, hour) => (
                    <div 
                      key={hour} 
                      className={`hour-slot ${hour >= 0 && hour < 6 ? 'non-working' : ''}`}
                      onMouseDown={(e) => handleLongPress(e, date, hour)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, date, hour)}
                    />
                  ))}
                  {/* 任务 */}
                  {tasks.filter(task => isTaskInDateRange(task, date)).map(task => {
                    const { top, height } = getTaskPosition(task, date);
                    return (
                      <div
                        key={task.id}
                        className={`task-item ${task.status === TaskStatus.COMPLETED ? 'completed' : ''} ${task.status === TaskStatus.IN_PROGRESS ? 'in-progress' : ''}`}
                        style={{
                          top: `${top}px`,
                          height: `${height}px`,
                          backgroundColor: categoryColors[task.category],
                          border: task.priority === TaskPriority.HIGH ? '2px solid #e74c3c' : 'none'
                        }}
                        onClick={() => handleTaskClick(task)}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task)}
                        onDragEnd={handleDragEnd}
                      >
                        <div className="task-title">{task.title}</div>
                        <div className="task-time">
                          {formatTime(new Date(task.startTime))} - {formatTime(new Date(task.endTime))}
                        </div>
                        <div className="task-status">
                          {task.status === TaskStatus.TODO ? '待办' : task.status === TaskStatus.IN_PROGRESS ? '进行中' : '已完成'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 添加/编辑任务弹窗 */}
      {showAddModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingTask ? '编辑任务' : '添加任务'}</h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
            </div>
            <div className="form-group">
              <label>任务标题</label>
              <input 
                type="text" 
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="请输入任务标题"
              />
            </div>
            <div className="form-group">
              <label>开始时间</label>
              <input 
                type="datetime-local" 
                value={selectedTime.start.toISOString().slice(0, 16)}
                onChange={(e) => setSelectedTime({ ...selectedTime, start: new Date(e.target.value) })}
              />
            </div>
            <div className="form-group">
              <label>结束时间</label>
              <input 
                type="datetime-local" 
                value={selectedTime.end.toISOString().slice(0, 16)}
                onChange={(e) => setSelectedTime({ ...selectedTime, end: new Date(e.target.value) })}
              />
            </div>
            <div className="form-group">
              <label>分类</label>
              <select defaultValue={editingTask?.category || TaskCategory.WORK}>
                {Object.entries(TaskCategory).map(([key, value]) => (
                  <option key={key} value={value as string}>{key}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>优先级</label>
              <select defaultValue={editingTask?.priority || TaskPriority.MEDIUM}>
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
              <textarea defaultValue={editingTask?.description || ''}></textarea>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={handleSaveTask}>保存</button>
              {editingTask && (
                <button 
                  className="btn btn-danger" 
                  onClick={() => {
                    deleteTask(editingTask.id);
                    setShowAddModal(false);
                  }}
                >
                  删除
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;