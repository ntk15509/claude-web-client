import "../css/style.css";
import { initCustomizer } from "./customizer/index.js";

import {
    createConversation,
    getConversations,
    getMessages,
    sendMessage,
    renameConversation,
    deleteConversation,
    getSessionToken,
    login,
    logout
} from "./services/chatData.js";

const savedSessionToken = getSessionToken();
const CUSTOMIZER_SCOPE_STORAGE_KEY = "cwx-access-key-scope";
const DEFAULT_CUSTOMIZER_SCOPE = "anonymous";

function getInitialCustomizerScope() {
    if (!savedSessionToken) return DEFAULT_CUSTOMIZER_SCOPE;
    try {
        const scope = localStorage.getItem(CUSTOMIZER_SCOPE_STORAGE_KEY);
        return typeof scope === "string" && /^key-[0-9a-f]{64}$/.test(scope)
            ? scope
            : DEFAULT_CUSTOMIZER_SCOPE;
    } catch (error) {
        console.error("[customizer] Could not restore the active Access Key scope:", error);
        return DEFAULT_CUSTOMIZER_SCOPE;
    }
}

async function createCustomizerScope(accessKey) {
    if (!globalThis.crypto?.subtle) {
        throw new Error("Web Crypto is unavailable; per-key Customizer storage cannot be isolated.");
    }
    const normalizedKey = accessKey.trim();
    if (!normalizedKey) {
        throw new Error("The Access Key is empty.");
    }
    const value = new TextEncoder().encode(`claude-web-client:customizer:v1:${normalizedKey}`);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", value);
    const fingerprint = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    return `key-${fingerprint}`;
}

let customizer = null;
try {
    customizer = initCustomizer(getInitialCustomizerScope());
} catch (error) {
    console.error("[customizer] failed to start:", error);
}

const appShell = document.getElementById("appShell");
const loginScreen = document.getElementById("loginScreen");
const loginForm = document.getElementById("loginForm");
const accessKeyInput = document.getElementById("accessKey");
const loginError = document.getElementById("loginError");
const loginButton = document.getElementById("loginButton");
const loginButtonLabel = document.getElementById("loginButtonLabel");
const root = document.documentElement;
let chatInitialized = false;
let refreshConversations;
let sessionGeneration = 0;
let invalidateActiveChatSession = function () {
    sessionGeneration += 1;
};

function setTheme(theme) {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
        theme === "dark" ? "#1b1c20" : "#f7f7f8";
}

setTheme("light");

function showLogin(message = "") {
    loginScreen.hidden = false;
    appShell.hidden = true;
    loginError.textContent = message;
    document.querySelectorAll(".app-modal-backdrop").forEach(function (modal) {
        modal.remove();
    });
}

function showChat() {
    loginScreen.hidden = true;
    appShell.hidden = false;
}

async function openChat(conversations) {
    if (!chatInitialized) {
        initializeChat(conversations);
        chatInitialized = true;
    } else {
        refreshConversations(conversations);
    }

    showChat();
}

window.addEventListener("chat-data:unauthorized", function () {
    invalidateActiveChatSession();
    showLogin("Your session has expired. Sign in again to continue.");
    customizer?.setScope(DEFAULT_CUSTOMIZER_SCOPE).catch(function (error) {
        console.error("[customizer] Could not clear the expired session scope:", error);
    });
});

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    invalidateActiveChatSession();
    const accessKey = accessKeyInput.value;
    loginError.textContent = "";
    loginButton.disabled = true;
    loginButtonLabel.textContent = "Signing in...";

    let authenticated = false;
    try {
        await login(accessKey);
        authenticated = true;
        try {
            const scope = await createCustomizerScope(accessKey);
            try {
                localStorage.setItem(CUSTOMIZER_SCOPE_STORAGE_KEY, scope);
            } catch (error) {
                console.error("[customizer] Could not remember this Access Key scope:", error);
            }
            if (customizer) await customizer.setScope(scope);
        } catch (error) {
            console.error("[customizer] Could not isolate settings for this Access Key:", error);
        }
        accessKeyInput.value = "";

        const conversations = await getConversations();
        await openChat(conversations);
    } catch (error) {
        accessKeyInput.value = "";
        if (!authenticated || error.status !== 401) {
            loginError.textContent = error.message || "Unable to sign in. Please try again.";
        }
    } finally {
        loginButton.disabled = false;
        loginButtonLabel.textContent = "Sign in";
    }
});

