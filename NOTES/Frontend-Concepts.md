# Frontend Concepts in Depth

## React Fundamentals

### What is React?
React is a JavaScript library for building UIs with reusable components. Instead of manually updating the DOM, you describe what the UI should look like, and React handles updates.

### Component Types

#### 1. Functional Components (Modern)
```javascript
function TaskList({ tasks }) {
  return (
    <div>
      {tasks.map(task => (
        <div key={task.id}>{task.title}</div>
      ))}
    </div>
  );
}
```

#### 2. Class Components (Legacy)
```javascript
class TaskList extends React.Component {
  render() {
    return <div>{/* content */}</div>;
  }
}
```

**This app uses Functional Components with Hooks (modern approach)**

### JSX (JavaScript XML)

JSX is HTML-like syntax in JavaScript. It's not valid JavaScript; it gets compiled:

```javascript
// JSX
const element = <h1 className="title">Hello {name}</h1>;

// Compiled to
const element = React.createElement('h1', {className: 'title'}, `Hello ${name}`);
```

**Key Rules:**
- Must return single root element
- Use className instead of class
- Use {} for JavaScript expressions
- Events use camelCase: onClick, onChange
- Attributes are camelCase: onClick not onclick

---

## Hooks in Detail

### useState: Managing State

```javascript
const [count, setCount] = useState(0);
//  [state, setState]  initial value
```

**How it works:**
1. useState returns array with [currentValue, updateFunction]
2. Call setState to update value
3. React re-renders component with new value

**Multiple states:**
```javascript
const [tasks, setTasks] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
```

