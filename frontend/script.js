function switchTab(tabName) {

  const tabs = document.querySelectorAll(".tab-content");
  tabs.forEach(tab => tab.classList.remove("active"));
  
  const buttons = document.querySelectorAll(".tab-btn");
  buttons.forEach(btn => btn.classList.remove("active"));
  
  document.getElementById(tabName).classList.add("active");
  
  event.currentTarget.classList.add("active");
  
  if (tabName === "admin") {
    loadAdminComplaints();
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const res = await fetch("/complaints");
  const complaints = await res.json();
  complaints.forEach(complaint => {
    addComplaintToUI(complaint);
  });
});

const complaintForm = document.getElementById("complaintForm");
if (complaintForm) {
  complaintForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      category: document.getElementById("category").value,
      location: document.getElementById("location").value,
      subject: document.getElementById("subject").value,
      description: document.getElementById("description").value
    };

    try {
      const res = await fetch("/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const result = await res.json();
      addComplaintToUI(result);

      e.target.reset();
      alert("✓ Complaint submitted successfully!");
    } catch (error) {
      console.error("Error submitting complaint:", error);
      alert("Error submitting complaint. Please try again.");
    }
  });
}

function addComplaintToUI(c) {
  const div = document.createElement("div");

  div.innerHTML = `
    <div class="complaint-card">
      <div class="card-header">
        <h3>${c.subject}</h3>
        <span class="status pending">${c.status}</span>
      </div>

      <div class="meta">
        <span><b>Category:</b> ${c.category}</span>
      </div>

      <p class="description">${c.description}</p>

      <div class="footer">
        <span><b>Location:</b> ${c.location}</span>
        <span class="date">${c.date}</span>
      </div>
    </div>
  `;

  document.getElementById("complaintList").prepend(div);
}
