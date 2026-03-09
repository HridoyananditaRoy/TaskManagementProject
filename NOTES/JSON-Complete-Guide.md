# JSON - Complete Guide

## What is JSON?

JSON = **JavaScript Object Notation**

A lightweight, text-based format for storing and transporting data. It's human-readable and language-independent.

### JSON vs JavaScript Objects

```javascript
// JavaScript Object (only in JS)
const user = {
  name: "John",
  age: 30,
  email: "john@example.com"
};

// JSON (can be used anywhere)
{
  "name": "John",
  "age": 30,
  "email": "john@example.com"
}
```

**Key Differences:**
- JSON must use **double quotes** for keys and string values
- JavaScript objects can use single/no quotes
- JSON is just text, JavaScript objects are live data

---

## JSON Data Types

### 1. String (with double quotes)
```json
{
  "name": "John",
  "city": "New York"
}
```

### 2. Number (no quotes)
```json
{
  "age": 30,
  "salary": 50000.50,
  "balance": -1000
}
```

### 3. Boolean (true/false)
```json
{
  "isActive": true,
  "isAdmin": false
}
```

### 4. Null
```json
{
  "middleName": null
}
```

### 5. Array
```json
{
  "hobbies": ["reading", "gaming", "coding"],
  "numbers": [1, 2, 3, 4, 5]
}
```

### 6. Object (nested)
```json
{
  "user": {
    "name": "John",
    "address": {
      "street": "Main St",
      "city": "NYC"
    }
  }
}
```

---

## JSON Syntax Rules

1. **Data in key-value pairs**
2. **Keys must be STRING** (with double quotes)
3. **Values can be:** string, number, boolean, null, array, object
4. **Use commas** to separate pairs
5. **Use colons** between key and value
6. **No trailing comma** after last item
7. **Curly braces {}** for objects
8. **Square brackets []** for arrays

### Valid JSON
```json
{
  "name": "John",
  "age": 30,
  "active": true,
  "tags": ["admin", "user"],
  "profile": {
    "bio": "Developer",
    "verified": true
  }
}
```

### Invalid JSON
```json
{
  name: "John",              ❌ Key not quoted
  "age": 30,
  "city": 'NYC',            ❌ Single quotes not allowed
  "tags": ["admin", "user"], ❌ Trailing comma
}
```

---

## Converting Between JSON and JavaScript

### JSON String → JavaScript Object
```javascript
const jsonString = '{"name":"John","age":30}';
const obj = JSON.parse(jsonString);
console.log(obj.name); // "John"
```

### JavaScript Object → JSON String
```javascript
const obj = { name: "John", age: 30 };
const jsonString = JSON.stringify(obj);
console.log(jsonString); // '{"name":"John","age":30}'
```

### With Formatting
```javascript
const jsonString = JSON.stringify(obj, null, 2);
// Outputs nicely formatted JSON with 2-space indent
```

---

## Real-World Examples

### API Request Body (sending to backend)
```javascript
const taskData = {
  "taskName": "Buy groceries",
  "priority": "high",
  "project_id": "60d5ec49c1234567890abcde"
};

axiosInstance.post("/add", taskData);
// axiosInstance automatically converts to JSON string
// Sends: {"taskName":"Buy groceries","priority":"high","project_id":"..."}
```

### API Response (receiving from backend)
```javascript
axiosInstance.get("/tasks")
  .then(response => {
    // response.data is already parsed JavaScript object
    console.log(response.data.tasks);
  });

// Backend sends: [{"_id":"...", "title":"Task 1", "completed":false}]
// Axios automatically parses JSON to object
```

### MongoDB Document (stored as JSON-like)
```javascript
{
  "_id": ObjectId("507f1f77bcf86cd799439011"),
  "title": "Buy groceries",
  "priority": "high",
  "completed": false,
  "user_id": "507f1f77bcf86cd799439012",
  "tags": ["shopping", "urgent"],
  "metadata": {
    "createdAt": "2026-03-08T10:30:00Z",
    "updatedAt": "2026-03-08T11:00:00Z"
  }
}
```

### Complex JSON (Real App Example)
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "123",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "admin",
      "isApproved": true
    },
    "dashboard": {
      "totalTasks": 25,
      "completedTasks": 15,
      "pendingTasks": 10,
      "tasksByPriority": {
        "high": 5,
        "medium": 3,
        "low": 2
      }
    },
    "recentTasks": [
      {
        "id": "task1",
        "title": "Complete project",
        "priority": "high",
        "completed": false,
        "createdAt": "2026-03-08T09:00:00Z"
      },
      {
        "id": "task2",
        "title": "Review code",
        "priority": "medium",
        "completed": true,
        "createdAt": "2026-03-07T10:00:00Z"
      }
    ]
  }
}
```

---

## JSON in This Application

### What gets sent as JSON

#### Frontend → Backend
```javascript
// Create Task
{
  "taskName": "Buy milk",
  "priority": "high",
  "project_id": null
}

