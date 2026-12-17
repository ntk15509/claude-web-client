
const ENDPOINT = "/api/chat-data";

async function request(action, payload = {}) {
    const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            action,
            ...payload
        })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.error || `Request failed: ${response.status}`
        );
    }

    return result.data;
}

// Create conversation
export function createConversation(title) {
    return request("create", { title });
}

// Get conversation list
export function getConversations() {
    return request("list");
}

// Get message history
export function getMessages(conversationId) {
    return request("history", { conversationId });
}

// Save message
export function addMessage(conversationId, role, content) {
    return request("add", {
        conversationId,
        role,
        content
    });
}

// Rename conversation
export function renameConversation(conversationId, title) {
    return request("rename", {
        conversationId,
        title
    });
}

// Delete conversation
export function deleteConversation(conversationId) {
    return request("delete", {
        conversationId
    });
}

export async function sendMessage(conversationId, content) {
  const response = await fetch("/api/chat-data", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      action: "send",
      conversationId,
      content
    })
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.error || "Failed to send message");
  }

  return result.data;
}