if (savedSessionToken) {
    loginButton.disabled = true;
    loginButtonLabel.textContent = "Checking session...";

    getConversations()
        .then(openChat)
        .catch(function (error) {
            if (error.status !== 401) {
                showLogin(error.status === 0
                    ? error.message
                    : "Unable to verify your saved session. Check your connection and try again.");
            }
        })
        .finally(function () {
            loginButton.disabled = false;
            loginButtonLabel.textContent = "Sign in";
        });
} else {
    accessKeyInput.focus();
}

function initializeChat(initialConversations) {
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
const openSidebar = document.getElementById("openSidebar");
const closeSidebarButton = document.getElementById("closeSidebar");
const modelPickerTrigger = document.getElementById("modelPickerTrigger");
const modelPickerMenu = document.getElementById("modelPickerMenu");
const selectedModelLabel = document.getElementById("selectedModelLabel");
const selectedModelEffort = document.getElementById("selectedModelEffort");
const logoutButton = document.getElementById("logoutButton");

const MODEL_STORAGE_KEY = "client-selected-model";
const models = [
  { id: "claude-fable-5", family: "Claude Fable", effort: "5" },
  { id: "claude-opus-5", family: "Claude Opus", effort: "5" },
  { id: "claude-opus-4-8", family: "Claude Opus", effort: "4.8" },
  { id: "claude-opus-4-7", family: "Claude Opus", effort: "4.7" },
  { id: "claude-opus-4-6", family: "Claude Opus", effort: "4.6" },
  { id: "claude-opus-5-5", family: "Claude Opus", effort: "5.5" },
  { id: "claude-sonnet-4-8", family: "Claude Sonnet", effort: "4.8" },
  { id: "claude-sonnet-4-7", family: "Claude Sonnet", effort: "4.7" },
  { id: "claude-sonnet-4-6", family: "Claude Sonnet", effort: "4.6" },
  { id: "claude-sonnet-5-5", family: "Claude Sonnet", effort: "5.5" },
  { id: "claude-sonnet-5", family: "Claude Sonnet", effort: "5" },
  { id: "claude-haiku-4-5-20251001", family: "Claude Haiku", effort: "4.5-20251001" },
  { id: "claude-haiku-4-5", family: "Claude Haiku", effort: "4.5" },
  { id: "claude-haiku-5-5", family: "Claude Haiku", effort: "5.5" },
  { id: "amazon-ergo", family: "Amazon Ergo", effort: "—" }
];
let selectedModelId = localStorage.getItem(MODEL_STORAGE_KEY);
if (!models.some(function (model) { return model.id === selectedModelId; })) {
  selectedModelId = "claude-sonnet-4-6";
}

let files = [];
let chats = [];
let currentChat = { title: "Untitled Chat", messages: [] };

function toggleTheme() {
  const previousTheme = root.dataset.theme === "dark" ? "dark" : "light";
  const nextTheme = previousTheme === "dark" ? "light" : "dark";
  setTheme(nextTheme);

  if (customizer) {
    customizer.engine.setAppTheme(nextTheme).catch(function (error) {
      setTheme(previousTheme);
      console.error("[customizer] Could not save the selected theme:", error);
      alert("Unable to save the selected theme. Please try again.");
    });
  }
}
document.getElementById("themeToggle").addEventListener("click", toggleTheme);

logoutButton.addEventListener("click", async function () {
  if (customizer?.panel.isSaving()) {
    alert("Please wait for the appearance settings to finish saving before signing out.");
    return;
  }
  if (customizer?.panel.hasUnsavedChanges() && !window.confirm("Bạn có thay đổi giao diện chưa lưu. Đăng xuất và bỏ các thay đổi đó?")) {
    return;
  }
  if (customizer && !customizer.panel.discardAndClose()) return;

  try {
    logout();
  } catch (error) {
    console.error("[auth] Could not clear the saved session:", error);
    alert("Unable to clear the saved session. Please check browser storage and try again.");
    return;
  }
  invalidateActiveChatSession();
  try {
    localStorage.removeItem(CUSTOMIZER_SCOPE_STORAGE_KEY);
  } catch (error) {
    console.error("[customizer] Could not clear the saved Access Key scope:", error);
  }
  try {
    if (customizer) await customizer.setScope(DEFAULT_CUSTOMIZER_SCOPE);
  } catch (error) {
    console.error("[customizer] Could not reset the signed-out settings scope:", error);
  }

  document.getElementById("accountName").textContent = "Người dùng";
  document.getElementById("accountAvatar").textContent = "N";
  setTheme("light");
  showLogin();
  accessKeyInput.focus();
});

function setSidebarOpen(isOpen) {
  sidebar.classList.toggle("collapsed", !isOpen);
  openSidebar.setAttribute("aria-expanded", String(isOpen));
  closeSidebarButton.setAttribute("aria-expanded", String(isOpen));
}

openSidebar.addEventListener("click", function () {
  setSidebarOpen(sidebar.classList.contains("collapsed"));
});
closeSidebarButton.addEventListener("click", function () {
  setSidebarOpen(false);
});
setSidebarOpen(window.innerWidth > 760);

function scrollToBottom() {
  chatScroll.scrollTop = chatScroll.scrollHeight;
}

function createTypingIndicator() {
  const article = document.createElement("article");
  article.className = "message assistant-message typing-indicator";
  article.setAttribute("role", "status");
  article.setAttribute("aria-live", "polite");

  const avatar = document.createElement("div");
  avatar.className = "assistant-avatar";
  avatar.textContent = "✳";

  const body = document.createElement("div");
  body.className = "message-body";

  const bubble = document.createElement("div");
  bubble.className = "message-bubble assistant-bubble typing-bubble";

  const label = document.createElement("span");
  label.className = "typing-label";
  label.textContent = "Claude is thinking";

  const dots = document.createElement("span");
  dots.className = "typing-dots";
  dots.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 3; index += 1) {
    dots.appendChild(document.createElement("span"));
  }

  bubble.append(label, dots);
  body.appendChild(bubble);
  article.append(avatar, body);
  return article;
}

