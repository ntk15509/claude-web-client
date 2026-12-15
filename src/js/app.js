import "../css/style.css";

const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const sidebar = document.getElementById("sidebar");
const collapseSidebar = document.getElementById("collapseSidebar");
const openSidebar = document.getElementById("openSidebar");
const newChatButton = document.getElementById("newChat");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const messageList = document.getElementById("messageList");
const welcomeBlock = document.getElementById("welcomeBlock");
const chatScroll = document.getElementById("chatScroll");
const currentTitle = document.getElementById("currentTitle");
const historyList = document.getElementById("historyList");
const fileInput = document.getElementById("fileInput");
const imageInput = document.getElementById("imageInput");
const attachFileButton = document.getElementById("attachFile");
const attachImageButton = document.getElementById("attachImage");
const attachmentPreview = document.getElementById("attachmentPreview");

let sessions = [];
let currentSession = createSession();
let pendingFiles = [];

function createSession() {
  return { id: Date.now() + Math.random(), title: "New chat", messages: [] };
}

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("client-theme", theme);
  const darkMode = theme === "dark";
  themeIcon.textContent = darkMode ? "☼" : "◐";
  themeToggle.setAttribute("aria-label", darkMode ? "Switch to light theme" : "Switch to dark theme");
  document.querySelector('meta[name="theme-color"]').setAttribute("content", darkMode ? "#20211f" : "#f7f7f5");
}

setTheme(localStorage.getItem("client-theme") || "light");

if (window.innerWidth <= 760) {
  sidebar.classList.add("collapsed");
}

themeToggle.addEventListener("click", function () {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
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

function formatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function createFileIcon(file) {
  const icon = document.createElement("span");
  icon.className = "file-type-icon";
  const extension = file.name.includes(".") ? file.name.split(".").pop().slice(0, 4) : "FILE";
  icon.textContent = extension.toUpperCase();
  return icon;
}

function renderPendingFiles() {
  attachmentPreview.innerHTML = "";

  pendingFiles.forEach(function (file, index) {
    const chip = document.createElement("div");
    chip.className = "attachment-chip";

    if (file.type.startsWith("image/")) {
      const image = document.createElement("img");
      image.src = file.url;
      image.alt = file.name;
      chip.appendChild(image);
    } else {
      chip.appendChild(createFileIcon(file));
    }

    const name = document.createElement("span");
    name.className = "attachment-name";
    name.textContent = file.name;
    chip.appendChild(name);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-attachment";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Remove " + file.name);
    remove.addEventListener("click", function () {
      URL.revokeObjectURL(file.url);
      pendingFiles.splice(index, 1);
      renderPendingFiles();
    });
    chip.appendChild(remove);
    attachmentPreview.appendChild(chip);
  });
}

function addFiles(fileList) {
  Array.from(fileList).forEach(function (file) {
    pendingFiles.push({
      file: file,
      name: file.name,
      type: file.type || "application/octet-stream",
      url: URL.createObjectURL(file)
    });
  });
  renderPendingFiles();
}

attachFileButton.addEventListener("click", function () {
  fileInput.click();
});

attachImageButton.addEventListener("click", function () {
  imageInput.click();
});

fileInput.addEventListener("change", function () {
  addFiles(fileInput.files);
  fileInput.value = "";
});

imageInput.addEventListener("change", function () {
  addFiles(imageInput.files);
  imageInput.value = "";
});

function renderAttachment(file, container) {
  const item = document.createElement("div");
  item.className = "message-attachment";

  if (file.type.startsWith("image/")) {
    const image = document.createElement("img");
    image.src = file.url;
    image.alt = file.name;
    item.appendChild(image);
  } else {
    item.appendChild(createFileIcon(file));
  }

  const name = document.createElement("span");
  name.className = "message-attachment-name";
  name.textContent = file.name;
  item.appendChild(name);
  container.appendChild(item);
}

function renderMessage(message) {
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
  time.textContent = formatTime(message.createdAt);

  meta.appendChild(author);
  meta.appendChild(time);
  body.appendChild(meta);

  if (message.content) {
    const text = document.createElement("div");
    text.className = "message-text";
    const paragraph = document.createElement("p");
    paragraph.textContent = message.content;
    text.appendChild(paragraph);
    body.appendChild(text);
  }

  if (message.files.length > 0) {
    const attachments = document.createElement("div");
    attachments.className = "message-attachments";
    message.files.forEach(function (file) {
      renderAttachment(file, attachments);
    });
    body.appendChild(attachments);
  }

  article.appendChild(avatar);
  article.appendChild(body);
  messageList.appendChild(article);
}

function renderCurrentSession() {
  messageList.innerHTML = "";
  currentSession.messages.forEach(renderMessage);
  welcomeBlock.style.display = currentSession.messages.length === 0 ? "block" : "none";
  currentTitle.textContent = currentSession.title;
  renderHistory();
  scrollToBottom();
}

function renderHistory() {
  historyList.innerHTML = "";
  sessions.slice().reverse().forEach(function (session) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "history-item" + (session.id === currentSession.id ? " active" : "");
    button.textContent = session.title;
    button.title = session.title;
    button.addEventListener("click", function () {
      currentSession = session;
      clearPendingFiles();
      renderCurrentSession();
      if (window.innerWidth <= 760) sidebar.classList.add("collapsed");
    });
    historyList.appendChild(button);
  });
}

function clearPendingFiles() {
  pendingFiles.forEach(function (file) {
    URL.revokeObjectURL(file.url);
  });
  pendingFiles = [];
  renderPendingFiles();
}

function startNewChat() {
  if (currentSession.messages.length > 0 && !sessions.some(function (session) { return session.id === currentSession.id; })) {
    sessions.push(currentSession);
  }

  currentSession = createSession();
  clearPendingFiles();
  messageInput.value = "";
  messageInput.style.height = "auto";
  renderCurrentSession();
  messageInput.focus();
  if (window.innerWidth <= 760) sidebar.classList.add("collapsed");
}

newChatButton.addEventListener("click", startNewChat);

chatForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const content = messageInput.value.trim();
  if (content.length === 0 && pendingFiles.length === 0) return;

  const files = pendingFiles.map(function (file) {
    return { name: file.name, type: file.type, url: file.url };
  });

  currentSession.messages.push({
    content: content,
    files: files,
    createdAt: new Date()
  });

  if (currentSession.title === "New chat") {
    currentSession.title = content ? content.slice(0, 34) : (files[0] ? files[0].name : "Attachment");
    if (content.length > 34) currentSession.title += "…";
    if (!sessions.some(function (session) { return session.id === currentSession.id; })) {
      sessions.push(currentSession);
    }
  }

  pendingFiles = [];
  renderPendingFiles();
  messageInput.value = "";
  messageInput.style.height = "auto";
  renderCurrentSession();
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
