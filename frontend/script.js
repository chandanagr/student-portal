const API = "http://localhost:5000";

function submitForm() {
 fetch(API + "/contact", {
  method: "POST",
  headers: {"Content-Type": "application/json"},
  body: JSON.stringify({
   name: document.getElementById("name").value,
   message: document.getElementById("message").value
  })
 })
 .then(res => res.json())
 .then(data => alert(data.message));
}

function loadData() {
 fetch(API + "/data")
 .then(res => res.json())
 .then(data => {
  let output = document.getElementById("output");
  output.innerHTML = "";
  data.forEach(d => {
   output.innerHTML += `<p>${d.name}: ${d.message}</p>`;
  });
 });
}

function login() {
 fetch(API + "/login", {
  method: "POST",
  headers: {"Content-Type": "application/json"},
  body: JSON.stringify({
   username: document.getElementById("user").value,
   password: document.getElementById("pass").value
  })
 })
 .then(res => res.json())
 .then(data => {
  if (data.success) {
   window.location.href = "admin.html";
  } else {
   alert("Invalid login");
  }
 });
}
