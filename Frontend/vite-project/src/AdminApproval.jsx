import { useEffect, useState } from "react"
import axiosInstance from "./axiosInstance"

const AdminApprovals = () => {

  const [approvals, setApprovals] = useState([])

  useEffect(() => {
    const fetchApprovals = async () => {
      try {
        const res = await axiosInstance.get("/approval/all")
        setApprovals(res.data)
      } catch (err) {
        console.log("Error loading approvals", err)
      }
    }

    fetchApprovals()
  }, [])

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Approval Requests</h2>

      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th>Name</th>
            <th>Email</th>
            <th>Message</th>
            <th>Image</th>
          </tr>
        </thead>

        <tbody>
          {approvals.map((a) => (
            <tr key={a.id} className="border">
              <td>{a.name}</td>
              <td>{a.email}</td>
              <td>{a.message}</td>
              <td>
                <img
                  src={`http://127.0.0.1:8000/${a.image}`}
                  className="w-20"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  )
}

export default AdminApprovals