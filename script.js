const settings = {
  startHour: 8,
  endHour: 15,
  slotMinutes: 20,
  breakStart: 11,
  breakEnd: 12
};

const data = [
  {
    course: "برمجة ويب",
    code: "IT101",
    lecturers: [
      { name: "د. أحمد سامي", days: ["الأحد", "الثلاثاء"] },
      { name: "د. سارة خالد", days: ["الاثنين", "الأربعاء"] }
    ]
  },
  {
    course: "قواعد بيانات",
    code: "IT202",
    lecturers: [
      { name: "د. محمد علي", days: ["الأحد", "الأربعاء"] },
      { name: "د. رنا حسن", days: ["الثلاثاء", "الخميس"] }
    ]
  },
  {
    course: "شبكات حاسوب",
    code: "IT303",
    lecturers: [
      { name: "د. خالد عمر", days: ["الاثنين", "الخميس"] },
      { name: "د. منى يوسف", days: ["الأحد", "الثلاثاء"] }
    ]
  }
];

let selectedCourse = null;
let selectedLecturer = null;
let selectedDay = null;
let selectedTime = null;
let currentStep = 1;

const coursesSection = document.getElementById("coursesSection");
const lecturersSection = document.getElementById("lecturersSection");
const daysSection = document.getElementById("daysSection");
const timesSection = document.getElementById("timesSection");
const formSection = document.getElementById("formSection");
const stepTitle = document.getElementById("stepTitle");
const backBtn = document.getElementById("backBtn");

function formatTime(minutes) {
  let h = Math.floor(minutes / 60);
  let m = minutes % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

function generateSlots() {
  const slots = [];
  let start = settings.startHour * 60;
  const end = settings.endHour * 60;
  while (start + settings.slotMinutes <= end) {
    const slotEnd = start + settings.slotMinutes;
    const inBreak = start >= settings.breakStart * 60 && start < settings.breakEnd * 60;
    slots.push({
      label: formatTime(start) + " - " + formatTime(slotEnd),
      isBreak: inBreak
    });
    start = slotEnd;
  }
  return slots;
}

function getBookings() {
  return JSON.parse(localStorage.getItem("bookings") || "[]");
}

function bookingKey(time) {
  return selectedCourse.course + "|" + selectedLecturer.name + "|" + selectedDay + "|" + time;
}

function goToStep(step, title) {
  currentStep = step;
  stepTitle.textContent = title;
  coursesSection.classList.add("hidden");
  lecturersSection.classList.add("hidden");
  daysSection.classList.add("hidden");
  timesSection.classList.add("hidden");
  formSection.classList.add("hidden");

  if (step === 1) coursesSection.classList.remove("hidden");
  if (step === 2) lecturersSection.classList.remove("hidden");
  if (step === 3) daysSection.classList.remove("hidden");
  if (step === 4) timesSection.classList.remove("hidden");
  if (step === 5) formSection.classList.remove("hidden");

  for (let i = 1; i <= 5; i++) {
    document.getElementById("step" + i).classList.remove("active");
  }
  document.getElementById("step" + step).classList.add("active");

  if (step === 1) backBtn.classList.add("hidden");
  else backBtn.classList.remove("hidden");
}

function showCourses() {
  coursesSection.innerHTML = "";
  data.forEach(function(item) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = "<h3>" + item.course + "</h3><p>" + item.code + "</p>";
    card.onclick = function() {
      selectedCourse = item;
      showLecturers();
    };
    coursesSection.appendChild(card);
  });
}

function showLecturers() {
  goToStep(2, "اختر المحاضر");
  lecturersSection.innerHTML = "";
  selectedCourse.lecturers.forEach(function(lec) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = "<h3>" + lec.name + "</h3><p>" + selectedCourse.course + "</p>";
    card.onclick = function() {
      selectedLecturer = lec;
      showDays();
    };
    lecturersSection.appendChild(card);
  });
}

function showDays() {
  goToStep(3, "اختر اليوم");
  daysSection.innerHTML = "";
  selectedLecturer.days.forEach(function(day) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = "<h3>" + day + "</h3>";
    card.onclick = function() {
      selectedDay = day;
      showTimes();
    };
    daysSection.appendChild(card);
  });
}

