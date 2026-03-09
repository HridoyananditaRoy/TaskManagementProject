# Auto-Populate Forms & AI Form Filling

## What is Auto-Population?

Auto-population = **Automatically filling form fields with data** (without user typing).

### Why?
- Better user experience
- Reduce data entry errors
- Save time
- Suggest intelligent values

---

## Methods of Auto-Population

### 1. Local Storage / Previous Data

Store user's previously entered data:

```javascript
// Save to localStorage
localStorage.setItem("lastTask", JSON.stringify({
  taskName: "Buy milk",
  priority: "high"
}));

// Load on form mount
useEffect(() => {
  const lastTask = JSON.parse(localStorage.getItem("lastTask"));
  if (lastTask) {
    setTaskName(lastTask.taskName);
    setPriority(lastTask.priority);
  }
}, []);
```

### 2. Pre-fill from URL Parameters

```javascript
// URL: /create-task?name=Buy%20milk&priority=high
const { name, priority } = useParams();

useEffect(() => {
  if (name) setTaskName(decodeURIComponent(name));
  if (priority) setPriority(priority);
}, [name, priority]);
```

### 3. Pre-fill from Database

Load user's last task as template:

```javascript
useEffect(() => {
  const fetchLastTask = async () => {
    try {
      const response = await axiosInstance.get("/get");
      if (response.data.length > 0) {
        const lastTask = response.data[0];
        // Pre-fill with same priority
        setPriority(lastTask.priority);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };
  
  fetchLastTask();
}, []);
```

### 4. User Profile Pre-population

Fill form with logged-in user's data:

```javascript
useEffect(() => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user) {
    setFormData(prev => ({
      ...prev,
      email: user.email,
      name: user.name
    }));
  }
}, []);
```

### 5. Search/Autocomplete

```javascript
import Autocomplete from '@mui/material/Autocomplete';

const [suggestions, setSuggestions] = useState([]);

const handleInputChange = async (value) => {
  if (value.length > 2) {
    // Search database
    const response = await axiosInstance.get(`/search?q=${value}`);
    setSuggestions(response.data);
  }
};

return (
  <Autocomplete
    options={suggestions}
    onInputChange={(e, value) => handleInputChange(value)}
    onChange={(e, value) => setTaskName(value)}
    renderInput={(params) => (
      <TextField {...params} label="Task Name" />
    )}
  />
);
```

---

## In Your Task App - Current Examples

### 1. Approval Form Auto-Population

**ApprovalForm.jsx:**
```javascript
// Get user's current info
useEffect(() => {
  const fetchUserInfo = async () => {
    try {
      const response = await axiosInstance.get("/approval/get");
      setFormData(prev => ({
        ...prev,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role
      }));
    } catch (error) {
      console.error("Error:", error);
    }
  };
  
  fetchUserInfo();
}, []);
```

**Backend: routers/approval.py:**
```python
@router.get("/approval/get")
async def get_approval_info(current_user = Depends(get_current_user)):
    # Return user's current info
    return {
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }
```

**Form auto-fills:**
```javascript
<input 
  type="text"
  value={formData.name}  // Auto-filled from DB
  onChange={(e) => setFormData({...formData, name: e.target.value})}
/>
```

### 2. Project Task Form

When creating task in specific project:

```javascript
// ProjectDetails.jsx
const { projectId } = useParams();
const [project, setProject] = useState(null);

useEffect(() => {
  const fetchProject = async () => {
    const response = await axiosInstance.get(`/projects/${projectId}`);
    setProject(response.data);
  };
  
  fetchProject();
}, [projectId]);

// Auto-set priority from project
const handleAddTask = () => {
  setFormData(prev => ({
    ...prev,
    priority: project?.priority || "low"  // Suggest project's priority
  }));
};
```

### 3. Task Edit Form

Pre-fill with existing task data:

```javascript
// TaskDetail.jsx
const { taskId } = useParams();

useEffect(() => {
  const fetchTask = async () => {
    const response = await axiosInstance.get(`/get/${taskId}`);
    const task = response.data;
    
    // Auto-fill all fields
    setFormData({
      taskName: task.title,
      priority: task.priority,
      completed: task.completed
    });
  };
  
  fetchTask();
}, [taskId]);
```

---

## AI-Powered Form Filling

### What is AI Form Filling?

