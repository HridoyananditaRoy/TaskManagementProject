# Form Handling - Complete Guide

## Forms in Your Task App

Your application has several forms:

### 1. Register Form
```javascript
// Frontend: src/Register.jsx
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure123"
}
```

### 2. Login Form
```javascript
{
  "email": "john@example.com",
  "password": "secure123"
}
```

### 3. Create Task Form
```javascript
{
  "taskName": "Buy groceries",
  "priority": "high"
}
```

### 4. Create Project Form
```javascript
{
  "title": "Website Redesign",
  "priority": "medium"
}
```

### 5. Approval Form
```javascript
{
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "message": "I want to join",
  "image": <File object>
}
```

---

## How Forms Work: Step-by-Step

### Step 1: User Input (Frontend)

```javascript
// Tasks.jsx - form state
const [taskName, setTaskName] = useState("");
const [priority, setPriority] = useState("low");

// HTML Input
<input 
  type="text"
  value={taskName}
  onChange={(e) => setTaskName(e.target.value)}
  placeholder="Enter task name"
/>

<select value={priority} onChange={(e) => setPriority(e.target.value)}>
  <option value="low">Low</option>
  <option value="medium">Medium</option>
  <option value="high">High</option>
</select>
```

**What happens:**
- User types in input
- onChange event fires
- State updates with new value
- Component re-renders with new value
- Input stays in sync with state (controlled component)

### Step 2: Form Submission

```javascript
// Form submit event
<form onSubmit={handleSubmit}>
  <input ... />
  <button type="submit">Add Task</button>
</form>

const handleSubmit = async (e) => {
  e.preventDefault();  // Prevent page reload
  
  // Validation
  if (!taskName.trim()) {
    alert("Task name required");
    return;
  }
  
  // Prepare JSON
  const formData = {
    taskName: taskName,
    priority: priority
  };
  
  // Send to backend
  try {
    const response = await axiosInstance.post("/add", formData);
    // Success - handle response
  } catch (error) {
    // Error - show message
  }
};
```

### Step 3: Data Validation (Frontend)

```javascript
const validateTask = (taskName, priority) => {
  const errors = {};
  
  // Required field
  if (!taskName || taskName.trim() === "") {
    errors.taskName = "Task name is required";
  }
  
  // Length validation
  if (taskName.length > 100) {
    errors.taskName = "Task name max 100 characters";
  }
  
  // Enum validation
  if (!["low", "medium", "high"].includes(priority)) {
    errors.priority = "Invalid priority";
  }
  
  return Object.keys(errors).length === 0 ? null : errors;
};

// Usage
const errors = validateTask(taskName, priority);
if (errors) {
  console.log("Form invalid:", errors);
  return;
}
```

### Step 4: HTTP Request to Backend

```javascript
// axiosInstance.js auto-adds Authorization header
// POST /add with JSON body
{
  "taskName": "Buy milk",
  "priority": "high"
}
```

**HTTP Request Headers:**
```
POST /add HTTP/1.1
Host: localhost:8000
Content-Type: application/json
Authorization: Bearer eyJhbGc...
Content-Length: 45

{"taskName":"Buy milk","priority":"high"}
```

### Step 5: Backend Receives & Validates

```python
# Backend: routers/todotasks.py
@router.post("/add")
async def create_task(
    task: TaskCreate,  # Pydantic auto-validates
    current_user = Depends(get_current_user)
):
    # task is validated against TaskCreate schema
    # If invalid, FastAPI returns 422 error automatically
    
    # task.taskName = "Buy milk"
    # task.priority = "high"
```

**Backend Validation (Pydantic):**
```python
class TaskCreate(BaseModel):
    taskName: str  # Required string
    priority: Optional[str] = "low"  # Optional, default "low"

# Invalid JSON returns 422:
{
  "detail": [
    {
      "loc": ["body", "taskName"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

### Step 6: Data Processing (Backend)

```python
@router.post("/add")
async def create_task(task: TaskCreate, current_user = Depends(get_current_user)):
    # Convert to dict
    task_dict = task.dict()
    
    # Add additional fields
    task_dict.update({
        "title": task_dict.pop("taskName"),  # Rename field
        "user_id": str(current_user.id),     # Add user reference
        "completed": False,                   # Default value
        "createdAt": datetime.utcnow(),       # Timestamp
        "project_id": None                    # Default
    })
    
    # Final document:
    # {
    #   "title": "Buy milk",
    #   "priority": "high",
    #   "user_id": "507f...",
    #   "completed": False,
    #   "createdAt": datetime(...),
    #   "project_id": None
    # }
```

### Step 7: Store in Database

```python
# Insert into MongoDB
result = await tasks_db.insert_one(task_dict)

# MongoDB generates _id automatically
# Document now:
# {
#   "_id": ObjectId("507f..."),
#   "title": "Buy milk",
#   "priority": "high",
#   "user_id": "507f...",
#   "completed": False,
#   "createdAt": ISODate("2026-03-08T10:30:00Z"),
#   "project_id": None
# }
```

### Step 8: Return Response

```python
# Convert ObjectId to string for JSON
return {
    "id": str(result.inserted_id),
    "title": task_dict["title"],
    "priority": task_dict["priority"],
    "completed": task_dict["completed"],
    "createdAt": task_dict["createdAt"]
}

# Response JSON:
# {
#   "id": "507f...",
#   "title": "Buy milk",
#   "priority": "high",
#   "completed": false,
#   "createdAt": "2026-03-08T10:30:00Z"
# }
```

### Step 9: Update Frontend State

```javascript
// Frontend receives response
const response = await axiosInstance.post("/add", formData);

