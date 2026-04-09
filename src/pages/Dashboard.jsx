import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/tasks', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      } else if (res.status === 401) {
        handleLogout();
      }
    } catch (e) {
      console.error('Failed to fetch tasks', e);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    try {
      await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ title: newTask })
      });
      setNewTask('');
      fetchTasks();
    } catch(e) {}
  };

  const handleStatusChange = async (taskId, currentStatus) => {
     const statusOrder = ['pending', 'in-progress', 'completed'];
     const nextIndex = (statusOrder.indexOf(currentStatus) + 1) % statusOrder.length;
     const nextStatus = statusOrder[nextIndex];
     try {
       await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ status: nextStatus })
       });
       fetchTasks();
     } catch(e){}
  };

  const handleDelete = async (taskId) => {
     try {
        await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        fetchTasks();
     } catch (e) {}
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const statusColors = {
     'pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
     'in-progress': 'bg-blue-100 text-blue-800 border-blue-200',
     'completed': 'bg-green-100 text-green-800 border-green-200'
  };

  return (
    <div className="max-w-5xl mx-auto p-6 min-h-screen">
      <div className="flex justify-between items-center mb-10 py-6 border-b border-gray-200">
        <h1 className="text-4xl font-extrabold text-indigo-800 tracking-tight">TaskFlow</h1>
        <button onClick={handleLogout} className="text-red-500 font-semibold hover:text-red-700 hover:bg-red-50 px-4 py-2 rounded-lg transition-all">Logout</button>
      </div>

      <form onSubmit={handleAddTask} className="flex gap-4 mb-10">
        <input 
          type="text" 
          value={newTask} 
          onChange={(e) => setNewTask(e.target.value)} 
          placeholder="What needs to be done?" 
          className="flex-1 p-4 bg-white border border-gray-200 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-lg transition-all"
        />
        <button type="submit" className="bg-indigo-600 text-white px-8 py-4 rounded-xl shadow font-semibold hover:bg-indigo-700 active:scale-95 transition-all text-lg">
          Add Task
        </button>
      </form>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tasks.map(task => (
           <div key={task._id} className="p-6 bg-white shadow-md rounded-2xl border border-gray-100 hover:shadow-lg transition-shadow flex flex-col">
             <h3 className="font-bold text-xl text-gray-800 mb-4 flex-1">{task.title}</h3>
             <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                <button 
                  onClick={() => handleStatusChange(task._id, task.status)}
                  className={`text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full border cursor-pointer hover:opacity-80 transition-opacity ${statusColors[task.status]}`}
                >
                  {task.status.replace('-', ' ')}
                </button>
                <button onClick={() => handleDelete(task._id)} className="text-gray-400 hover:text-red-600 transition-colors p-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                </button>
             </div>
           </div>
        ))}
      </div>
      {tasks.length === 0 && (
         <div className="text-center mt-20 text-gray-400">
            <p className="text-xl">No tasks found.</p>
            <p className="mt-2">Create one above to get started!</p>
         </div>
      )}
    </div>
  );
}