**State should be:**
- Minimal (don't duplicate data)
- Immutable (create new objects instead of modifying)

### useEffect: Side Effects

```javascript
useEffect(() => {
  // This code runs after component renders
  console.log("Component mounted");
  
  return () => {
    // Optional: cleanup when component unmounts
    console.log("Component unmounting");
  };
}, []); // Dependency array
```

**Dependency Array:**
- `[]` - Run once on mount
- `[variable]` - Run when variable changes
- Omitted - Run after every render (USUALLY BAD)

**Common Patterns:**
```javascript
// Fetch on mount
useEffect(() => {
  fetchTasks();
}, []);

// Run when tasks change
useEffect(() => {
  console.log("Tasks updated:", tasks);
}, [tasks]);

// Multiple effects
useEffect(() => { /* effect 1 */ }, []);
useEffect(() => { /* effect 2 */ }, [dependency]);
```

### useContext: Global State

Instead of passing props through many components:
```javascript
// Without context (prop drilling - BAD)
<Parent darkMode={darkMode}>
  <Child darkMode={darkMode}>
    <GrandChild darkMode={darkMode} />
  </Child>
</Parent>

// With context (GOOD)
<ThemeProvider>
  <Parent />
  // In any component:
  const { darkMode } = useContext(ThemeContext);
</ThemeProvider>
```

---

## React Router

### Basic Setup
```javascript
import { BrowserRouter, Routes, Route } from "react-router-dom";

<BrowserRouter>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
  </Routes>
</BrowserRouter>
```

### Dynamic Routes
```javascript
<Route path="/tasks/:taskId" element={<TaskDetail />} />

// In component:
const { taskId } = useParams(); // Gets :taskId from URL
```

### Nested Routes
```javascript
<Route path="/admin" element={<AdminDashboard />}>
  <Route index element={<Statistics />} />
  <Route path="tasks" element={<AdminTasks />} />
  <Route path="users" element={<ManageUsers />} />
</Route>

// URLs:
// /admin → Shows <AdminDashboard> with <Statistics>
// /admin/tasks → Shows <AdminDashboard> with <AdminTasks>

// In <AdminDashboard>:
<Outlet /> // This is where child routes render
```

### Navigation
```javascript
import { useNavigate } from "react-router-dom";

const navigate = useNavigate();

<button onClick={() => navigate("/tasks")}>Go to Tasks</button>
```

### Link Component (Better than <a> tags)
```javascript
// Bad (full page reload)
<a href="/tasks">Tasks</a>

// Good (client-side navigation)
<Link to="/tasks">Tasks</Link>
```

---

## Forms in React

### Controlled Component
```javascript
const [formData, setFormData] = useState({
  taskName: "",
  priority: "low"
});

const handleChange = (e) => {
  const { name, value } = e.target;
  setFormData(prev => ({
    ...prev,
    [name]: value
  }));
};

return (
  <form>
    <input 
      name="taskName" 
      value={formData.taskName}
      onChange={handleChange}
    />
    <select 
      name="priority"
      value={formData.priority}
      onChange={handleChange}
    >
      <option value="low">Low</option>
      <option value="high">High</option>
    </select>
  </form>
);
```

### Form Submission
```javascript
const handleSubmit = async (e) => {
  e.preventDefault(); // Prevent page reload
  
  try {
    const response = await axiosInstance.post("/add", formData);
    setTasks([...tasks, response.data]);
    setFormData({ taskName: "", priority: "low" }); // Clear form
  } catch (error) {
    setError(error.response.data.detail);
  }
};

return <form onSubmit={handleSubmit}>...</form>;
```

---

## List Rendering

### Map with Key
```javascript
{tasks.map((task) => (
  <div key={task._id}> {/* Always use unique key */}
    <h3>{task.taskName}</h3>
    <button onClick={() => deleteTask(task._id)}>Delete</button>
  </div>
))}
```

**Why key matters:**
- Helps React identify which items changed
- Poor keys = performance issues and bugs
- Use unique identifier (ID), not index

### Filtering
```javascript
const completed = tasks.filter(t => t.completed === true);
const highPriority = tasks.filter(t => t.priority === "high");
```

### Sorting
```javascript
const sorted = [...tasks].sort((a, b) => 
  new Date(b.createdAt) - new Date(a.createdAt)
);
```

---

## Event Handling

### Click Events
```javascript
<button onClick={() => handleClick(id)}>Delete</button>
<button onClick={handleClick}>Click me</button> // Without args
```

### Form Events
```javascript
<input 
  onChange={(e) => setName(e.target.value)}
  onFocus={() => console.log("focused")}
  onBlur={() => console.log("blurred")}
/>
```

### Keyboard Events
```javascript
<input 
  onKeyPress={(e) => {
    if (e.key === "Enter") handleSubmit();
  }}
/>
```

---

## Conditional Rendering

### If/Else
```javascript
if (loading) return <p>Loading...</p>;
if (error) return <p>Error: {error}</p>;
return <TasksList tasks={tasks} />;
```

### Ternary Operator
```javascript
{isApproved ? <Button /> : <Message text="Waiting approval" />}
```

### Logical AND (&&)
```javascript
{tasks.length > 0 && <TasksList tasks={tasks} />}
{user.isAdmin && <AdminPanel />}
```

### Logical OR (||)
```javascript
<h1>{title || "Default Title"}</h1>
```

---

## Props

### Passing Props
```javascript
<TaskCard 
  title="My Task" 
  completed={true} 
  onDelete={() => delete(id)}
/>

// Receiving
function TaskCard({ title, completed, onDelete }) {
  return (
    <div>
      <h3>{title}</h3>
      <p>{completed ? "Done" : "Pending"}</p>
      <button onClick={onDelete}>Delete</button>
    </div>
  );
}
```

### Prop Spreading
```javascript
const props = { title: "Task", completed: true };
<TaskCard {...props} /> // Same as <TaskCard title="Task" completed={true} />
```

### Default Props
```javascript
function TaskCard({ priority = "low" }) {
  return <div>{priority}</div>;
}
```

---

## Performance Optimization

### useCallback: Memoize Functions
```javascript
const handleDelete = useCallback((id) => {
  setTasks(tasks.filter(t => t._id !== id));
}, [tasks]); // Only recreate if tasks changes
```

### useMemo: Memoize Values
```javascript
const expensiveValue = useMemo(() => {
  return tasks.filter(t => t.completed).length;
}, [tasks]); // Only recalculate if tasks changes
```

### React.memo: Memoize Components
```javascript
const TaskCard = React.memo(({ task, onDelete }) => {
  // component
});
// Only re-renders if props change
```

---

## Common Patterns

### Loading State
```javascript
const [loading, setLoading] = useState(false);

useEffect(() => {
  setLoading(true);
  fetchData().finally(() => setLoading(false));
}, []);

return loading ? <Spinner /> : <Content />;
```

### Error Handling
```javascript
const [error, setError] = useState(null);

try {
  await axiosInstance.post("/endpoint", data);
} catch (err) {
  setError(err.response?.data?.message || "An error occurred");
}

return error && <Alert message={error} />;
```

### Toggling
```javascript
const [isOpen, setIsOpen] = useState(false);
<button onClick={() => setIsOpen(!isOpen)}>Toggle</button>
```

### Async Data Fetching
```javascript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);

useEffect(() => {
  axiosInstance.get("/endpoint")
    .then(res => setData(res.data))
    .catch(err => console.error(err))
    .finally(() => setLoading(false));
}, []);
```