function renderModelPicker() {
  const groupedModels = models.reduce(function (groups, model) {
    if (!groups[model.family]) groups[model.family] = [];
    groups[model.family].push(model);
    return groups;
  }, {});

  modelPickerMenu.innerHTML = "";

  Object.entries(groupedModels).forEach(function ([family, familyModels]) {
    const group = document.createElement("section");
    group.className = "model-picker-group";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", family);

    const heading = document.createElement("h3");
    heading.className = "model-picker-heading";
    heading.textContent = family;
    group.appendChild(heading);

    familyModels.forEach(function (model) {
      const option = document.createElement("button");
      option.className = "model-picker-option";
      option.type = "button";
      option.setAttribute("role", "menuitemradio");
      option.setAttribute("aria-checked", String(model.id === selectedModelId));
      option.dataset.modelId = model.id;

      const modelId = document.createElement("span");
      modelId.className = "model-picker-id";
      modelId.textContent = model.id;

      const effort = document.createElement("span");
      effort.className = "model-picker-option-effort";
      effort.textContent = "Effort " + model.effort;
      option.append(modelId, effort);
      option.addEventListener("click", function () {
        selectedModelId = model.id;
        localStorage.setItem(MODEL_STORAGE_KEY, model.id);
        updateSelectedModel();
        setModelPickerOpen(false);
        modelPickerTrigger.focus();
      });

      group.appendChild(option);
    });

    modelPickerMenu.appendChild(group);
  });
}

function updateSelectedModel() {
  const model = models.find(function (item) { return item.id === selectedModelId; });
  selectedModelLabel.textContent = model.family;
  selectedModelEffort.textContent = "Effort " + model.effort;
  modelPickerMenu.querySelectorAll(".model-picker-option").forEach(function (option) {
    option.setAttribute("aria-checked", String(option.dataset.modelId === selectedModelId));
  });
}

function setModelPickerOpen(isOpen) {
  modelPickerMenu.hidden = !isOpen;
  modelPickerTrigger.setAttribute("aria-expanded", String(isOpen));
}

renderModelPicker();
updateSelectedModel();
modelPickerTrigger.addEventListener("click", function () {
  setModelPickerOpen(modelPickerMenu.hidden);
});
document.addEventListener("click", function (event) {
  if (!event.target.closest(".model-picker")) setModelPickerOpen(false);
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !modelPickerMenu.hidden) {
    setModelPickerOpen(false);
    modelPickerTrigger.focus();
  }
});


