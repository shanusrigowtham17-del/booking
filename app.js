// 🔥 Firebase imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAspOgolmX9v7AusM0GJET1rH_XBkAzqug",
  authDomain: "booking-portal-e53c1.firebaseapp.com",
  projectId: "booking-portal-e53c1",
  storageBucket: "booking-portal-e53c1.firebasestorage.app",
  messagingSenderId: "947475525366",
  appId: "1:947475525366:web:7e38dfb68b68a7cf9dc6d7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 🔐 ADMIN LOGIN
window.login = async () => {
  try {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await signInWithEmailAndPassword(auth, email, password);
    const user = res.user;

    const userDoc = await getDoc(doc(db, "users", user.uid));

    if (userDoc.exists() && userDoc.data().role === "admin") {
      document.getElementById("adminPanel").style.display = "block";
      loadBookings();
    } else {
      alert("Not admin");
    }
  } catch (err) {
    alert(err.message);
  }
};

// 🟢 CREATE SLOT
window.createSlot = async () => {
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const limit = parseInt(document.getElementById("limit").value);

  if (!date || !time || !limit) {
    alert("Fill all fields");
    return;
  }

  await addDoc(collection(db, "slots"), {
    date,
    time,
    limit,
    booked: 0
  });

  alert("Slot Created");
  loadSlots();
};

// 📋 LOAD SLOTS
async function loadSlots() {
  const snap = await getDocs(collection(db, "slots"));
  let html = "";

  snap.forEach(docSnap => {
    const s = docSnap.data();

    html += `
      <p>
        ${s.date} ${s.time} (${s.booked}/${s.limit})
        <button onclick="bookSlot('${docSnap.id}', ${s.booked}, ${s.limit})">Book</button>
      </p>
    `;
  });

  document.getElementById("slots").innerHTML = html;
}

// 🎟️ BOOK SLOT
window.bookSlot = async (id, booked, limit) => {
  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;

  if (!name || !phone) {
    alert("Enter details");
    return;
  }

  if (phone.length !== 10) {
    alert("Invalid phone number");
    return;
  }

  if (booked >= limit) {
    alert("Slot Full");
    return;
  }

  await addDoc(collection(db, "bookings"), {
    name,
    phone,
    slotId: id
  });

  await updateDoc(doc(db, "slots", id), {
    booked: booked + 1
  });

  alert("Booking Confirmed!");
  loadSlots();
  loadBookings();
};

// 📋 LOAD BOOKINGS (ADMIN)
async function loadBookings() {
  const snap = await getDocs(collection(db, "bookings"));
  let html = "";

  snap.forEach(docSnap => {
    const b = docSnap.data();
    html += `<p>${b.name} (${b.phone})</p>`;
  });

  document.getElementById("bookings").innerHTML = html;
}

// 🚀 INITIAL LOAD
loadSlots();
