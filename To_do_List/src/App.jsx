import React, { useState, useEffect } from 'react';
import './App.css';

const Task = ({ task, onEdit, onDelete, onDragStart }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);

  const handleSave = () => {
    if (editText.trim()) {
      onEdit(task.id, editText.trim());
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <div className="task editing">
        <input
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') {
              setIsEditing(false);
              setEditText(task.text);
            }
          }}
          autoFocus
        />
      </div>
    );
  }

  return (
    <div className="task" draggable onDragStart={(e) => onDragStart(e, task)}>
      <div>{task.text}</div>
      <div className="task-buttons">
        <button onClick={() => setIsEditing(true)}>Edit</button>
        <button onClick={() => onDelete(task.id)}>Delete</button>
      </div>
    </div>
  );
};

const Column = ({ title, tasks, onAddTask, onDrop, columnId, showAddForm, newTaskText, setNewTaskText, onEdit, onDelete, onDragStart }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      onAddTask(columnId, newTaskText.trim());
      setNewTaskText('');
    }
  };

  return (
    <div 
      className="column"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => onDrop(e, columnId)}
    >
      <h3>{title}</h3>
      
      {showAddForm && (
        <form onSubmit={handleSubmit}>
          <input
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            placeholder="Add new task"
          />
        </form>
      )}

      <div className="tasks">
        {tasks.map(task => (
          <Task
            key={task.id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
            onDragStart={onDragStart}
          />
        ))}
        {tasks.length === 0 && <p>No tasks - {showAddForm ? 'add one above' : 'drag here'}</p>}
      </div>
    </div>
  );
};

const App = () => {  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('kanbanTasks');
    return savedTasks ? JSON.parse(savedTasks) : {
      todo: [],
      progress: [],
      done: []
    };
  });
  
  const [newTaskText, setNewTaskText] = useState('');
  const [draggedTask, setDraggedTask] = useState(null);

  useEffect(() => {
    localStorage.setItem('kanbanTasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (columnId, text) => {
    const newTask = { id: Date.now(), text };
    setTasks(prev => ({
      ...prev,
      [columnId]: [...prev[columnId], newTask]
    }));
  };

  const editTask = (id, newText) => {
    setTasks(prev => {
      const newTasks = { ...prev };
      for (let column in newTasks) {
        newTasks[column] = newTasks[column].map(task =>
          task.id === id ? { ...task, text: newText } : task
        );
      }
      return newTasks;
    });
  };

  const deleteTask = (id) => {
    setTasks(prev => {
      const newTasks = { ...prev };
      for (let column in newTasks) {
        newTasks[column] = newTasks[column].filter(task => task.id !== id);
      }
      return newTasks;
    });
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
  };

  const handleDrop = (e, columnId) => {
    if (draggedTask) {
      setTasks(prev => {
        const newTasks = { ...prev };
        for (let column in newTasks) {
          newTasks[column] = newTasks[column].filter(task => task.id !== draggedTask.id);
        }
        newTasks[columnId] = [...newTasks[columnId], draggedTask];
        return newTasks;
      });
      setDraggedTask(null);
    }
  };

  const columns = [
    { id: 'todo', title: 'To Do', showAdd: true },
    { id: 'progress', title: 'In Progress', showAdd: false },
    { id: 'done', title: 'Done', showAdd: false }
  ];

  return (
    <div className="app">
      <h1>To Do List </h1>
      <div className="board">
        {columns.map(column => (
          <Column
            key={column.id}
            title={column.title}
            tasks={tasks[column.id] || []}
            onAddTask={addTask}
            onDrop={handleDrop}
            columnId={column.id}
            showAddForm={column.showAdd}
            newTaskText={newTaskText}
            setNewTaskText={setNewTaskText}
            onEdit={editTask}
            onDelete={deleteTask}
            onDragStart={handleDragStart}
          />
        ))}
      </div>
    </div>
  );
};

export default App;
