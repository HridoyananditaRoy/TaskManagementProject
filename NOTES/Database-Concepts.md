# Database Concepts in Depth

## MongoDB Basics

### What is MongoDB?
MongoDB is a NoSQL (document) database that stores data as JSON-like objects instead of tables.

### SQL vs MongoDB
| SQL | MongoDB |
|-----|---------|
| Database | Database |
| Table | Collection |
| Row | Document |
| Column | Field |
| Primary Key | _id |
| Foreign Key | Reference/Embedding |
| JOIN | Lookup/Embedding |

### Collections in This App
```
task_management (database)
├── users_db (collection)
├── tasks_db (collection)
├── projects_db (collection)
└── approvals_db (collection)
```

---

## Documents

### Document Structure
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439011"),
  title: "Buy groceries",
  priority: "high",
  completed: false,
  createdAt: ISODate("2026-03-08T10:30:00Z")
}
```

**Key Points:**
- `_id` is auto-generated unique identifier
- Fields are flexible (add/remove as needed)
- Supports nested objects and arrays
- Data types: String, Number, Boolean, Date, Array, Object, null

### Document Example: User
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439011"),
  name: "John Doe",
  email: "john@example.com",
  password: "$argon2id$v=19$m=65540,t=3,p=4$...",  // Hashed
  role: "admin",
  isApproved: true,
  createdAt: ISODate("2026-03-08T08:00:00Z")
}
```

### Document Example: Task
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439012"),
  title: "Complete project",
  priority: "high",
  completed: false,
  user_id: "507f1f77bcf86cd799439011",  // Reference to user
  project_id: ObjectId("507f1f77bcf86cd799439013"),  // Optional
  createdAt: ISODate("2026-03-08T09:30:00Z")
}
```

---

## Relationships

### 1. One-to-Many: Embedding (Denormalization)
User has many tasks stored inside user document:
```javascript
// users_db
{
  _id: ObjectId(...),
  name: "John",
  tasks: [
    { title: "Task 1", completed: false },
    { title: "Task 2", completed: true }
  ]
}
```

**Pros:** Single document read, no JOIN needed  
**Cons:** Duplication, harder to update task

### 2. One-to-Many: Referencing (Normalization)
User has many tasks via reference:
```javascript
// users_db
{
  _id: ObjectId("111"),
  name: "John"
}

// tasks_db
{
  _id: ObjectId("222"),
  title: "Task 1",
  user_id: ObjectId("111")  // Reference
}
```

**Pros:** No duplication, easier to update  
**Cons:** Need to fetch from two collections

**This app uses referencing.**

### 3. Many-to-Many: Through Collection
Project has many users, User has many projects:
```javascript
// projects_db
{
  _id: ObjectId("111"),
  title: "Website",
  owner_id: ObjectId("222")
}

// tasks_db
{
  _id: ObjectId("333"),
  title: "Task",
  project_id: ObjectId("111"),
  user_id: ObjectId("222")
}
```

---

## Queries

### Find Operators

#### Equality
```python
await tasks_db.find_one({"title": "Buy milk"})
await tasks_db.find({"completed": True}).to_list(None)
```

#### Comparison
```python
# $eq: Equal to
{"priority": {"$eq": "high"}}

# $ne: Not equal to
{"priority": {"$ne": "low"}}

# $gt: Greater than
{"createdAt": {"$gt": datetime(2026, 3, 1)}}

# $gte: Greater than or equal
{"createdAt": {"$gte": datetime(2026, 3, 1)}}

# $lt: Less than
{"priority": {"$lt": 50}}

# $lte: Less than or equal
{"priority": {"$lte": 50}}

# $in: In array
{"priority": {"$in": ["high", "medium"]}}

# $nin: Not in array
{"priority": {"$nin": ["low"]}}
```

#### Logical
```python
# $and: All conditions must be true
{"$and": [{"completed": True}, {"priority": "high"}]}

# $or: At least one must be true
{"$or": [{"priority": "high"}, {"completed": False}]}

