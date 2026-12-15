import "../css/style.css";

const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");
const themeIcon = document.getElementById("themeIcon");
const sidebar = document.getElementById("sidebar");
const collapseSidebar = document.getElementById("collapseSidebar");
const openSidebar = document.getElementById("openSidebar");
const newChatButton = document.getElementById("newChat");
const clearChatButton = document.getElementById("clearChat");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const messageList = document.getElementById("messageList");
const welcomeBlock = document.getElementById("welcomeBlock");
const currentTitle = document.getElementById("currentTitle");
const chatScroll = document.getElementById("chatScroll");

let messages = [];
let conversationNumber = 1;

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("client-theme", theme);
  const darkMode = theme === "dark";
  themeLabel.textContent = darkMode ? "Switch to light mode" : "Switch to dark mode";
  themeIcon.textContent = darkMode ? "☼" : "◐";
  document.querySelector('meta[name="theme-color"]').setAttribute("content", darkMode ? "#202124" : "#f4f4f1");
}

const savedTheme = localStorage.getItem("client-theme");
setTheme(savedTheme || "light");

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

function addMessage(role, content) {
  const article = document.createElement("article");
  article.className = "message " + (role === "user" ? "user-message" : "assistant-message");

  const avatar = document.createElement("div");
  avatar.className = "message-avatar" + (role === "user" ? " user-avatar" : "");
  avatar.textContent = role === "user" ? "K" : "C";

  const body = document.createElement("div");
  body.className = "message-body";

  const meta = document.createElement("div");
  meta.className = "message-meta";

  const author = document.createElement("span");
  author.className = "message-author";
  author.textContent = role === "user" ? "You" : "Claude";

  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const text = document.createElement("div");
  text.className = "message-text";
  const paragraph = document.createElement("p");
  paragraph.textContent = content;
  text.appendChild(paragraph);

  meta.appendChild(author);
  meta.appendChild(time);
  body.appendChild(meta);
  body.appendChild(text);
  article.appendChild(avatar);
  article.appendChild(body);
  messageList.appendChild(article);
  messages.push({ role: role, content: content });
  welcomeBlock.style.display = "none";
  scrollToBottom();
}

function startNewChat() {
  messages = [];
  messageList.innerHTML = "";
  welcomeBlock.style.display = "block";
  conversationNumber += 1;
  currentTitle.textContent = "Untitled conversation";
  messageInput.value = "";
  messageInput.focus();
}

newChatButton.addEventListener("click", startNewChat);
clearChatButton.addEventListener("click", function () {
  messageList.innerHTML = "";
  messages = [];
  welcomeBlock.style.display = "block";
});

chatForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const content = messageInput.value.trim();
  if (content.length === 0) return;

  addMessage("user", content);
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

document.querySelectorAll(".conversation").forEach(function (item) {
  item.addEventListener("click", function () {
    document.querySelectorAll(".conversation").forEach(function (conversation) {
      conversation.classList.remove("active");
    });
    item.classList.add("active");
    currentTitle.textContent = item.dataset.title;
    if (window.innerWidth <= 760) sidebar.classList.add("collapsed");
  });
});

document.querySelectorAll(".copy-code").forEach(function (button) {
  button.addEventListener("click", async function () {
    const code = button.closest(".code-card").querySelector("code").textContent;
    await navigator.clipboard.writeText(code);
    button.textContent = "COPIED";
    setTimeout(function () { button.textContent = "COPY"; }, 1200);
  });
});

document.addEventListener("keydown", function (event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    startNewChat();
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "j") {
    event.preventDefault();
    themeToggle.click();
  }
});
