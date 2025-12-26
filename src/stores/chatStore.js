import { create } from "zustand";
// import { persist } from "zustand/middleware";
import { APIURL } from "../settings";
import { useAuthStore } from "./authStore";  //  NEW

// Convert the TypeScript function to JavaScript
export async function fetchResultsStream(
  messages,
  modal,
  signal,
  query,
  data_source,
  onData,
  onStreamChunk,
  onCompletion,
  onReasoningChunk,
  onClearReasoning,
  stream
) {
  try {
    const lastMessage = messages[messages.length - 1];
    const queryText = lastMessage?.content || query || "";



    if (!queryText.trim()) {
      throw new Error("No input provided - query is empty");
    }

    // Check if already aborted before making request
    if (signal.aborted) {

      return;
    }

    const apiUrl = APIURL + "/v1/api/chat";

    const token = localStorage.getItem("token") || "";
    const response = await fetch(apiUrl, {
      method: "POST",
      signal: signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        model: modal,
        data_source: data_source,
        stream: stream,
        query: queryText,
      }),
    });

    // Check if aborted after fetch
    if (signal.aborted) {

      return;
    }



    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`API Error ${response.status}: ${errorText}`);
    }

    // Check if response is SSE
    const contentType = response.headers.get("content-type");
    if (!contentType?.includes("text/event-stream")) {

      const json = await response.json();
      if (json && !signal.aborted) {
        onData(json);
      }
      if (!signal.aborted) {
        onCompletion();
      }
      return;
    }

    // Handle SSE streaming
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error("Response body is not readable");
    }

    let buffer = "";
    let finalData = {};

    while (true) {
      const { done, value } = await reader.read();

      if (done || signal.aborted) {
        break;
      }

      // Decode the chunk
      buffer += decoder.decode(value, { stream: true });

      // Process complete SSE messages (separated by \n\n)
      const lines = buffer.split("\n\n");
      buffer = lines.pop() || ""; // Keep incomplete line in buffer

      for (const line of lines) {
        if (!line.trim() || signal.aborted) continue;

        // SSE messages start with "data: "
        if (line.startsWith("data: ")) {
          try {
            const jsonStr = line.substring(6); // Remove "data: " prefix
            const data = JSON.parse(jsonStr);

            // Handle reasoning chunks
            if (data.reasoning && onReasoningChunk) {
              onReasoningChunk(data.reasoning);
            }

            // Handle clear reasoning signal
            if (data.clear_reasoning && onClearReasoning) {
              onClearReasoning();
            }

            // Handle text chunks
            if (data.text) {
              onStreamChunk(data.text);
            }

// Handle chart data
if (data.chart_data) {
  finalData.chart_data = data.chart_data;
}

// NEW: Capture structured_output during streaming
if (data.structured_output) {
  finalData.structured_output = data.structured_output;
}

// NEW: Capture data array during streaming
if (data.data) {
  finalData.data = data.data;
}

// Handle completion
if (data.done) {
  finalData.result = data.result;
  
  // NEW: Capture all backend fields during streaming
  if (data.structured_output) {
    finalData.structured_output = data.structured_output;
  }
  if (data.data) {
    finalData.data = data.data;
  }
  
  onData(finalData);
  onCompletion();
  return;
}


            // Handle errors
            if (data.error) {
              throw new Error(data.error);
            }
          } catch (parseError) {

          }
        }
      }
    }

    // If we exit the loop without completion, call onCompletion
    if (!signal.aborted) {
      onData(finalData);
      onCompletion();
    }
  } catch (error) {
    if (error.name === "AbortError") {

      return;
    }

    throw error;
  }
}

