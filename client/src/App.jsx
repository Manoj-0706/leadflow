import { useState, useEffect } from "react";
import axios from "axios";
import Login from "./Login";

export default function App() {
  const token = localStorage.getItem("token");

  if (!token) return <Login />;

  const API = "hhttps://leadflow-backend-490g.onrender.com";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("New");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [leads, setLeads] = useState([]);

  // GET LEADS
  const getLeads = async () => {
    const res = await axios.get(`${API}/leads`, {
      headers: { Authorization: token }
    });
    setLeads(res.data);
  };

  useEffect(() => {
    getLeads();
  }, []);

  // ADD
  const addLead = async () => {
    if (!name || !email) return alert("Enter all fields");

    await axios.post(
      `${API}/add`,
      { name, email, status },
      { headers: { Authorization: token } }
    );

    setName("");
    setEmail("");
    setStatus("New");

    getLeads();
  };

  // DELETE
  const deleteLead = async (id) => {
    await axios.delete(`${API}/delete/${id}`, {
      headers: { Authorization: token }
    });
    getLeads();
  };

  // FILTER
  const filteredLeads = leads
    .filter((l) => l.name.toLowerCase().includes(search.toLowerCase()))
    .filter((l) => (filter === "All" ? true : l.status === filter));

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🚀 LeadFlow</h1>

      {/* SEARCH */}
      <input
        style={styles.input}
        placeholder="Search..."
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* FILTER */}
      <select style={styles.input} onChange={(e) => setFilter(e.target.value)}>
        <option>All</option>
        <option>New</option>
        <option>Contacted</option>
        <option>Converted</option>
      </select>

      {/* FORM */}
      <div style={styles.card}>
        <input
          style={styles.input}
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          style={styles.input}
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <select
          style={styles.input}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option>New</option>
          <option>Contacted</option>
          <option>Converted</option>
        </select>

        <button style={styles.button} onClick={addLead}>
          + Add Lead
        </button>
      </div>

      {/* LEADS */}
      <div>
        {filteredLeads.map((lead) => (
          <div key={lead._id} style={styles.lead}>
            <div>
              <h3>{lead.name}</h3>
              <p>{lead.email}</p>
              <span style={styles.status}>{lead.status}</span>
            </div>

            <button
              style={styles.delete}
              onClick={() => deleteLead(lead._id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {/* FOOTER */}
      <p style={styles.footer}>🚀 Created by R. Manoj</p>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "400px",
    margin: "auto",
    padding: "15px",
    background: "#0f172a",
    minHeight: "100vh",
    color: "white"
  },
  title: {
    textAlign: "center",
    marginBottom: "20px"
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "10px",
    borderRadius: "8px",
    border: "none"
  },
  card: {
    background: "#1e293b",
    padding: "15px",
    borderRadius: "12px",
    marginBottom: "15px"
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px"
  },
  lead: {
    background: "#1e293b",
    padding: "12px",
    borderRadius: "10px",
    marginBottom: "10px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  delete: {
    background: "red",
    border: "none",
    padding: "8px",
    borderRadius: "6px",
    color: "white"
  },
  status: {
    background: "#22c55e",
    padding: "3px 8px",
    borderRadius: "5px",
    fontSize: "12px"
  },
  footer: {
    textAlign: "center",
    marginTop: "20px",
    opacity: 0.6
  }
};