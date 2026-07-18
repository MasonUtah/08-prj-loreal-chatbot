/* DOM elements */
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatWindow = document.getElementById("chatWindow");

// Cloudflare Worker URL for the class-hosted proxy
const workerURL = "https://muddy-voice-8782.masonjfox.workers.dev/";

// System message to keep the chatbot focused on skincare
const messages = [
  {
    role: "system",
    content:
      "You are a helpful L'Oréal skincare expert. Only answer questions about skincare. " +
      "If the user asks about something else, tell them you can only help with skincare and recommend L'Oréal skincare products.",
  },
];

// Set initial message
chatWindow.textContent =
  "👋 Hello! I am your L'Oréal skincare expert. Ask me about skincare and I will recommend L'Oréal products.";

/* Handle form submit */
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Get the text the user typed
  const userMessage = userInput.value.trim();
  if (!userMessage) return;

  // Add the user's message to the chat window
  const userBubble = document.createElement("div");
  userBubble.className = "message user-message";
  userBubble.innerHTML = `<strong>You:</strong> ${userMessage}`;
  chatWindow.appendChild(userBubble);

  // Store the user's message in the conversation history
  messages.push({ role: "user", content: userMessage });

  // Add a temporary typing indicator
  const typingBubble = document.createElement("div");
  typingBubble.className = "message assistant-message";
  typingBubble.textContent = "Thinking...";
  chatWindow.appendChild(typingBubble);

  // Clear the input so the user can type again
  userInput.value = "";
  chatWindow.scrollTop = chatWindow.scrollHeight;

  try {
    // Send the full conversation history to the worker URL
    const response = await fetch(workerURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: messages,
      }),
    });

    const data = await response.json();

    // Get the assistant reply from the worker response
    const reply =
      data.choices?.[0]?.message?.content ||
      "Sorry, I did not get a response.";

    // Save the assistant reply so the bot remembers it later
    messages.push({ role: "assistant", content: reply });

    // Replace the typing indicator with the assistant reply
    typingBubble.innerHTML = `<strong>L'Oréal Bot:</strong> ${reply}`;
  } catch (error) {
    typingBubble.className = "message error-message";
    typingBubble.textContent =
      "Sorry, there was a problem connecting. Please try again.";
    console.error("Chat request failed:", error);
  }

  chatWindow.scrollTop = chatWindow.scrollHeight;
});
