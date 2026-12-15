import "../css/style.css";

const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");
const themeIcon = document.getElementById("themeIcon");
const sidebar = document.getElementById("sidebar");
const collapseSidebar = document.getElementById("collapseSidebar");
const openSidebar = document.getElementById("openSidebar");
const newChatButton = document.getElementById("newChat");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const messageList = document.getElementById("messageList");
const welcomeBlock = document.getElementById("welcomeBlock");
const currentTitle = document.getElementById("currentTitle");
const chatScroll = document.getElementById("chatScroll");

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("client-theme", theme);

  const darkMode = theme === "dark";
  themeLabel.textContent = darkMode ? "Light mode" : "Dark mode";
  themeIcon.textContent = darkMode ? "☼" : "◐";
  document.querySelector('meta[name="theme-color"]').setAttribute(
    "content",
    darkMode ? "#20211f" : "#f7f7f5"
  );
}

setTheme(localStorage.getItem("client-theme") || "light");

themeToggle.addEventListener("click", function () {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

collapseSidebar.addEventListener("click", function () {
  sidebar.classList.add("collapsed");
});

openSidebar.addEventListener("click", function () {
  sidebar.classList.toggle("collapsed");
});

function scrollToBottom() {
  chatScroll.scrollTop = chatScroll.scrollHeight;
}

function addMessage(content) {
  const article = document.createElement("article");
  article.className = "message user-message";

  const avatar = document.createElement("div");
  avatar.className = "message-avatar user-avatar";
  avatar.textContent = "You";

  const body = document.createElement("div");
  const meta = document.createElement("div");
  meta.className = "message-meta";

  const author = document.createElement("span");
  author.className = "message-author";
  author.textContent = "You";

  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  const text = document.createElement("div");
  text.className = "message-text";
  const paragraph = document.createElement("p");
  paragraph.textContent = content;

  meta.appendChild(author);
  meta.appendChild(time);
  text.appendChild(paragraph);
  body.appendChild(meta);
  body.appendChild(text);
  article.appendChild(avatar);
  article.appendChild(body);
  messageList.appendChild(article);

  welcomeBlock.style.display = "none";
  currentTitle.textContent = "New chat";
  scrollToBottom();
}

function startNewChat() {
  messageList.innerHTML = "";
  welcomeBlock.style.display = "block";
  currentTitle.textContent = "New chat";
  messageInput.value = "";
  messageInput.style.height = "auto";
  messageInput.focus();
}

newChatButton.addEventListener("click", startNewChat);

chatForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const content = messageInput.value.trim();
  if (content.length === 0) return;

  addMessage(content);
  messageInput.value = "";
  messageInput.style.height = "auto";
});

messageInput.addEventListener("input", function () {
  messageInput.style.height = "auto";
  messageInput.style.height = Math.min(messageInput.scrollHeight, 160) + "px";
});

messageInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});