function showTimes() {
  goToStep(4, "اختر الوقت");
  timesSection.innerHTML = "";
  const bookings = getBookings();
  generateSlots().forEach(function(slot) {
    const isBooked = bookings.includes(bookingKey(slot.label));
    const card = document.createElement("div");
    if (slot.isBreak) {
      card.className = "card booked";
      card.innerHTML = "<h3>" + slot.label + "</h3><p>استراحة</p>";
    } else if (isBooked) {
      card.className = "card booked";
      card.innerHTML = "<h3>" + slot.label + "</h3><p>محجوز</p>";
    } else {
      card.className = "card";
      card.innerHTML = "<h3>" + slot.label + "</h3><p>متاح</p>";
      card.onclick = function() {
        selectedTime = slot.label;
        showForm();
      };
    }
    timesSection.appendChild(card);
  });
}

function showForm() {
  goToStep(5, "أدخل بياناتك");
  formSection.innerHTML =
    "<div class='summary'>" +
      "<p><b>المساق:</b> " + selectedCourse.course + "</p>" +
      "<p><b>المحاضر:</b> " + selectedLecturer.name + "</p>" +
      "<p><b>اليوم والوقت:</b> " + selectedDay + " - <span dir='ltr'>" + selectedTime + "</span></p>" +
    "</div>" +
    "<input id='studentName' placeholder='اسم الطالب' required minlength='3' maxlength='100'>" +
    "<small class='error' id='nameError'></small>" +
    "<input id='studentId' placeholder='الرقم الجامعي (8 أرقام)' required pattern='[0-9]{8}' maxlength='8'>" +
    "<small class='error' id='idError'></small>" +
    "<input id='studentEmail' type='email' placeholder='البريد الإلكتروني' required maxlength='100'>" +
    "<small class='error' id='emailError'></small>" +
    "<input id='projectTitle' placeholder='عنوان المشروع' required minlength='5' maxlength='100'>" +
    "<small class='error' id='titleError'></small>" +
    "<button id='confirmBtn'>تأكيد الحجز</button>";

  document.getElementById("confirmBtn").onclick = function() {
    const name = document.getElementById("studentName").value.trim();
    const id = document.getElementById("studentId").value.trim();
    const email = document.getElementById("studentEmail").value.trim();
    const title = document.getElementById("projectTitle").value.trim();
    let valid = true;

    document.getElementById("nameError").textContent = "";
    document.getElementById("idError").textContent = "";
    document.getElementById("emailError").textContent = "";
    document.getElementById("titleError").textContent = "";

    if (name.length < 3 || name.length > 100 || /[0-9]/.test(name)) {
      document.getElementById("nameError").textContent = "الاسم من 3 إلى 100 حرف وبدون أرقام";
      valid = false;
    }
    if (!/^[0-9]{8}$/.test(id)) {
      document.getElementById("idError").textContent = "الرقم الجامعي 8 أرقام بالضبط";
      valid = false;
    }
    if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      document.getElementById("emailError").textContent = "أدخل بريداً إلكترونياً صحيحاً";
      valid = false;
    }
    if (title.length < 5 || title.length > 100) {
      document.getElementById("titleError").textContent = "عنوان المشروع من 5 إلى 100 حرف";
      valid = false;
    }
    if (!valid) return;

    const bookings = getBookings();
    if (bookings.includes(bookingKey(selectedTime))) {
      document.getElementById("message").textContent = "هذه الفترة حُجزت للتو، اختر فترة أخرى";
      showTimes();
      return;
    }
    bookings.push(bookingKey(selectedTime));
    localStorage.setItem("bookings", JSON.stringify(bookings));

    stepTitle.textContent = "اكتمل الحجز";
    formSection.innerHTML =
      "<div class='summary'>" +
        "<h3>تم الحجز بنجاح</h3>" +
        "<p>" + name + " - " + id + "</p>" +
        "<p>" + email + "</p>" +
        "<p>" + title + "</p>" +
        "<p>" + selectedCourse.course + " مع " + selectedLecturer.name + "</p>" +
        "<p>" + selectedDay + " <span dir='ltr'>" + selectedTime + "</span></p>" +
      "</div>";
    document.getElementById("message").textContent = "";
    backBtn.classList.add("hidden");
  };
}

backBtn.onclick = function() {
  if (currentStep === 2) goToStep(1, "اختر المساق");
  else if (currentStep === 3) showLecturers();
  else if (currentStep === 4) showDays();
  else if (currentStep === 5) showTimes();
};

showCourses();