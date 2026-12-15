import "../css/style.css";

const root = document.documentElement;
const sidebar = document.getElementById("sidebar");
const messageList = document.getElementById("messageList");
const chatScroll = document.getElementById("chatScroll");
const messageInput = document.getElementById("messageInput");
const chatForm = document.getElementById("chatForm");
const fileInput = document.getElementById("fileInput");
const imageInput = document.getElementById("imageInput");
const attachmentPreview = document.getElementById("attachmentPreview");
const historyList = document.getElementById("historyList");
const currentTitle = document.getElementById("currentTitle");

let files = [];
let chats = [];
let currentChat = { title: "Untitled Chat", messages: [] };

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("client-theme", theme);
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#1b1c20" : "#f7f7f8";
}
setTheme(localStorage.getItem("client-theme") || "light");

function toggleTheme() {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
}
document.getElementById("themeToggle").addEventListener("click", toggleTheme);
document.getElementById("headerTheme").addEventListener("click", toggleTheme);

document.getElementById("openSidebar").addEventListener("click", function () {
  sidebar.classList.toggle("collapsed");
});
if (window.innerWidth <= 760) sidebar.classList.add("collapsed");

function scrollToBottom() {
  chatScroll.scrollTop = chatScroll.scrollHeight;
}

function formatSize(size) {
  return size < 1024 * 1024 ? Math.max(1, Math.round(size / 1024)) + " KB" : (size / (1024 * 1024)).toFixed(1) + " MB";
}

function renderFiles() {
  attachmentPreview.innerHTML = "";
  files.forEach(function (file, index) {
    const chip = document.createElement("div");
    chip.className = "preview-chip";
    if (file.type.startsWith("image/")) {
      const image = document.createElement("img");
      image.src = file.url;
      image.alt = file.name;
      chip.appendChild(image);
    } else {
      const icon = document.createElement("span");
      icon.textContent = "FILE";
      chip.appendChild(icon);
    }
    const name = document.createElement("span");
    name.textContent = file.name;
    chip.appendChild(name);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.addEventListener("click", function () {
      URL.revokeObjectURL(file.url);
      files.splice(index, 1);
      renderFiles();
    });
    chip.appendChild(remove);
    attachmentPreview.appendChild(chip);
  });
}

function addFiles(list) {
  Array.from(list).forEach(function (file) {
    files.push({ file: file, name: file.name, type: file.type || "application/octet-stream", size: file.size, url: URL.createObjectURL(file) });
  });
  renderFiles();
}
document.getElementById("attachFile").addEventListener("click", function () { fileInput.click(); });
document.getElementById("attachImage").addEventListener("click", function () { imageInput.click(); });
document.getElementById("attachAny").addEventListener("click", function () { fileInput.click(); });
fileInput.addEventListener("change", function () { addFiles(fileInput.files); fileInput.value = ""; });
imageInput.addEventListener("change", function () { addFiles(imageInput.files); imageInput.value = ""; });

function addMessage(content, attachments) {
  const article = document.createElement("article");
  article.className = "message user-message";
  const bubble = document.createElement("div");
  bubble.className = "user-bubble";
  if (content) bubble.textContent = content;
  article.appendChild(bubble);

  attachments.forEach(function (file) {
    const attachment = document.createElement("div");
    attachment.className = "file-attachment";
    const label = document.createElement("div");
    const name = document.createElement("span");
    name.textContent = file.name;
    const size = document.createElement("small");
    size.textContent = formatSize(file.size);
    label.append(name, size);
    attachment.append(label);
    article.insertBefore(attachment, bubble);
  });

  const avatar = document.createElement("div");
  avatar.className = "user-avatar";
  avatar.textContent = "●";
  article.appendChild(avatar);
  messageList.appendChild(article);
  currentChat.messages.push({ content: content, files: attachments.map(function (file) { return file.name; }) });
  scrollToBottom();
}

function renderHistory() {
  historyList.innerHTML = "";
  chats.forEach(function (chat) {
    const button = document.createElement("button");
    button.className = "history-item";
    button.type = "button";
    button.textContent = chat.title;
    button.addEventListener("click", function () {
      currentChat = chat;
      currentTitle.textContent = chat.title;
      messageList.innerHTML = "";
      chat.messages.forEach(function (message) {
        const article = document.createElement("article");
        article.className = "message user-message";
        const bubble = document.createElement("div");
        bubble.className = "user-bubble";
        bubble.textContent = message.content || message.files.join(", ");
        const avatar = document.createElement("div");
        avatar.className = "user-avatar";
        avatar.textContent = "●";
        article.append(bubble, avatar);
        messageList.appendChild(article);
      });
      if (window.innerWidth <= 760) sidebar.classList.add("collapsed");
    });
    historyList.appendChild(button);
  });
}

function startNewChat() {
  if (currentChat.messages.length && !chats.includes(currentChat)) chats.push(currentChat);
  currentChat = { title: "Untitled Chat", messages: [] };
  currentTitle.textContent = currentChat.title;
  messageList.innerHTML = "";
  files.forEach(function (file) { URL.revokeObjectURL(file.url); });
  files = [];
  renderFiles();
  renderHistory();
  messageInput.value = "";
  if (window.innerWidth <= 760) sidebar.classList.add("collapsed");
  messageInput.focus();
}
document.getElementById("newChat").addEventListener("click", startNewChat);

chatForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const content = messageInput.value.trim();
  if (!content && !files.length) return;
  const attachments = files.slice();
  addMessage(content, attachments);
  if (currentChat.title === "Untitled Chat") {
    currentChat.title = content ? content.slice(0, 28) : attachments[0].name;
    currentTitle.textContent = currentChat.title;
    if (!chats.includes(currentChat)) chats.push(currentChat);
    renderHistory();
  }
  files = [];
  renderFiles();
  messageInput.value = "";
  messageInput.style.height = "auto";
});

messageInput.addEventListener("input", function () {
  messageInput.style.height = "auto";
  messageInput.style.height = Math.min(messageInput.scrollHeight, 140) + "px";
});
messageInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

document.addEventListener("click", async function (event) {
  const button = event.target.closest(".copy-button");
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.dataset.copy || "");
    button.textContent = "Copied";
    setTimeout(function () { button.textContent = "Copy"; }, 1200);
  } catch (error) {
    button.textContent = "Copy failed";
  }
});
