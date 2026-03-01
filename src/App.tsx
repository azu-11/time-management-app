// src/App.tsx
import { useState, useEffect } from 'react';
import CalendarView from './pages/CalendarView';
import TaskSummary from './pages/TaskSummary';
import { Task, TaskStatus } from './types/task';
import { getTasks, saveTasks } from './utils/helpers';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState<'calendar' | 'summary'>('calendar');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  useEffect(() => {
    // 初始化加载任务
    const loadedTasks = getTasks();
    setTasks(loadedTasks);
  }, []);

  const addTask = (task: Omit<Task, 'id' | 'isCompleted'>) => {
    const newTask: Task = {
      ...task,
      id: Math.random().toString(36).substr(2, 9),
      isCompleted: task.status === TaskStatus.COMPLETED
    };
    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  };

  const updateTask = (updatedTask: Task) => {
    const updatedTasks = tasks.map(task => 
      task.id === updatedTask.id ? updatedTask : task
    );
    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  };

  const deleteTask = (taskId: string) => {
    const updatedTasks = tasks.filter(task => task.id !== taskId);
    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  };

  const toggleTaskCompletion = (taskId: string) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        const newStatus = task.status === TaskStatus.COMPLETED ? TaskStatus.TODO : TaskStatus.COMPLETED;
        return { ...task, status: newStatus, isCompleted: newStatus === TaskStatus.COMPLETED };
      }
      return task;
    });
    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>时间管理</h1>
        <nav className="tab-nav">
          <button 
            className={`tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
            onClick={() => setActiveTab('calendar')}
          >
            日历视图
          </button>
          <button 
            className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
            onClick={() => setActiveTab('summary')}
          >
            任务汇总
          </button>
        </nav>
      </header>
      <main className="app-content">
        {activeTab === 'calendar' ? (
          <CalendarView 
            tasks={tasks}
            addTask={addTask}
            updateTask={updateTask}
            deleteTask={deleteTask}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
          />
        ) : (
          <TaskSummary 
            tasks={tasks}
            addTask={addTask}
            deleteTask={deleteTask}
            toggleTaskCompletion={toggleTaskCompletion}
          />
        )}
      </main>
    </div>
  );
}

export default App;