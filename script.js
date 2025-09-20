// ================================
// Firebase Imports
// ================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

// ================================
// Firebase Configuration
// ================================
const firebaseConfig = {
  apiKey: "AIzaSyCQS15CdCQ5Jce6zv8LXTgdXdmP2CGeBZU",
  authDomain: "relief-connect-e3b6e.firebaseapp.com",
  databaseURL: "https://relief-connect-e3b6e-default-rtdb.asia-southeast1.firebasedatabase.app/", 
  projectId: "relief-connect-e3b6e",
  storageBucket: "relief-connect-e3b6e.appspot.com",
  messagingSenderId: "590062583362",
  appId: "1:590062583362:web:5f6b7627862ebca36db7db",
  measurementId: "G-2QHBZ69WN3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ================================
// UI Enhancements (from your old script)
// ================================
document.addEventListener("DOMContentLoaded", function () {
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  // Mobile menu
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const nav = document.querySelector(".nav");
  if (mobileMenuBtn && nav) {
    mobileMenuBtn.addEventListener("click", function () {
      nav.classList.toggle("mobile-open");
    });
  }

  // Smooth scrolling
  const navLinks = document.querySelectorAll('a[href^="#"]');
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        const headerHeight = document.querySelector(".header").offsetHeight;
        const targetPosition = targetElement.offsetTop - headerHeight;
        window.scrollTo({ top: targetPosition, behavior: "smooth" });
      }
    });
  });

  // Ripple effect
  const buttons = document.querySelectorAll(".btn");
  buttons.forEach((button) => {
    button.addEventListener("click", function (e) {
      const ripple = document.createElement("span");
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = x + "px";
      ripple.style.top = y + "px";
      ripple.classList.add("ripple");
      this.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  // Intersection animations
  const observerOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  const animatedElements = document.querySelectorAll(".feature-item, .step, .feature-card");
  animatedElements.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    observer.observe(el);
  });
});

// ================================
// Victim Form → Save to Firebase
// ================================
document.addEventListener("DOMContentLoaded", function () {
  const victimForm = document.getElementById("victimForm");
  if (victimForm) {
    victimForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const uniqueId = "REQ-" + Date.now() + "-" + Math.floor(Math.random() * 10000);

      const request = {
        id: uniqueId,
        name: document.getElementById("name").value,
        location: document.getElementById("location").value,
        contact: document.getElementById("contact").value,
        email: document.getElementById("email").value,
        personsToRescue: document.getElementById("personsToRescue").value,
        need: document.querySelector('input[name="need"]:checked')?.value || "",
        priority: document.querySelector('input[name="priority"]:checked')?.value || "Low",
        language: document.querySelector('input[name="language"]:checked')?.value || ""
      };

      // ✅ Save to Firebase Realtime Database
      set(ref(db, "victimRequests/" + uniqueId), request)
        .then(() => {
          alert("Request submitted successfully!");
          victimForm.reset();
        })
        .catch((error) => {
          console.error("Error saving request:", error);
          alert("Failed to submit request. Try again.");
        });
    });
  }
});

// ================================
// Volunteer Dashboard → Load from Firebase
// ================================
document.addEventListener("DOMContentLoaded", function () {
  const dashboard = document.getElementById("dashboard");
  if (dashboard) {
    const requestsRef = ref(db, "victimRequests");

    function renderRequests(requests, filter = "All") {
      dashboard.innerHTML = "";
      requests
        .filter((req) => filter === "All" || req.priority === filter)
        .forEach((req) => {
          const card = document.createElement("div");
          card.className = `request-card priority-${req.priority}`;
          card.innerHTML = `
            <h3>ID: ${req.id}</h3>
            <h3>${req.name} <span class="priority-badge">${req.priority}</span></h3>
            <p><strong>Location:</strong> ${req.location}</p>
            <p><strong>Contact:</strong> ${req.contact || "N/A"}</p>
            <p><strong>Email:</strong> ${req.email || "N/A"}</p>
            <p><strong>Persons to Rescue:</strong> ${req.personsToRescue || "N/A"}</p>
            <p><strong>Need:</strong> ${req.need}</p>
            <p><strong>Language:</strong> ${req.language}</p>
          `;
          dashboard.appendChild(card);
        });
    }

    // ✅ Listen for live updates
    onValue(requestsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const requests = Object.values(data);
      renderRequests(requests);
    });

    // Filter dropdown
    const filterSelect = document.getElementById("filterPriority");
    if (filterSelect) {
      filterSelect.addEventListener("change", function () {
        onValue(requestsRef, (snapshot) => {
          const data = snapshot.val() || {};
          const requests = Object.values(data);
          renderRequests(requests, this.value);
        }, { onlyOnce: true });
      });
    }
  }
});
