let allComplaints = [];

async function loadAdminComplaints() {
  try {
    const res = await fetch("/complaints");
    if (!res.ok) throw new Error("Failed to fetch complaints");
    
    allComplaints = await res.json();
    populateCategoryFilter();
    updateStats();
    displayAdminComplaints(allComplaints);
  } catch (error) {
    console.error("Error loading complaints:", error);
    document.getElementById("adminComplaintsList").innerHTML = 
      "<p style='color: red;'>Error loading complaints. Please refresh the page.</p>";
  }
}

function populateCategoryFilter() {
  const categories = [...new Set(allComplaints.map(c => c.category).filter(Boolean))];
  const categoryFilter = document.getElementById("categoryFilter");
  // Clear existing options and add default
  categoryFilter.innerHTML = "";
  const defaultOpt = document.createElement("option");
  defaultOpt.value = "";
  defaultOpt.textContent = "All Categories";
  categoryFilter.appendChild(defaultOpt);

  categories.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });
}

function updateStats() {
  const total = allComplaints.length;
  const pending = allComplaints.filter(c => c.status === "Pending").length;
  const resolved = allComplaints.filter(c => c.status === "Resolved").length;
  const rejected = allComplaints.filter(c => c.status === "Rejected").length;
  
  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-pending").textContent = pending;
  document.getElementById("stat-resolved").textContent = resolved;
  document.getElementById("stat-rejected").textContent = rejected;
}

function displayAdminComplaints(complaints) {
  const container = document.getElementById("adminComplaintsList");
  
  if (complaints.length === 0) {
    container.innerHTML = "<p style='text-align: center; padding: 20px; color: #666;'>No complaints found</p>";
    return;
  }
  
  container.innerHTML = complaints.map(complaint => `
    <div class="complaint-card">
      <div class="card-header">
        <h3>#${complaint.id} – ${complaint.subject}</h3>
        <span class="status ${getStatusClass(complaint.status)}" id="status-${complaint.id}">
          ${complaint.status}
        </span>
      </div>

      <p class="desc">${complaint.description}</p>

      <p><b>Category:</b> ${complaint.category}</p>
      <p><b>Location:</b> ${complaint.location}</p>
      <p><b>Date:</b> ${complaint.date}</p>

      <div class="actions">
        <select onchange="updateStatus(${complaint.id}, this.value)">
          <option value="">Update Status</option>
          <option value="Pending">Pending</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
        </select>

        <button class="btn danger" onclick="deleteComplaint(${complaint.id})">Delete</button>
      </div>
    </div>
  `).join("");
}

function getStatusClass(status) {
  const statusMap = {
    "Pending": "pending",
    "Resolved": "resolved",
    "Rejected": "rejected"
  };
  return statusMap[status] || "pending";
}

async function updateStatus(complaintId, newStatus) {
  if (!newStatus) return;
  
  try {
    const res = await fetch(`/complaints/${complaintId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus })
    });

    if (!res.ok) throw new Error("Failed to update status");
    
    const complaint = allComplaints.find(c => c.id === complaintId);
    if (complaint) {
      complaint.status = newStatus;
      displayAdminComplaints(getFilteredComplaints());
      updateStats();
      
      const statusElement = document.getElementById(`status-${complaintId}`);
      if (statusElement) {
        statusElement.textContent = newStatus;
        statusElement.className = `status ${getStatusClass(newStatus)}`;
      }
    }
  } catch (error) {
    console.error("Error updating status:", error);
    alert("Error updating status. Please try again.");
  }
}

async function deleteComplaint(complaintId) {
  if (!confirm("Are you sure you want to delete this complaint?")) return;
  
  try {
    const res = await fetch(`/complaints/${complaintId}`, {
      method: "DELETE"
    });

    if (!res.ok) throw new Error("Failed to delete complaint");
    
    allComplaints = allComplaints.filter(c => c.id !== complaintId);
    displayAdminComplaints(getFilteredComplaints());
    updateStats();
    alert("✓ Complaint deleted successfully");
  } catch (error) {
    console.error("Error deleting complaint:", error);
    alert("Error deleting complaint. Please try again.");
  }
}

function filterComplaints() {
  const filtered = getFilteredComplaints();
  displayAdminComplaints(filtered);
}

function getFilteredComplaints() {
  const statusFilter = document.getElementById("statusFilter").value;
  const categoryFilter = document.getElementById("categoryFilter").value;
  
  // Compare case-insensitively and handle missing fields
  const sf = statusFilter.trim().toLowerCase();
  const cf = categoryFilter.trim().toLowerCase();

  return allComplaints.filter(complaint => {
    const cStatus = (complaint.status || "").toString().trim().toLowerCase();
    const cCategory = (complaint.category || "").toString().trim().toLowerCase();

    const matchStatus = !sf || cStatus === sf;
    const matchCategory = !cf || cCategory === cf;
    return matchStatus && matchCategory;
  });
}