Using AI/ML to:
1. **Suggest** field values based on context
2. **Predict** what user might enter next
3. **Auto-complete** based on patterns
4. **Validate** in real-time
5. **Detect** errors before submission

### Techniques

#### 1. Pattern Recognition

```javascript
// Learn user's patterns
const taskPatterns = {
  "morning": { priority: "high", project: "daily" },
  "shopping": { priority: "low", project: "personal" },
  "work": { priority: "high", project: "projects" }
};

// If user types "shopping", suggest low priority
const handleTaskInput = (value) => {
  setTaskName(value);
  
  // Find matching pattern
  for (const [keyword, pattern] of Object.entries(taskPatterns)) {
    if (value.toLowerCase().includes(keyword)) {
      // Auto-suggest
      setPriority(pattern.priority);
      setProject(pattern.project);
      break;
    }
  }
};
```

#### 2. Natural Language Processing (NLP)

```javascript
// Use NLP to extract info from text
/*
Input: "Buy milk urgently tomorrow"
Extract: 
  - Task: "Buy milk"
  - Priority: "high" (urgently)
  - Date: "tomorrow"
*/

import natural from 'natural';

const extractTaskInfo = (text) => {
  const tokenizer = new natural.WordTokenizer();
  const tokens = tokenizer.tokenize(text);
  
  const priority = tokens.some(t => 
    ["urgently", "asap", "urgent"].includes(t.toLowerCase())
  ) ? "high" : "low";
  
  return { taskName: text, priority };
};

// Use: const info = extractTaskInfo("Buy milk urgently");
```

#### 3. ML-Based Prediction (Using Backend)

```javascript
// Frontend
const suggestPriority = async (taskName) => {
  try {
    const response = await axiosInstance.post("/predict/priority", {
      taskName: taskName
    });
    return response.data.suggestedPriority;  // "high", "medium", "low"
  } catch (error) {
    return "medium";  // Default
  }
};

const handleTaskInput = async (value) => {
  setTaskName(value);
  
  if (value.length > 3) {
    const suggested = await suggestPriority(value);
    setSuggestedPriority(suggested);
  }
};
```

**Backend (Python with ML):**
```python
from sklearn.naive_bayes import MultinomialNB
from sklearn.feature_extraction.text import TfidfVectorizer
import pickle

# Train model (once)
# priority_model = trained model

@router.post("/predict/priority")
async def predict_priority(data: dict):
    task_name = data["taskName"]
    
    # Vectorize text
    vectorizer = TfidfVectorizer()
    X = vectorizer.fit_transform([task_name])
    
    # Predict
    prediction = priority_model.predict(X)[0]  # "high", "medium", "low"
    
    return {"suggestedPriority": prediction}
```

#### 4. Email/Contact Auto-Complete

```javascript
// When typing email, suggest from known contacts
const [emailSuggestions, setEmailSuggestions] = useState([]);

const handleEmailInput = async (value) => {
  setEmail(value);
  
  if (value.length > 2) {
    try {
      const response = await axiosInstance.get(`/search/users?q=${value}`);
      setEmailSuggestions(response.data.map(u => u.email));
    } catch (error) {
      console.error("Error:", error);
    }
  }
};

return (
  <Autocomplete
    freeSolo
    options={emailSuggestions}
    value={email}
    onInputChange={(e, value) => handleEmailInput(value)}
    onChange={(e, value) => setEmail(value)}
    renderInput={(params) => (
      <TextField {...params} label="Email" />
    )}
  />
);
```

---

## Advanced: Form Filling with Vision AI

### OCR (Optical Character Recognition)

Extract text from images (receipts, documents):

```javascript
import Tesseract from 'tesseract.js';

const handleReceiptPhoto = async (file) => {
  try {
    const result = await Tesseract.recognize(file);
    const text = result.data.text;
    
    // Extract receipt items
    // "Milk $3.50" → taskName: "Buy Milk", cost: 3.50
    
    setFormData(prev => ({
      ...prev,
      taskName: extractMainItem(text),
      amount: extractAmount(text)
    }));
  } catch (error) {
    console.error("OCR Error:", error);
  }
};

// Usage
<input 
  type="file"
  accept="image/*"
  onChange={(e) => handleReceiptPhoto(e.target.files[0])}
/>
```

### Voice Input → Auto-Fill

