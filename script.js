
const WEBHOOK_URL =
    "http://localhost:5678/webhook/novamart/customer-inquiry";

const customerForm = document.getElementById("supportForm");
const customerFormSection = document.getElementById("customerFormSection");
const chatSection = document.getElementById("chatSection");

const chatMessages = document.getElementById("chatMessages");
const replyForm = document.getElementById("replyForm");
const replyInput = document.getElementById("replyInput");
const replyBtn = document.getElementById("replyBtn");

const customerInfo = document.getElementById("customerInfo");
const chatError = document.getElementById("chatError");

let customer = null;
let conversationStarted = false;

// Display a message in the conversation
function addMessage(message, sender) {
    const messageBox = document.createElement("div");

    messageBox.className =
        sender === "customer"
            ? "message customer-message"
            : "message bot-message";

    const senderLabel = document.createElement("div");
    senderLabel.className = "message-sender";
    senderLabel.textContent =
        sender === "customer" ? "You" : "NovaMart AI";

    const messageText = document.createElement("div");
    messageText.textContent = message;

    messageBox.appendChild(senderLabel);
    messageBox.appendChild(messageText);

    chatMessages.appendChild(messageBox);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show loading indicator
function showTyping() {
    const typing = document.createElement("div");

    typing.id = "typingIndicator";
    typing.className = "typing";
    typing.textContent = "NovaMart is typing...";

    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTyping() {
    document.getElementById("typingIndicator")?.remove();
}

// Send customer message to n8n
async function sendToNovaMart(message) {
    const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            customer_id: customer.customer_id,
            customer_name: customer.customer_name,
            email: customer.email,
            message: message
        })
    });

    if (!response.ok) {
        throw new Error("Request failed: " + response.status);
    }

    const result = await response.text();

    // Display the response returned by n8n
    addMessage(result, "assistant");
}

// Initial customer submission
customerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    customer = {
        customer_id: document.getElementById("customer_id").value.trim(),
        customer_name: document.getElementById("customer_name").value.trim(),
        email: document.getElementById("email").value.trim()
    };

    const firstMessage =
        document.getElementById("message").value.trim();

    const submitBtn = document.getElementById("submitBtn");

    submitBtn.disabled = true;
    submitBtn.textContent = "Connecting...";

    try {
        // Switch from form to conversation
        customerFormSection.hidden = true;
        chatSection.hidden = false;

        customerInfo.textContent =
            customer.customer_name + " • " + customer.email;

        addMessage(firstMessage, "customer");
        showTyping();

        await sendToNovaMart(firstMessage);

        conversationStarted = true;

    } catch (error) {
        hideTyping();
        addMessage(
            "Sorry, we couldn't connect to NovaMart. Please try again.",
            "assistant"
        );
        console.error(error);

    } finally {
        hideTyping();
        submitBtn.disabled = false;
        submitBtn.textContent = "Start Conversation";
    }
});

// Customer follow-up messages
replyForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const message = replyInput.value.trim();

    if (!message || !customer || !conversationStarted) return;

    replyInput.value = "";
    replyBtn.disabled = true;
    chatError.textContent = "";

    addMessage(message, "customer");
    showTyping();

    try {
        await sendToNovaMart(message);

    } catch (error) {
        chatError.textContent =
            "Unable to send your message. Please try again.";

        console.error(error);

    } finally {
        hideTyping();
        replyBtn.disabled = false;
        replyInput.focus();
    }
});
