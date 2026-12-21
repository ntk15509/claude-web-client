
const SESSION_TOKEN_KEY = "client-session-token";

function getApiConfig() {
    if (import.meta.env.DEV) {
        return { endpoint: "/api/chat-data" };
    }

    if (import.meta.env.PROD) {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
        const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

        if (!supabaseUrl || !publishableKey) {
            throw new ApiError(
                "Production API configuration is missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY.",
                0
            );
        }

        return {
            endpoint: `${supabaseUrl.replace(/\/+$/, "")}/functions/v1/chat-data`,
            publishableKey
        };
    }

    throw new ApiError("Unable to determine the API environment.", 0);
}

export function getSessionToken() {
    return localStorage.getItem(SESSION_TOKEN_KEY);
}

export function logout() {
    localStorage.removeItem(SESSION_TOKEN_KEY);
}

function expireSession() {
    logout();
    window.dispatchEvent(new Event("chat-data:unauthorized"));
}

class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

async function request(action, payload = {}, requiresAuth = true) {
    const { endpoint, publishableKey } = getApiConfig();
    const headers = {
        "Content-Type": "application/json"
    };

    if (publishableKey) {
        headers.apikey = publishableKey;
    }

    if (requiresAuth) {
        const sessionToken = getSessionToken();

        if (!sessionToken) {
            expireSession();
            throw new ApiError("Unauthorized", 401);
        }

        headers.Authorization = `Bearer ${sessionToken}`;
    }

    const response = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({
            action,
            ...payload
        })
    });

    let result;
    try {
        result = await response.json();
    } catch {
        throw new ApiError(`Request failed: ${response.status}`, response.status);
    }

    if (!response.ok || !result.success) {
        if (response.status === 401 && requiresAuth) {
            expireSession();
        }

        throw new ApiError(
            result.error || `Request failed: ${response.status}`,
            response.status
        );
    }

    return result.data;
}

export async function login(accessKey) {
    const data = await request("login", { accessKey }, false);

    if (typeof data?.sessionToken !== "string" || !data.sessionToken) {
        throw new Error("The login response did not contain a session token.");
    }

    localStorage.setItem(SESSION_TOKEN_KEY, data.sessionToken);
    return data;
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

export function sendMessage(conversationId, content, modelId) {
    return request("send", {
        conversationId,
        content,
        model: modelId
    });
}