```javascript
// Convert speech to text, extract info, fill form
const startVoiceInput = async () => {
  const recognition = new (window.SpeechRecognition || 
                          window.webkitSpeechRecognition)();
  
  recognition.onresult = async (event) => {
    const text = event.results[0][0].transcript;
    // "buy milk urgently" → fill form automatically
    
    const info = extractTaskInfo(text);
    setFormData(info);
  };
  
  recognition.start();
};

return (
  <button onClick={startVoiceInput}>🎤 Speak Task</button>
);
```

---

## Implementation in Your Task App

### Add Smart Task Suggestions

**Create new file: src/components/SmartTaskForm.jsx**

```javascript
import React, { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance';

const SmartTaskForm = () => {
  const [taskName, setTaskName] = useState("");
  const [priority, setPriority] = useState("low");
  const [suggestedPriority, setSuggestedPriority] = useState(null);
  const [suggestions, setSuggestions] = useState([]);

  // Auto-suggest priority based on keywords
  const suggestPriorityByKeywords = (value) => {
    const urgentKeywords = ["urgent", "asap", "important", "critical"];
    const lowKeywords = ["maybe", "someday", "lazy"];
    
    if (urgentKeywords.some(k => value.toLowerCase().includes(k))) {
      return "high";
    }
    if (lowKeywords.some(k => value.toLowerCase().includes(k))) {
      return "low";
    }
    return "medium";
  };

  // Fetch similar tasks for suggestions
  const fetchSimilarTasks = async (value) => {
    if (value.length > 2) {
      try {
        const response = await axiosInstance.get("/get");
        const similar = response.data.filter(t => 
          t.title.toLowerCase().includes(value.toLowerCase())
        );
        setSuggestions(similar);
      } catch (error) {
        console.error("Error:", error);
      }
    }
  };

  const handleTaskNameChange = (value) => {
    setTaskName(value);
    
    // Suggest priority
    const suggested = suggestPriorityByKeywords(value);
    setSuggestedPriority(suggested);
    
    // Fetch similar tasks
    fetchSimilarTasks(value);
  };

  const useSuggestion = (task) => {
    setTaskName(task.title);
    setPriority(task.priority);
    setSuggestions([]);
  };

  const applySuggestedPriority = () => {
    if (suggestedPriority) {
      setPriority(suggestedPriority);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await axiosInstance.post("/add", {
        taskName,
        priority
      });
      
      setTaskName("");
      setPriority("low");
      setSuggestedPriority(null);
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Task Name:</label>
        <input
          type="text"
          value={taskName}
          onChange={(e) => handleTaskNameChange(e.target.value)}
          placeholder="What needs to be done?"
        />
        
        {/* Show suggestions */}
        {suggestions.length > 0 && (
          <div className="suggestions">
            <h4>Similar tasks:</h4>
            {suggestions.slice(0, 3).map(task => (
              <div key={task._id}>
                <span>{task.title}</span>
                <button 
                  type="button"
                  onClick={() => useSuggestion(task)}
                >
                  Use this
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label>Priority:</label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        
        {/* Show AI suggestion */}
        {suggestedPriority && suggestedPriority !== priority && (
          <button 
            type="button"
            onClick={applySuggestedPriority}
          >
            💡 Suggest: {suggestedPriority}
          </button>
        )}
      </div>

      <button type="submit">Add Task</button>
    </form>
  );
};

export default SmartTaskForm;
```

---

## Comparison: Regular vs Smart Forms

| Aspect | Regular Form | Smart Form | AI Form |
|--------|--------------|-----------|---------|
| **Auto-fill** | Manual input | User data | AI prediction |
| **Suggestions** | None | From history | From ML model |
| **Validation** | On submit | Real-time | Real-time |
| **User Experience** | Basic | Good | Excellent |
| **Implementation** | Simple | Medium | Complex |
| **Data Requirements** | None | DB history | Training data |

---

## Best Practices

1. **Always let user confirm** AI suggestions
2. **Show why** the form filled a field
3. **Allow edits** after auto-fill
4. **Respect privacy** - don't share data without consent
5. **Cache results** - reduce API calls
6. **Handle errors** gracefully
7. **Provide fallback** if AI fails

---

## Tools & Libraries

- **Autocomplete:** Material-UI Autocomplete
- **AutoComplete.js:** Autocomplete library
- **Tesseract.js:** OCR (text from images)
- **TensorFlow.js:** ML in browser
- **Hugging Face:** Pre-trained NLP models
- **Spacy:** NLP library (Python backend)
- **BERT:** Advanced NLP transformer