function renderStoredMessages(messages) {
    messageList.innerHTML = "";

    messages.forEach(function (message) {
        const article = document.createElement("article");

        if (message.role === "assistant") {
            article.className = "message assistant-message";

            const avatar = document.createElement("div");
            avatar.className = "assistant-avatar";
            avatar.textContent = "✳";

            const body = document.createElement("div");
            body.className = "message-body";

            const bubble = document.createElement("div");
            bubble.className = "message-bubble assistant-bubble";
            bubble.textContent = message.content;

            body.appendChild(bubble);
            article.append(avatar, body);

        } else {
            article.className = "message user-message";

            const bubble = document.createElement("div");
            bubble.className = "user-bubble";
            bubble.textContent = message.content;

            const avatar = document.createElement("div");
            avatar.className = "user-avatar";
            avatar.textContent = "●";

            article.append(bubble, avatar);
        }

        messageList.appendChild(article);
    });

    scrollToBottom();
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

function renderUserMessage(content, attachments) {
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
  scrollToBottom();
  return article;
}


function openConversationDialog(chat) {
    const overlay = document.createElement("div");
    overlay.className = "app-modal-backdrop";

    const modal = document.createElement("div");
    modal.className = "app-modal";

    function closeModal() {
        overlay.remove();
    }

    function renderConfirmation() {
        modal.innerHTML = `
            <h3>Delete conversation?</h3>
            <p>This conversation and all its messages will be deleted permanently.</p>
            <div class="modal-actions">
                <button class="modal-cancel">Cancel</button>
                <button class="modal-delete">Delete</button>
            </div>
        `;

        modal.querySelector(".modal-cancel")
            .addEventListener("click", closeModal);

        modal.querySelector(".modal-delete")
            .addEventListener("click", async function () {
                this.disabled = true;

                try {
                    await deleteConversation(chat.id);

                    chats = chats.filter(function (item) {
                        return item.id !== chat.id;
                    });

                    if (currentChat.id === chat.id) {
                        currentChat = {
                            title: "New Chat",
                            messages: []
                        };

                        currentTitle.textContent = "New Chat";
                        messageList.innerHTML = "";
                    }

                    renderHistory();
                    closeModal();

                } catch (error) {
                    console.error("Delete failed:", error);
                    this.disabled = false;
                }
            });
    }

    modal.innerHTML = `
        <h3>Conversation options</h3>

        <label class="modal-label">Conversation name</label>

        <input
            class="modal-input"
            type="text"
            maxlength="120"
            value=""
        >

        <div class="modal-error"></div>

        <div class="modal-actions">
            <button class="modal-cancel">Cancel</button>
            <button class="modal-delete">Delete</button>
            <button class="modal-save">Save</button>
        </div>
    `;

    modal.querySelector(".modal-input").value = chat.title;

    const input = modal.querySelector(".modal-input");
    const error = modal.querySelector(".modal-error");

    modal.querySelector(".modal-cancel")
        .addEventListener("click", closeModal);

    modal.querySelector(".modal-save")
        .addEventListener("click", async function () {
            const newTitle = input.value.trim();

            if (!newTitle) {
                error.textContent = "Title cannot be empty.";
                return;
            }

            this.disabled = true;

            try {
                await renameConversation(chat.id, newTitle);

                chat.title = newTitle;

                if (currentChat.id === chat.id) {
                    currentTitle.textContent = newTitle;
                }

                renderHistory();
                closeModal();

            } catch (err) {
                console.error("Rename failed:", err);
                error.textContent = "Unable to rename conversation.";
                this.disabled = false;
            }
        });

    modal.querySelector(".modal-delete")
        .addEventListener("click", renderConfirmation);

    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) closeModal();
    });

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    input.focus();
    input.select();
}



function renderHistory() {
    historyList.innerHTML = "";

    chats.forEach(function (chat) {
        const button = document.createElement("button");
        button.className = "history-item";
        button.type = "button";

        if (chat.id && chat.id === currentChat.id) {
            button.classList.add("active");
        }

        // Conversation icon
        const icon = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg"
        );

        icon.setAttribute("viewBox", "0 0 24 24");

        const path = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "path"
        );

        path.setAttribute(
            "d",
            "M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H9l-5 4v-15.5Z"
        );

        icon.appendChild(path);

        // Conversation title
        const title = document.createElement("span");
        title.textContent = chat.title;

        // More options
        const more = document.createElement("span");
        more.className = "history-more";
        more.textContent = "···";
        more.setAttribute("role", "button");
        more.setAttribute("tabindex", "0");
        more.setAttribute("aria-label", "Conversation options");

        more.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();

            openConversationDialog(chat);
        });

        more.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                event.stopPropagation();

                openConversationDialog(chat);
            }
        });

        button.append(icon, title, more);

        // Open conversation
        button.addEventListener("click", async function () {
            currentChat = chat;
            currentTitle.textContent = chat.title;

            historyList.querySelectorAll(".history-item").forEach(
                function (item) {
                    item.classList.remove("active");
                }
            );

            button.classList.add("active");
            messageList.innerHTML = "";

            try {
                const messages = await getMessages(chat.id);

                chat.messages = messages;
                renderStoredMessages(messages);

            } catch (error) {
                console.error("Failed to load messages:", error);
            }

            if (window.innerWidth <= 760) {
                setSidebarOpen(false);
            }
        });

        historyList.appendChild(button);
    });
}



