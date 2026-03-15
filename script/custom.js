// ==================== 시간/날짜 업데이트 ====================
function updateDateTime() {
  const now = new Date();

  const timeStr = now.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const dateStr = now.toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  document.getElementById('currentTime').textContent = timeStr;
  document.getElementById('currentDate').textContent = dateStr;
}

// ==================== 달력 생성 ====================
function generateCalendar() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();

  const monthNames = [
    '1월',
    '2월',
    '3월',
    '4월',
    '5월',
    '6월',
    '7월',
    '8월',
    '9월',
    '10월',
    '11월',
    '12월',
  ];
  document.getElementById('calendarMonth').textContent =
    `${year}년 ${monthNames[month]}`;

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const prevLastDate = new Date(year, month, 0).getDate();

  const calendarGrid = document.getElementById('calendarGrid');
  calendarGrid.innerHTML = '';

  // 저번 달 날짜들
  for (let i = firstDay - 1; i >= 0; i--) {
    const dateDiv = document.createElement('div');
    dateDiv.className = 'calendar-date other-month';
    dateDiv.textContent = prevLastDate - i;
    calendarGrid.appendChild(dateDiv);
  }

  // 이번 달 날짜들
  for (let date = 1; date <= lastDate; date++) {
    const dateDiv = document.createElement('div');
    dateDiv.className = 'calendar-date';
    if (date === today) {
      dateDiv.classList.add('today');
    }
    dateDiv.textContent = date;
    calendarGrid.appendChild(dateDiv);
  }

  // 다음 달 날짜들
  const totalCells = calendarGrid.children.length;
  const remainingCells = 42 - totalCells;
  for (let date = 1; date <= remainingCells; date++) {
    const dateDiv = document.createElement('div');
    dateDiv.className = 'calendar-date other-month';
    dateDiv.textContent = date;
    calendarGrid.appendChild(dateDiv);
  }
}

generateCalendar();
updateDateTime();
setInterval(updateDateTime, 1000);

// ==================== 슬라이드 잠금 해제 ====================
const slider = document.getElementById('slider');
const slideContainer = document.getElementById('slideContainer');
const lockScreen = document.getElementById('lockScreen');
const todoBg = document.getElementById('todoBg'); // ✅ 배경 레이어

let isDragging = false;
let startX = 0;
let currentLeft = 0;
const maxSlide = 250;

slider.addEventListener('mousedown', startDrag);
document.addEventListener('mousemove', drag);
document.addEventListener('mouseup', endDrag);

slider.addEventListener('touchstart', startDrag);
document.addEventListener('touchmove', drag);
document.addEventListener('touchend', endDrag);

function startDrag(e) {
  isDragging = true;
  startX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
  slider.style.transition = 'none';
}

function drag(e) {
  if (!isDragging) return;

  e.preventDefault();

  const currentX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
  const diff = currentX - startX;

  if (diff >= 0 && diff <= maxSlide) {
    currentLeft = diff;
    slider.style.left = currentLeft + 5 + 'px';

    const slideText = document.querySelector('.slide-text');
    const opacity = 1 - diff / maxSlide;
    const translateX = diff * 0.3;
    slideText.style.opacity = opacity;
    slideText.style.transform = `translateX(${translateX}px)`;
  } else if (diff > maxSlide) {
    slider.style.left = maxSlide + 5 + 'px';

    const slideText = document.querySelector('.slide-text');
    slideText.style.opacity = 0;
    slideText.style.transform = `translateX(${maxSlide * 0.3}px)`;
  }
}

function endDrag(e) {
  if (!isDragging) return;

  isDragging = false;
  slider.style.transition = 'left 0.3s ease';

  const slideText = document.querySelector('.slide-text');

  if (currentLeft >= maxSlide * 0.8) {
    slider.style.left = maxSlide + 5 + 'px';
    slideText.style.opacity = 0;
    slideText.style.transform = `translateX(${maxSlide * 0.3}px)`;

    setTimeout(() => {
      lockScreen.classList.add('unlocked');
      todoBg.classList.add('active'); // ✅ 배경 활성화
    }, 300);
  } else {
    slider.style.left = '5px';
    currentLeft = 0;

    slideText.style.transition = 'all 0.3s ease';
    slideText.style.opacity = 1;
    slideText.style.transform = 'translateX(0)';

    setTimeout(() => {
      slideText.style.transition = '';
    }, 300);
  }
}

// ==================== TODO 리스트 기능 ====================
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const closeBtn = document.getElementById('closeBtn');

addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addTodo();
  }
});

function addTodo() {
  const text = todoInput.value.trim();

  if (text === '') {
    alert('할 일을 입력해주세요!');
    return;
  }

  const li = document.createElement('li');
  li.className = 'todo-item';

  const id = 'todo-' + Date.now();

  li.innerHTML = `
    <input type="checkbox" id="${id}" class="todo-checkbox">
    <label for="${id}"></label>
    <span>${text}</span>
    <button class="delete-btn">×</button>
  `;

  const checkbox = li.querySelector('.todo-checkbox');
  checkbox.addEventListener('change', () => {
    li.classList.toggle('completed');
  });

  const deleteBtn = li.querySelector('.delete-btn');
  deleteBtn.addEventListener('click', () => {
    li.remove();
  });

  todoList.appendChild(li);
  todoInput.value = '';
  todoInput.focus();
}

// 닫기 버튼 - 다시 잠금화면으로
closeBtn.addEventListener('click', () => {
  lockScreen.classList.remove('unlocked');
  todoBg.classList.remove('active');
  slider.style.left = '5px';
  currentLeft = 0;
});