// Register User
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword",
  "role": "user"
}

// Create Project
{
  "title": "Website Redesign",
  "priority": "medium"
}
```

#### Backend → Frontend
```javascript
// Get Tasks Response
[
  {
    "_id": "507f...",
    "title": "Buy milk",
    "priority": "high",
    "completed": false,
    "createdAt": "2026-03-08T10:30:00Z",
    "user_id": "507f..."
  }
]

// Get Stats Response
{
  "totalTasks": 15,
  "completedTasks": 8,
  "pendingTasks": 7,
  "highPriorityTasks": 3,
  "tasks": [...]
}

// Login Response
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": "507f...",
    "name": "John",
    "email": "john@example.com",
    "role": "admin",
    "isApproved": true
  }
}
```

---

## Common JSON Operations

### Accessing Data
```javascript
const data = {
  user: {
    name: "John",
    address: {
      city: "NYC"
    }
  }
};

console.log(data.user.name);  // "John"
console.log(data.user.address.city);  // "NYC"
```

### Modifying Data
```javascript
const task = { title: "Task 1", completed: false };

// Add property
task.priority = "high";

// Modify property
task.completed = true;

// Delete property
delete task.priority;
```

### Working with Arrays
```javascript
const tasks = [
  { id: 1, title: "Task 1", completed: false },
  { id: 2, title: "Task 2", completed: true }
];

// Access item
console.log(tasks[0].title);  // "Task 1"

// Add item
tasks.push({ id: 3, title: "Task 3", completed: false });

// Filter
const completed = tasks.filter(t => t.completed === true);

// Map
const titles = tasks.map(t => t.title);  // ["Task 1", "Task 2", "Task 3"]
```

---

## Validation in JSON

This app uses Pydantic models to validate JSON:

```python
# Backend validates this JSON:
{
  "taskName": "Valid task",
  "priority": "high"
}

# Against this schema:
class TaskCreate(BaseModel):
    taskName: str  # Must be string
    priority: Optional[str] = "low"  # Optional with default

# Invalid JSON would be rejected:
{
  "taskName": 123,  # ERROR: Must be string
  "priority": "invalid"  # WARNING: But accepted (no enum check)
}
```

---

## JSON Best Practices

1. **Use meaningful key names**
   ```json
   ✅ { "firstName": "John", "lastName": "Doe" }
   ❌ { "fn": "John", "ln": "Doe" }
   ```

2. **Be consistent with naming**
   ```json
   ✅ { "firstName": "John", "lastName": "Doe" }
   ❌ { "firstname": "John", "LastName": "Doe" }
   ```

3. **Use snake_case or camelCase (not mixed)**
   ```json
   ✅ { "first_name": "John", "last_name": "Doe" }
   ✅ { "firstName": "John", "lastName": "Doe" }
   ❌ { "first_name": "John", "lastName": "Doe" }
   ```

4. **Keep it flat when possible**
   ```json
   ✅ { "fileName": "doc.pdf", "fileSize": 1024 }
   ❌ { "file": { "name": "doc.pdf", "properties": { "size": 1024 } } }
   ```

5. **Use descriptive array names**
   ```json
   ✅ { "tasks": [...] }
   ❌ { "data": [...] }
   ```

---

## Tools for JSON

### Validate JSON
- [jsonlint.com](https://jsonlint.com/)
- [jsonformatter.org](https://www.jsonformatter.org/)

### Format JSON
```javascript
// In JavaScript
JSON.stringify(obj, null, 2);

// In Python
import json
json.dumps(obj, indent=2)
```

### Pretty Print in Browser
```javascript
console.log(JSON.stringify(data, null, 2));
```

---

## JSON in This App's Workflow

```
User fills form in Frontend
        ↓
Form data converted to JSON:
{
  "taskName": "Buy milk",
  "priority": "high"
}
        ↓
axiosInstance.post("/add", jsonData)
        ↓
HTTP Request with JSON body sent to Backend
        ↓
Backend receives JSON as string
        ↓
Pydantic validates JSON structure
        ↓
JSON parsed to Python object
        ↓
Data saved to MongoDB (stored as document/JSON-like)
        ↓
Backend returns response JSON:
{
  "id": "507f...",
  "title": "Buy milk",
  "priority": "high",
  "completed": false
}
        ↓
Frontend receives response
        ↓
axiosInstance auto-parses JSON to JavaScript object
        ↓
setTasks updates state with new task
        ↓
UI re-renders showing new task
```

This is why JSON is central to modern web applications! 🎯