# $not: Negate condition
{"priority": {"$not": {"$eq": "low"}}}

# $nor: None must be true
{"$nor": [{"completed": True}, {"priority": "low"}]}
```

#### Array
```python
# $all: Array contains all
{"tags": {"$all": ["python", "javascript"]}}

# $elemMatch: Array element matches
{"tasks": {"$elemMatch": {"completed": True}}}

# $size: Array size equals
{"tags": {"$size": 3}}
```

#### Field Existence
```python
# $exists: Field exists
{"project_id": {"$exists": True}}
{"project_id": {"$exists": False}}
```

### Query Examples
```python
# User's completed tasks
await tasks_db.find({
    "user_id": user_id,
    "completed": True
}).to_list(None)

# High priority tasks created this month
await tasks_db.find({
    "priority": "high",
    "createdAt": {
        "$gte": datetime(2026, 3, 1),
        "$lt": datetime(2026, 4, 1)
    }
}).to_list(None)

# Projects owned by admin or created recently
await projects_db.find({
    "$or": [
        {"owner_id": ObjectId(admin_id)},
        {"createdAt": {"$gte": datetime(2026, 3, 1)}}
    ]
}).to_list(None)
```

---

## CRUD Operations in Detail

### CREATE: Insert

**Insert One:**
```python
user_doc = {
    "name": "John",
    "email": "john@example.com",
    "password": hashed_password,
    "role": "user",
    "isApproved": False,
    "createdAt": datetime.utcnow()
}
result = await users_db.insert_one(user_doc)
# result.inserted_id = ObjectId of new document
```

**Insert Many:**
```python
docs = [
    {"name": "John", ...},
    {"name": "Jane", ...}
]
result = await users_db.insert_many(docs)
# result.inserted_ids = [ObjectIds]
```

### READ: Find

**Find One:**
```python
# Return first match or None
user = await users_db.find_one({"email": email})

# Specific fields
user = await users_db.find_one(
    {"email": email},
    {"password": 0}  # Exclude password
)
```

**Find Many:**
```python
# Return cursor
cursor = tasks_db.find({"completed": False})

# Convert to list
tasks = await cursor.to_list(None)  # All
tasks = await cursor.to_list(100)   # First 100

# Shorthand
tasks = await tasks_db.find({}).to_list(None)
```

**Count:**
```python
total = await tasks_db.count_documents({})
completed = await tasks_db.count_documents({"completed": True})
```

**Aggregation:**
```python
# Group and count
pipeline = [
    {"$group": {"_id": "$priority", "count": {"$sum": 1}}}
]
results = await tasks_db.aggregate(pipeline).to_list(None)
# Returns: [{"_id": "high", "count": 5}, {"_id": "low", "count": 3}]
```

### UPDATE

**Update One Field:**
```python
# $set: Set field value
result = await tasks_db.find_one_and_update(
    {"_id": ObjectId(id)},
    {"$set": {"completed": True}},
    return_document=ReturnDocument.AFTER
)
```

**Update Multiple Fields:**
```python
result = await tasks_db.find_one_and_update(
    {"_id": ObjectId(id)},
    {
        "$set": {
            "title": "New title",
            "priority": "high",
            "completed": True
        }
    },
    return_document=ReturnDocument.AFTER
)
```

**Increment:**
```python
# $inc: Increment field
await tasks_db.find_one_and_update(
    {"_id": ObjectId(id)},
    {"$inc": {"attempt_count": 1}}
)
```

**Push to Array:**
```python
# $push: Add to array
await users_db.find_one_and_update(
    {"_id": ObjectId(user_id)},
    {"$push": {"task_ids": ObjectId(task_id)}}
)
```

**Remove from Array:**
```python
# $pull: Remove from array
await users_db.find_one_and_update(
    {"_id": ObjectId(user_id)},
    {"$pull": {"task_ids": ObjectId(task_id)}}
)
```

**Replace Entire Document:**
```python
new_document = {
    "title": "Completely new task",
    "priority": "high",
    # Other fields
}
result = await tasks_db.replace_one(
    {"_id": ObjectId(id)},
    new_document
)
```

### DELETE

**Delete One:**
```python
result = await tasks_db.find_one_and_delete(
    {"_id": ObjectId(id)}
)
# Returns deleted document
```

**Delete Many:**
```python
result = await tasks_db.delete_many({"completed": True})
# result.deleted_count = number deleted
```

---

## Indexes

### What are Indexes?
Data structures that speed up database queries (like book index).

### Types of Indexes

**Single Field:**
```python
await users_db.create_index("email")  # Speed up email lookups
```

**Compound (Multiple Fields):**
```python
await tasks_db.create_index([("user_id", 1), ("completed", -1)])
# 1 = ascending, -1 = descending
```

**Unique Index:**
```python
await users_db.create_index("email", unique=True)
# No two documents can have same email
```

**TTL (Time to Live):**
```python
await sessions_db.create_index("createdAt", expireAfterSeconds=3600)
# Auto-delete after 1 hour
```

### Index Best Practices
1. Index frequently queried fields
2. Index fields used in filters
3. Don't index everything (storage/write overhead)
4. Compound indexes: order matters

### Check Indexes
```python
# List all indexes
indexes = await users_db.list_indexes().to_list(None)
```

---

## Transactions

Ensure multiple operations succeed together or fail together.

```python
async with await client.start_session() as session:
    async with session.start_transaction():
        # Operation 1
        await tasks_db.insert_one(task_doc, session=session)
        
        # Operation 2
        await users_db.update_one(
            {"_id": user_id},
            {"$inc": {"task_count": 1}},
            session=session
        )
        
        # If any fails, all rollback
