# Form Auto-Population & Database Saving Guide

This document explains the general pattern for building any feature in the app that: 1) shows a form, 2) can auto-populate fields from various sources, and 3) saves the result to the database. The same steps work for tasks, projects, approvals, settings, etc.

---

## 🧩 Overview

1. **Frontend form** collects user input using React state.  
2. **Auto-population** fills fields automatically from previous data, URL params, user profile, or AI/ML logic.  
3. When user submits, form data is converted to JSON and sent to the backend using `axiosInstance`.  
4. **Backend** (FastAPI) receives JSON, validates with Pydantic, and transforms into a MongoDB document.  
5. Document is inserted/updated in MongoDB.  
6. Backend returns JSON response which React receives, updates state, and re-renders the UI.

The diagram below shows the end‑to‑end flow:

```mermaid
flowchart TD
    A[User fills form] --> B[React state (JS object)]
    B --> C[auto-populate logic]
    C --> D[axiosInstance.post] --> E[JSON payload]
    E --> F[FastAPI endpoint]
    F --> G[Pydantic validation] --> H[Python object]
    H --> I[transform for DB] --> J[MongoDB document]
    J --> K[insert/update DB] --> L[insert result]
    L --> M[response JSON] --> N[HTTP response]
    N --> O[axios auto-parse] --> P[JS object]
    P --> Q[React state update] --> R[UI refresh]
```

---

## 📦 Frontend Template

Use this pattern for any new form component:

```jsx
// src/components/MyFeatureForm.jsx
import React, { useState, useEffect } from "react";
import axiosInstance from "../axiosInstance";

const MyFeatureForm = ({ existingId }) => {
  // state for each field
  const [field1, setField1] = useState("");
  const [field2, setField2] = useState("default");

  // auto-populate sources
  useEffect(() => {
    // 1. URL params, props, or context
    if (existingId) {
      // load existing record for edit
      axiosInstance.get(`/myfeature/${existingId}`)
        .then(r => {
          setField1(r.data.field1);
          setField2(r.data.field2);
        });
    }

    // 2. localStorage / last values
    const last = JSON.parse(localStorage.getItem("lastMyFeature"));
    if (last) {
      setField1(last.field1);
      setField2(last.field2);
    }

    // 3. user profile
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setField1(user.name);          // example
    }

    // 4. AI/ML suggestion (optional)
    // fetch(`/predict`).then(...) etc.
  }, [existingId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = { field1, field2 };

    // save last values for auto-fill
    localStorage.setItem("lastMyFeature", JSON.stringify(payload));

    try {
      const res = existingId
        ? await axiosInstance.patch(`/myfeature/${existingId}`, payload)
        : await axiosInstance.post("/myfeature", payload);

      // update client state or navigate
      console.log("saved", res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={field1} onChange={e => setField1(e.target.value)} />
      <select value={field2} onChange={e => setField2(e.target.value)}>
        <option value="default">Default</option>
      </select>
      <button type="submit">Save</button>
    </form>
  );
};

export default MyFeatureForm;
```

### ✅ Key Points

- `axiosInstance` automatically includes JWT and parses JSON.
- Store "last" values in `localStorage` if you want to pre-fill next time.
- Use `useEffect` to fetch existing record when editing.
- Apply auto-population logic (URL, profile, AI) in the same `useEffect`.

---

## 🛠️ Backend Template

Add a router and Pydantic schemas for the new feature:

```python
# app/schemas.py
class MyFeatureCreate(BaseModel):
    field1: str
    field2: Optional[str] = "default"

class MyFeatureShow(BaseModel):
    id: str
    field1: str
    field2: str
    createdAt: datetime

# routers/myfeature.py
from fastapi import APIRouter, Depends, HTTPException
from ..schemas import MyFeatureCreate, MyFeatureShow
from ..db import db_collection  # replace with actual collection
from bson import ObjectId
from datetime import datetime
from ..oauth import get_current_user

router = APIRouter(prefix="/myfeature", tags=["MyFeature"])

@router.post("", response_model=MyFeatureShow)
async def create_feature(data: MyFeatureCreate, current_user=Depends(get_current_user)):
    doc = data.dict()
    doc.update({
        "user_id": str(current_user.id),
        "createdAt": datetime.utcnow()
    })
    result = await db_collection.insert_one(doc)
    doc["id"] = str(result.inserted_id)
    return doc

@router.patch("/{id}", response_model=MyFeatureShow)
async def update_feature(id: str, data: MyFeatureCreate, current_user=Depends(get_current_user)):
    update = {"$set": data.dict(explicit=True)}
    result = await db_collection.find_one_and_update(
        {"_id": ObjectId(id), "user_id": str(current_user.id)},
        update,
        return_document=ReturnDocument.AFTER
    )
    if not result:
        raise HTTPException(status_code=404, detail="Not found")
    result["id"] = str(result["_id"])
    del result["_id"]
    return result

@router.get("/{id}", response_model=MyFeatureShow)
async def get_feature(id: str, current_user=Depends(get_current_user)):
    result = await db_collection.find_one({"_id": ObjectId(id), "user_id": str(current_user.id)})
    if not result:
        raise HTTPException(status_code=404, detail="Not found")
    result["id"] = str(result["_id"])
    del result["_id"]
    return result
```

### 🔑 Notes

- Validate incoming JSON automatically via Pydantic models.
- Always check `user_id` against `current_user.id` for data ownership.
- Convert `ObjectId` to string before sending to frontend.

---

## 🏁 Summary

To implement auto-populate + database save for any feature:

1. **Design your front-end form** with state and `useEffect` for auto-fill.  
2. **Use axiosInstance** to send/receive JSON.  
3. **Create corresponding Pydantic schemas** and router endpoints.  
4. **Validate, transform and store** the incoming JSON to MongoDB.  
5. **Return JSON response** and update React state.  

Once you learn this pattern, you can apply it to tasks, projects, approvals, settings, profile data, etc.  
Every new form follows the *same recipe* — adjust field names and collection names, and the rest is boilerplate.

Happy building! 🚀
