import React, {useState, useEffect} from 'react'
import axiosInstance from "./axiosInstance.js"


const ApprovalForm = () => {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("user");
    const [message, setMessage] = useState("");
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    useEffect(()=>{
       const fetchUser = async () => {
        try {
            const res = await axiosInstance.get("/approval/get")
            setName(res.data?.name || "");
            setEmail(res.data?.email || "");
            setRole(res.data?.role || "user");
            setMessage(res.data?.message || "");
            // setImagePreview(res.data?.image);

        } catch (error) {
            console.log("Error loading user data", error);
            
        }
       }
       fetchUser()
    },[])

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!image) {
  alert("Please upload an image");
  return;
}

        const formdata = new FormData(); // Create FormData object for file upload
        formdata.append("name", name);
        formdata.append("email", email);
        formdata.append("role", role);
        formdata.append("message", message);
        formdata.append("image", image);
        try {
            const response = await axiosInstance.post("/approval/create", formdata, {
                headers: {
                    "Content-Type": "multipart/form-data" // Set content type for file upload
                }
            });

            alert("Approval request submitted successfully!");
            // Clear form fields after submission
            setName("");
            setEmail("");
            setRole("user");
            setMessage("");
            setImage(null);
            setImagePreview(null);

        } catch (error) {
            console.error("Error submitting approval request:", error);
        }

    }

    // Adv react practice: Clean up object URL to prevent memory leaks
useEffect(() => {
  return () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
  };
}, [imagePreview]);

  return (
  <div className="p-6 bg-white rounded shadow max-w-lg">
    <h2 className="text-xl font-bold mb-4">Approval Request</h2>

    <form onSubmit={handleSubmit} className="flex flex-col gap-4">

      <input
        type="text"
        placeholder="Name"
        value={name}
        disabled
        className="border p-2 rounded"
      />

      <input
        type="email"
        placeholder="Email"
        value={email}
        disabled
        className="border p-2 rounded"
      />

      <textarea
        placeholder="Message"
        value={message}
        onChange={(e)=>setMessage(e.target.value)}
        className="border p-2 rounded"
      />

      <input
  type="file"
  accept="image/*"
  onChange={(e) => {
    const file = e.target.files[0];
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }}
/>

      {imagePreview && (
  <img src={imagePreview} alt="Uploaded" className="w-32 rounded" />
)}

      <button
        type="submit"
        className="bg-blue-500 text-white p-2 rounded"
      >
        Submit Approval
      </button>

    </form>
  </div>
);
}

export default ApprovalForm     