// response.data = { id: "507f...", title: "Buy milk", ... }

// Add to state
setTasks([...tasks, response.data]);

// Clear form
setTaskName("");
setPriority("low");
```

### Step 10: UI Updates

```javascript
// Component re-renders with new task
return (
  <div>
    {tasks.map(task => (
      <div key={task.id}>{task.title}</div>
    ))}
  </div>
);
```

---

## Form Types in Your App

### Text Input
```javascript
<input 
  type="text"
  value={taskName}
  onChange={(e) => setTaskName(e.target.value)}
/>
```

### Select/Dropdown
```javascript
<select value={priority} onChange={(e) => setPriority(e.target.value)}>
  <option value="low">Low</option>
  <option value="high">High</option>
</select>
```

### Checkbox
```javascript
<input 
  type="checkbox"
  checked={isApproved}
  onChange={(e) => setIsApproved(e.target.checked)}
/>
```

### Radio Button
```javascript
<label>
  <input 
    type="radio"
    name="role"
    value="admin"
    checked={role === "admin"}
    onChange={(e) => setRole(e.target.value)}
  />
  Admin
</label>
```

### File Upload
```javascript
<input 
  type="file"
  onChange={(e) => setImage(e.target.files[0])}
/>
```

### Textarea
```javascript
<textarea 
  value={description}
  onChange={(e) => setDescription(e.target.value)}
/>
```

---

## File Upload Form (Approval Form)

### Frontend: ApprovalForm.jsx

```javascript
const [formData, setFormData] = useState({
  name: "",
  email: "",
  role: "user",
  message: "",
  image: null
});

const handleChange = (e) => {
  const { name, value } = e.target;
  setFormData(prev => ({
    ...prev,
    [name]: value
  }));
};

const handleImageChange = (e) => {
  setFormData(prev => ({
    ...prev,
    image: e.target.files[0]  // First file
  }));
};

const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Create FormData object (for file upload)
  const form = new FormData();
  form.append("name", formData.name);
  form.append("email", formData.email);
  form.append("role", formData.role);
  form.append("message", formData.message);
  form.append("image", formData.image);
  
  // Note: multipart/form-data, not JSON
  try {
    const response = await axiosInstance.post("/approval/create", form);
    alert("Approval submitted");
  } catch (error) {
    alert("Error: " + error.message);
  }
};

return (
  <form onSubmit={handleSubmit}>
    <input
      name="name"
      value={formData.name}
      onChange={handleChange}
      placeholder="Full Name"
    />
    <input
      name="email"
      type="email"
      value={formData.email}
      onChange={handleChange}
      placeholder="Email"
    />
    <select name="role" value={formData.role} onChange={handleChange}>
      <option value="user">User</option>
      <option value="admin">Admin</option>
    </select>
    <textarea
      name="message"
      value={formData.message}
      onChange={handleChange}
      placeholder="Tell us about yourself"
    />
    <input
      type="file"
      onChange={handleImageChange}
      accept="image/*"
    />
    <button type="submit">Submit Approval</button>
  </form>
);
```

### Backend: routers/approval.py

```python
from fastapi import UploadFile, File, Form
import os
from werkzeug.utils import secure_filename

@router.post("/approval/create")
async def submit_approval(
    name: str = Form(...),
    email: str = Form(...),
    role: str = Form(...),
    message: str = Form(...),
    image: UploadFile = File(...),
    current_user = Depends(get_current_user)
):
    # Check if file exists
    if not image.filename:
        raise HTTPException(status_code=400, detail="Image required")
    
    # Create uploads directory
    os.makedirs("uploads", exist_ok=True)
    
    # Save file securely
    filename = secure_filename(image.filename)
    file_path = f"uploads/{filename}"
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)
    
    # Save to database
    approval_doc = {
        "name": name,
        "email": email,
        "role": role,
        "message": message,
        "image": file_path,
        "user_id": str(current_user.id),
        "createdAt": datetime.utcnow()
    }
    
    result = await approvals_db.insert_one(approval_doc)
    
    return {
        "message": "Approval submitted",
        "id": str(result.inserted_id)
    }
```

---

## Form Error Handling

### Frontend Error Validation
```javascript
const [errors, setErrors] = useState({});

const validateForm = () => {
  const newErrors = {};
  
  if (!taskName.trim()) {
    newErrors.taskName = "Task name required";
  }
  if (!["low", "medium", "high"].includes(priority)) {
    newErrors.priority = "Invalid priority";
  }
  
  return newErrors;
};

const handleSubmit = (e) => {
  e.preventDefault();
  
  const newErrors = validateForm();
  if (Object.keys(newErrors).length > 0) {
    setErrors(newErrors);
    return;
  }
  
  // Submit form
};

// Display errors
return (
  <form>
    <input ... />
    {errors.taskName && <p className="error">{errors.taskName}</p>}
  </form>
);
```

### Backend Error Handling
```python
@router.post("/add")
async def create_task(task: TaskCreate):
    try:
        # Validation happens automatically via Pydantic
        # If task is invalid, FastAPI raises validation error
        
        # Additional business logic validation
        if len(task.taskName) > 200:
            raise HTTPException(
                status_code=422,
                detail="Task name too long"
            )
        
        # Process and save
        result = await tasks_db.insert_one(task.dict())
        return {"id": str(result.inserted_id)}
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error creating task: {str(e)}"
        )
```

---

## Summary: Form Flow in Your App

```
User Input → State Update → Validation → HTTP Request → 
Backend Validation → Database Save → Response → State Update → UI Render
```

This is the complete form handling cycle! 🎯
