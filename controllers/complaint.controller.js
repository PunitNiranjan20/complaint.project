let complaints = [];

const getComplaints = (req, res) => {
  res.json(complaints);
};

const postComplaints = (req, res) => {
  const { category, subject, description, location } = req.body;

  if (!category || !subject || !description || !location) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const d = new Date();
  const date = `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1
  ).padStart(2, "0")}/${d.getFullYear()}`;

  const complaint = {
    id: Date.now(),
    category,
    subject,
    description,
    location,
    status: "Pending",
    date,
  };

  complaints.push(complaint);
  res.status(201).json(complaint);
};

const putComplaints = (req, res) => {
  const id = Number(req.params.id);
  const complaintIndex = complaints.findIndex((u) => u.id == id);

  if (complaintIndex === -1) {
    return res.status(404).json({ error: "Complaint not found" });
  }

  complaints[complaintIndex] = {
    ...complaints[complaintIndex],
    ...req.body,
  };

  res.status(200).json(complaints[complaintIndex]);
};

const deleteComplaints = (req, res) => {
  const id = Number(req.params.id);
  
  complaints = complaints.filter(u=>u.id != id);
  res.status(200).json({ message: "Complaint deleted successfully" });
};

export default { getComplaints, postComplaints, putComplaints, deleteComplaints };