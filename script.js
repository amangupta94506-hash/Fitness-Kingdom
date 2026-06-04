const body = document.body;
const nav = document.querySelector(".nav");
const menuToggle = document.querySelector(".menu-toggle");
const modeToggle = document.querySelector(".mode-toggle");
const counters = document.querySelectorAll("[data-count]");
const memberLoginButton = document.getElementById("memberLoginButton");
const memberLoginStatus = document.getElementById("memberLoginStatus");
const leadForm = document.getElementById("leadForm");
const leadStatus = document.getElementById("leadStatus");

window.addEventListener("load", () => {
  setTimeout(() => body.classList.add("loaded"), 450);
});

menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

modeToggle.addEventListener("click", () => {
  body.classList.toggle("light");
  localStorage.setItem("fitnessKingdomMode", body.classList.contains("light") ? "light" : "dark");
});

if (localStorage.getItem("fitnessKingdomMode") === "light") {
  body.classList.add("light");
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const element = entry.target;
    const target = Number(element.dataset.count);
    const start = performance.now();
    const duration = 1400;
    const animate = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.floor(target * eased).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
    counterObserver.unobserve(element);
  });
}, { threshold: 0.45 });

counters.forEach((counter) => counterObserver.observe(counter));

function drawChart(canvasId, color, values) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  let progress = 0;

  function frame() {
    progress = Math.min(progress + 0.025, 1);
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255,255,255,.12)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i += 1) {
      const y = (height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(width - 20, y);
      ctx.stroke();
    }

    const max = Math.max(...values);
    const points = values.map((value, index) => {
      const x = 28 + (index * (width - 56)) / (values.length - 1);
      const y = height - 28 - (value / max) * (height - 58);
      return { x, y };
    });

    ctx.beginPath();
    points.forEach((point, index) => {
      const visibleIndex = Math.floor(progress * (points.length - 1));
      if (index > visibleIndex + 1) return;
      const previous = points[Math.max(index - 1, 0)];
      const localProgress = index <= visibleIndex ? 1 : (progress * (points.length - 1)) % 1;
      const x = previous.x + (point.x - previous.x) * localProgress;
      const y = previous.y + (point.y - previous.y) * localProgress;
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.shadowBlur = 0;

    points.forEach((point, index) => {
      if (index / (points.length - 1) <= progress) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
    });

    if (progress < 1) requestAnimationFrame(frame);
  }

  frame();
}

const chartObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    drawChart("revenueChart", "#f3242f", [18, 28, 24, 42, 36, 55, 61, 74, 82, 78, 96, 110]);
    drawChart("memberChart", "#c7c9d3", [120, 180, 240, 300, 420, 560, 690, 860, 1040, 1260, 1510, 1850]);
    chartObserver.disconnect();
  });
}, { threshold: 0.25 });

const analytics = document.querySelector("#analytics");
if (analytics) chartObserver.observe(analytics);

if (memberLoginButton) {
  memberLoginButton.addEventListener("click", () => {
    const username = document.getElementById("memberUsername").value.trim();
    const password = document.getElementById("memberPassword").value.trim();
    const success = username === "FK-1024" && password === "password";
    memberLoginStatus.className = `form-status ${success ? "success" : "error"}`;
    memberLoginStatus.textContent = success
      ? "Login successful. Demo dashboard unlocked below."
      : "Invalid demo credentials. Use FK-1024 and password.";
  });
}

if (leadForm) {
  leadForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(leadForm).entries());
    const leads = JSON.parse(localStorage.getItem("fitnessKingdomLeads") || "[]");
    leads.unshift({ ...data, createdAt: new Date().toISOString() });
    localStorage.setItem("fitnessKingdomLeads", JSON.stringify(leads.slice(0, 50)));
    leadStatus.className = "form-status success";
    leadStatus.textContent = "Enquiry saved locally. Connect this form to email or backend when deploying.";
    leadForm.reset();
  });
}