```

---

## Data Validation in MongoDB

Unlike relational databases, MongoDB doesn't enforce schema by default.

### Schema Validation (MongoDB 3.6+)
```python
await db.create_collection(
    "tasks",
    validator={
        "$jsonSchema": {
            "bsonType": "object",
            "required": ["title", "user_id"],
            "properties": {
                "title": {"bsonType": "string"},
                "priority": {
                    "enum": ["low", "medium", "high"]
                },
                "completed": {"bsonType": "bool"},
                "createdAt": {"bsonType": "date"}
            }
        }
    }
)
```

**But this app uses Pydantic for validation instead** (better for our use case).

---

## Backup & Recovery

### Backup (mongodump)
```bash
mongodump --db task_management --out ./backup/
```

### Restore (mongorestore)
```bash
mongorestore --db task_management ./backup/task_management/
```

---

## Common Pitfalls

### 1. ObjectId Serialization
**Problem:** ObjectId can't be converted to JSON  
**Solution:** Convert to string before sending to frontend
```python
task["_id"] = str(task["_id"])
```

### 2. Async/Await Mistakes
```python
# WRONG: Forgetting await
tasks = tasks_db.find({})  # Returns cursor, not data

# CORRECT: Use await
tasks = await tasks_db.find({}).to_list(None)
```

### 3. Data Duplication
**Problem:** Storing same data in multiple places  
**Solution:** Use referencing and normalize data

### 4. N+1 Query Problem
```python
# BAD: Loop with queries
users = await users_db.find({}).to_list(None)
for user in users:
    tasks = await tasks_db.find({"user_id": user["_id"]}).to_list(None)
    # N queries!

# GOOD: Use aggregation
pipeline = [
    {
        "$lookup": {
            "from": "tasks_db",
            "localField": "_id",
            "foreignField": "user_id",
            "as": "tasks"
        }
    }
]
results = await users_db.aggregate(pipeline).to_list(None)
```

---

## Performance Tips

1. **Index frequently queried fields:** Speeds up searches significantly
2. **Use projections:** Only fetch needed fields
3. **Limit results:** Don't fetch millions of documents
4. **Use conn pooling:** Reuse database connections
5. **Denormalize carefully:** Sometimes embed data for faster reads
6. **Monitor slow queries:** Log queries taking >100ms