const useChatStore = create((set, get) => ({
  //  Enhanced chat history structure
  currentUser: null,  // Track logged-in user
  chatHistory: [], // Array of chat sessions
  currentChatId: null, // ID of current active chat
  messages: [], // Current chat messages
  streamable: false,
  isStreaming: false,
  connectionStatus: "disconnected",
  currentController: null,
  reasoningText: "",
  
  //  NEW: Track pending requests per chat
  pendingRequests: new Map(), // { chatId: { controller, status, startTime } }
  
  // NEW: Track which chats have responses loading in background
  loadingChats: new Set(), // Set of chatIds currently loading

createNewChat: (title = null) => {
  const newChatId = `chat_${Date.now()}_${Math.random()
    .toString(36)
    .substr(2, 9)}`;
  const newChat = {
    id: newChatId,
    title: title || "New Chat",
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messageCount: 0,
    //  NEW: Track loading state per chat
    isLoading: false,
    lastError: null,
  };

  set((state) => ({
    chatHistory: [newChat, ...state.chatHistory],
    currentChatId: newChatId,
    messages: [],
  }));

  setTimeout(() => get().saveToLocalStorage(), 100);

  return newChatId;
},


  startNewChatOnLogin: () => {
    const { createNewChat } = get();
    // Always create a fresh chat and make it current
    createNewChat("New Chat");
  },

  loadChat: (chatId) => {
    const { chatHistory } = get();
    const chat = chatHistory.find((c) => c.id === chatId);

    if (chat) {
      set({
        currentChatId: chatId,
        messages: chat.messages || [],
      });
      
      //  NEW: Auto-save after loading chat
      setTimeout(() => get().saveToLocalStorage(), 100);
    }
  },

  updateChatTitle: (chatId, newTitle) => {
    set((state) => ({
      chatHistory: state.chatHistory.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              title: newTitle,
              updatedAt: new Date().toISOString(),
            }
          : chat
      ),
    }));
    
    //  NEW: Auto-save after updating title
    setTimeout(() => get().saveToLocalStorage(), 100);
  },

  deleteChat: (chatId) => {
    const { currentChatId } = get();

    set((state) => {
      const newHistory = state.chatHistory.filter(
        (chat) => chat.id !== chatId
      );

      // If deleting current chat, switch to most recent or create new
      if (currentChatId === chatId) {
        const mostRecent = newHistory[0];
        return {
          chatHistory: newHistory,
          currentChatId: mostRecent?.id || null,
          messages: mostRecent?.messages || [],
        };
      }

      return { chatHistory: newHistory };
    });
    
    //  NEW: Auto-save after deleting chat
    setTimeout(() => get().saveToLocalStorage(), 100);
  },

  //  Auto-save current chat to history
  saveCurrentChatToHistory: () => {
    const { currentChatId, messages, chatHistory } = get();

    if (!currentChatId || messages.length === 0) return;

    // Generate title from first user message
    const firstUserMessage = messages.find((m) => m.type === "user");
    const autoTitle =
      firstUserMessage?.content?.substring(0, 50) +
        (firstUserMessage?.content?.length > 50 ? "..." : "") || "New Chat";

    set((state) => ({
      chatHistory: state.chatHistory.map((chat) =>
        chat.id === currentChatId
          ? {
              ...chat,
              messages: state.messages,
              title: chat.title === "New Chat" ? autoTitle : chat.title,
              updatedAt: new Date().toISOString(),
              messageCount: state.messages.length,
            }
          : chat
      ),
    }));
    
    //  NEW: Auto-save after updating chat history
    setTimeout(() => get().saveToLocalStorage(), 100);
  },

  getChatHistory: () => {
    return get().chatHistory.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  },

  //  Enhanced existing methods
  addMessage: (message) => {
    const { currentChatId } = get();

    // Create new chat if none exists
    if (!currentChatId) {
      get().createNewChat();
    }

    set((state) => ({
      messages: [
        ...state.messages,
        { ...message, id: message.id || `${Date.now()}_${Math.random()}` },
      ],
    }));

    // Auto-save to history after adding message
    setTimeout(() => get().saveCurrentChatToHistory(), 100);
  },

  updateLastMessage: (updates) =>
    set((state) => {
      const messages = [...state.messages];
      if (messages.length > 0) {
        messages[messages.length - 1] = {
          ...messages[messages.length - 1],
          ...updates,
        };
      }
      return { messages };
    }),

  appendToLastBotMessage: (newContent, chartData = null) =>
    set((state) => {
      const messages = [...state.messages];
      const lastBotMessageIndex = messages
        .map((m) => m.type)
        .lastIndexOf("bot");

      if (lastBotMessageIndex !== -1) {
        const lastBotMessage = messages[lastBotMessageIndex];
        messages[lastBotMessageIndex] = {
          ...lastBotMessage,
          content: lastBotMessage.content + "\n\n" + newContent,
          chart_data: chartData || lastBotMessage.chart_data,
          charts: lastBotMessage.charts
            ? [...lastBotMessage.charts, ...(chartData ? [chartData] : [])]
            : chartData
            ? [chartData]
            : undefined,
          timestamp: new Date().toISOString(),
        };
      }
      return { messages };
    }),

  appendStreamingText: (text) =>
    set((state) => {
      const messages = [...state.messages];
      const lastBotMessageIndex = messages
        .map((m) => m.type)
        .lastIndexOf("bot");

      if (lastBotMessageIndex !== -1) {
        const lastBotMessage = messages[lastBotMessageIndex];
        messages[lastBotMessageIndex] = {
          ...lastBotMessage,
          content: (lastBotMessage.content || "") + text,
          timestamp: new Date().toISOString(),
        };
      }
      return { messages };
    }),

  setStreaming: (streaming) => set({ isStreaming: streaming }),

  setConnectionStatus: (status) => set({ connectionStatus: status }),

  setCurrentController: (controller) =>
    set({ currentController: controller }),

  setReasoningText: (text) => set({ reasoningText: text }),

  clearReasoningText: () => set({ reasoningText: "" }),

  setPendingRequest: (chatId, controller, status = 'loading') => {
  set((state) => {
    const pendingRequests = new Map(state.pendingRequests);
    pendingRequests.set(chatId, {
      controller,
      status,
      startTime: Date.now(),
    });
    
    const loadingChats = new Set(state.loadingChats);
    loadingChats.add(chatId);
    
    return { 
      pendingRequests,
      loadingChats,
      // Update chat history to show loading state
      chatHistory: state.chatHistory.map(chat =>
        chat.id === chatId 
          ? { ...chat, isLoading: true, lastError: null }
          : chat
      ),
    };
  });
},

clearPendingRequest: (chatId, error = null) => {
  set((state) => {
    const pendingRequests = new Map(state.pendingRequests);
    pendingRequests.delete(chatId);
    
    const loadingChats = new Set(state.loadingChats);
    loadingChats.delete(chatId);
    
    return { 
      pendingRequests,
      loadingChats,
      // Update chat history to clear loading state
      chatHistory: state.chatHistory.map(chat =>
        chat.id === chatId 
          ? { ...chat, isLoading: false, lastError: error }
          : chat
      ),
    };
  });
},

getPendingRequest: (chatId) => {
  return get().pendingRequests.get(chatId);
},

isResponsePending: (chatId) => {
  return get().loadingChats.has(chatId);
},

//  NEW: Cancel request for specific chat (optional - for Stop button)
cancelChatRequest: (chatId) => {
  const pendingRequest = get().getPendingRequest(chatId);
  
  if (pendingRequest?.controller) {
    
    pendingRequest.controller.abort();
    get().clearPendingRequest(chatId);
    
    // Add cancellation message if it's the current chat
    if (get().currentChatId === chatId) {
      get().updateLastMessage({
        content: get().messages[get().messages.length - 1]?.content + 
          "\n\n[Request cancelled by user]",
        isCancelled: true,
        timestamp: new Date().toISOString(),
      });
    }
  }
},
  // Enhanced clear messages
  clearMessages: () => {
    set({ messages: [] });
  },

  //  NEW: Clear all chats for current user
clearAllChats: () => {
  const username = useAuthStore.getState().username;
  
  if (username) {
    const key = `chat-store-${username}`;

    
    // Clear from localStorage
    localStorage.removeItem(key);
  }
  
  // Reset state
  set({
    chatHistory: [],
    currentChatId: null,
    messages: [],
    streamable: false,
  });
  
  // Create a new empty chat after clearing
  setTimeout(() => {
    get().createNewChat("New Chat");
  }, 100);
},


  cancelCurrentRequest: () => {
    const { currentController } = get();
    if (currentController) {

      currentController.abort();
      get().setCurrentController(null);
      get().setStreaming(false);
      get().setConnectionStatus("cancelled");

      get().updateLastMessage({
        content:
          get().messages[get().messages.length - 1]?.content +
          "\n\n[Request cancelled by user]",
        isCancelled: true,
        timestamp: new Date().toISOString(),
      });
    }
  },

sendMessage: async (message, targetChatId = null) => {
  //  NEW: Use targetChatId or current chat
  const chatId = targetChatId || get().currentChatId;
  
  if (!chatId) {
    
    return;
  }
  
  //  NEW: Cancel only THIS chat's previous request (not all requests)
  const existingRequest = get().getPendingRequest(chatId);
  if (existingRequest) {
    
    existingRequest.controller.abort();
    get().clearPendingRequest(chatId);
  }

  // Create new AbortController for THIS chat
  const controller = new AbortController();
  
  //  NEW: Track this request for this specific chat
  get().setPendingRequest(chatId, controller, 'loading');

  const userMessage = {
    id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: "user",
    content: message,
    timestamp: new Date().toISOString(),
  };

  // Add user message to THIS chat
  get().addMessage(userMessage);

  //  CHANGED: Only set streaming/connection status if it's the CURRENT chat
  const isCurrentChat = chatId === get().currentChatId;
  
  if (isCurrentChat) {
    get().setStreaming(true);
    get().setConnectionStatus("connecting");
  }

  // Create initial bot message placeholder
  const initialBotMessage = {
    id: `bot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: "bot",
    content: "",
    charts: [],
    timestamp: new Date().toISOString(),
  };
  get().addMessage(initialBotMessage);

  try {
    await fetchResultsStream(
      [userMessage],
      "gpt-4",
      controller.signal,
      message,
      "sql",
      
      //  CHANGED: onData callback - save to THIS chat
      (data) => {
        const updates = {
          content: data.result || "",
        };

        if (data.chart_data) {
          const existingCharts = get().messages[get().messages.length - 1]?.charts || [];
          updates.charts = [...existingCharts, data.chart_data];
        }

        if (data.structured_output?.analysis_metadata) {
          const backendMeta = data.structured_output.analysis_metadata;
          const analysis_metadata = {
            ...backendMeta,
            generated_at: backendMeta.generated_at ?? new Date().toISOString(),
          };
          data.structured_output.analysis_metadata = analysis_metadata;
        }

        if (data.structured_output) {
          updates.structured_output = data.structured_output;
        }

        if (data.data) {
          updates.sql_result = data.data;
        }

        if (data.structured_output?.analysis_metadata) {
          updates.analysis_metadata = data.structured_output.analysis_metadata;
        }

        //  NEW: Update message in THIS chat (even if not current)
        get().updateLastMessage(updates);
        
        //  NEW: Log background completion
        if (!isCurrentChat) {
        }
      },

      // onStreamChunk
      (chunk) => {
        get().appendStreamingText(chunk);
      },
      
      //  CHANGED: onCompletion callback
      () => {
        // Clear pending request for THIS chat
        get().clearPendingRequest(chatId);
        
        // Only update UI state if it's the current chat
        if (isCurrentChat) {
          get().setStreaming(false);
          get().setCurrentController(null);
          get().setConnectionStatus("disconnected");
        }

        // Save to history when stream completes
        get().saveCurrentChatToHistory();
        
      },
      
      // onReasoningChunk
      (reasoningChunk) => {
        get().updateLastMessage({
          reasoningText: reasoningChunk,
        });
      },
      
      // onClearReasoning
      () => {
        get().updateLastMessage({
          reasoningText: "",
        });
      },
      
      get().streamable
    );
    
  } catch (error) {
    //  NEW: Handle 502/504 errors specifically
    if (error.name === "AbortError") {
      get().clearPendingRequest(chatId);
      return;
    }

    //  NEW: Enhanced error handling for 502/504
    let errorMessage = `Error: ${error.message}`;
    
    if (error.message.includes('502')) {
      errorMessage = "Server is temporarily unavailable (502). Please try again in a moment.";
    } else if (error.message.includes('504')) {
      errorMessage = "Request timed out (504). The server took too long to respond. Please try again.";
    }

    

    get().updateLastMessage({
      content: errorMessage,
      isError: true,
      errorCode: error.message.match(/\d{3}/)?.[0], // Extract status code
    });

    // Clear pending request with error
    get().clearPendingRequest(chatId, errorMessage);

    if (isCurrentChat) {
      get().setConnectionStatus("error");
    }
    
  } finally {
    // Clear pending request if not already cleared
    get().clearPendingRequest(chatId);
    
    // Only update UI state if it's the current chat
    if (isCurrentChat) {
      get().setCurrentController(null);
      get().setStreaming(false);
      setTimeout(() => {
        if (get().connectionStatus !== "cancelled") {
          get().setConnectionStatus("disconnected");
        }
      }, 1000);
    }
  }
},

  toggleStreamable: () => {
    set((state) => {
      return { streamable: !state.streamable };
    });
    
    //  NEW: Auto-save after toggling streamable
    setTimeout(() => get().saveToLocalStorage(), 100);
  },

  //  NEW: Manual localStorage save method
  saveToLocalStorage: () => {
    const state = get();
    const username = useAuthStore.getState().username;
    
    if (!username) {

      return;
    }
    
    const key = `chat-store-${username}`;
    
    // Only save persisted fields (not transient state like isStreaming)
    const dataToSave = {
      chatHistory: state.chatHistory,
      currentChatId: state.currentChatId,
      messages: state.messages,
      streamable: state.streamable,
      currentUser: username,
    };
    
    try {
      const jsonString = JSON.stringify(dataToSave);
      localStorage.setItem(key, jsonString);

    } catch (error) {

    }
  },

  //  NEW: Manual localStorage load method
  loadFromLocalStorage: () => {
    const username = useAuthStore.getState().username;
    
    if (!username) {

      return;
    }
    
    const key = `chat-store-${username}`;
    
    try {
      const jsonString = localStorage.getItem(key);
      
      if (!jsonString) {

        return;
      }
      
      const data = JSON.parse(jsonString);

      
//  Restore state from localStorage
set({
  chatHistory: data.chatHistory || [],
  currentChatId: data.currentChatId || null,
  messages: data.messages || [],
  streamable: data.streamable || false,
  currentUser: username,
  //  Reset transient state (never persisted)
  isStreaming: false,
  connectionStatus: 'disconnected',
  currentController: null,
  reasoningText: '',
  //  NEW: Reset pending requests (never persisted)
  pendingRequests: new Map(),
  loadingChats: new Set(),
});

      
    } catch (error) {

    }
  },
clearUserData: () => {
  const username = useAuthStore.getState().username;
  if (username) {
    const key = `chat-store-${username}`;
    localStorage.removeItem(key);
  }
  
  //  NEW: Cancel all pending requests before clearing
  const { pendingRequests } = get();
  pendingRequests.forEach((request, chatId) => {
    if (request.controller) {
      request.controller.abort();
    }
  });
  
  set({
    chatHistory: [],
    currentChatId: null,
    messages: [],
    currentUser: null,
    isStreaming: false,
    connectionStatus: 'disconnected',
    currentController: null,
    reasoningText: '',
    //  NEW: Clear pending requests
    pendingRequests: new Map(),
    loadingChats: new Set(),
  });
},

  //  NEW: Switch user and load their data
  setUser: (username) => {

    
    // Clear current state first
    set({
      currentUser: username,
      chatHistory: [],
      currentChatId: null,
      messages: [],
    });
    
    // Load the new user's data
    get().loadFromLocalStorage();
  },
}));

export default useChatStore;