function loadConversationsFromDatabase(conversations) {
    chats = conversations.map(function (chat) {
        return {
            ...chat,
            messages: []
        };
    });

    renderHistory();

    // Remove demo messages from HTML
    messageList.innerHTML = "";

    currentChat = {
        title: "New Chat",
        messages: []
    };

    currentTitle.textContent = "New Chat";
}



function startNewChat() {
    // Create a temporary conversation
    currentChat = {
        title: "New Chat",
        messages: []
    };

    currentTitle.textContent = currentChat.title;
    messageList.innerHTML = "";

    // Clear attachments
    files.forEach(function (file) {
        URL.revokeObjectURL(file.url);
    });

    files = [];
    renderFiles();

    messageInput.value = "";
    messageInput.style.height = "auto";

    renderHistory();

    if (window.innerWidth <= 760) {
        setSidebarOpen(false);
    }

    messageInput.focus();
}


document.getElementById("newChat").addEventListener("click", startNewChat);


let isSending = false;
let activeSendId = 0;
const sendButton = chatForm.querySelector(".send-button");

invalidateActiveChatSession = function () {
    sessionGeneration += 1;
    activeSendId += 1;
    isSending = false;
    sendButton.disabled = false;
    sendButton.removeAttribute("aria-busy");
    loadConversationsFromDatabase([]);
    files.forEach(function (file) {
        URL.revokeObjectURL(file.url);
    });
    files = [];
    attachmentPreview.innerHTML = "";
    messageInput.value = "";
    messageInput.style.height = "auto";
};

chatForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const content = messageInput.value.trim();

    if (!content || isSending) return;

    isSending = true;
    const sendId = ++activeSendId;
    const sendSessionGeneration = sessionGeneration;
    const sendingChat = currentChat;
    const userMessage = renderUserMessage(content, []);
    messageInput.value = "";
    messageInput.style.height = "auto";

    sendButton.disabled = true;
    sendButton.setAttribute("aria-busy", "true");
    const typingIndicator = createTypingIndicator();
    messageList.appendChild(typingIndicator);
    scrollToBottom();

    try {
        // 1. Create conversation if needed
        let targetChat = sendingChat;
        if (!targetChat.id) {
            const title = content.slice(0, 28);

            const conversation = await createConversation(title);
            if (sendSessionGeneration !== sessionGeneration || sendId !== activeSendId) return;

            targetChat = {
                ...conversation,
                messages: []
            };

            chats.unshift(targetChat);
            if (currentChat === sendingChat) {
                currentChat = targetChat;
                currentTitle.textContent = conversation.title;
            }

            renderHistory();
        }

        // 2. Send message to Claude

        const assistantMessage = await sendMessage(
            targetChat.id,
            content,
            selectedModelId
        );
        if (sendSessionGeneration !== sessionGeneration || sendId !== activeSendId) return;

        const updatedMessages = [
            ...targetChat.messages,
            {
                role: "user",
                content: content
            },
            assistantMessage
        ];

        targetChat.messages = updatedMessages;
        if (currentChat === targetChat) {
            renderStoredMessages(updatedMessages);
        }

    } catch (error) {
        if (sendSessionGeneration !== sessionGeneration || sendId !== activeSendId) return;
        userMessage.remove();
        if (!messageInput.value) {
            messageInput.value = content;
            messageInput.style.height = "auto";
            messageInput.style.height = Math.min(messageInput.scrollHeight, 140) + "px";
        }

        if (error.status !== 401) {
            console.error("Send message failed:", error);
            alert(error.message || "Unable to send message. Please try again.");
        }

    } finally {
        typingIndicator.remove();
        if (sendSessionGeneration === sessionGeneration && sendId === activeSendId) {
            isSending = false;
            sendButton.disabled = false;
            sendButton.setAttribute("aria-busy", "false");
            messageInput.focus();
        }
    }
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
  const removeButton = event.target.closest(".attachment-remove");
  if (removeButton) {
    const attachment = removeButton.closest(".image-attachment, .file-attachment");
    if (attachment) attachment.remove();
  }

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

refreshConversations = loadConversationsFromDatabase;
loadConversationsFromDatabase(initialConversations);
}