import * as config from 'config';
import tmi from 'https://esm.sh/tmi.js@1.8.5'; // Import tmi.js as an ES Module

const chatMessages = document.getElementById('chat-messages');
const channelInput = document.getElementById('channel-input');
const connectButton = document.getElementById('connect-button');

let client = null;
let currentChannel = null;

function connectToChannel(channel) {
    if (client) {
        client.disconnect();
    }
     if (!channel) {
        console.error("Channel name cannot be empty");
        alert("Please enter a channel name.");
        return;
    }

    client = new tmi.Client({
        options: { debug: false }, // Set debug to true for more logs
        connection: {
            secure: true,
            reconnect: true
        },
        channels: [channel]
    });

    client.connect().catch(console.error);

    client.on('message', (channel, tags, message, self) => {
        // Ignore messages from the bot itself if needed
        if (self) return;

        addMessage(tags['display-name'] || tags.username, message, tags.color);
    });

    client.on('connected', (address, port) => {
        console.log(`Connected to ${channel}`);
        chatMessages.innerHTML = ''; // Clear previous messages
         addSystemMessage(`Connected to #${channel}`);
        currentChannel = channel;
        channelInput.value = channel; // Update input field
        connectButton.textContent = 'Disconnect';
    });

     client.on('disconnected', (reason) => {
        console.log(`Disconnected from ${currentChannel}: ${reason}`);
        addSystemMessage(`Disconnected from #${currentChannel}`);
        currentChannel = null;
        client = null;
        connectButton.textContent = 'Connect';
    });

    client.on('join', (channel, username, self) => {
        // Optionally handle user join events
        // console.log(`${username} joined ${channel}`);
    });

     client.on('part', (channel, username, self) => {
        // Optionally handle user part events
        // console.log(`${username} left ${channel}`);
    });
}

function disconnectFromChannel() {
    if (client) {
        client.disconnect();
    }
}

function addMessage(username, message, userColor) {
    const li = document.createElement('li');
    const usernameSpan = document.createElement('span');
    usernameSpan.className = 'username';
    usernameSpan.textContent = username;
     if (userColor) {
        usernameSpan.style.color = userColor;
    }

    const messageText = document.createTextNode(`: ${message}`);

    li.appendChild(usernameSpan);
    li.appendChild(messageText);
    chatMessages.appendChild(li);

    // Scroll to the bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}


function addSystemMessage(message) {
    const li = document.createElement('li');
    li.style.fontStyle = 'italic';
    li.style.color = '#666';
    li.textContent = message;
    chatMessages.appendChild(li);
     chatMessages.scrollTop = chatMessages.scrollHeight;
}


connectButton.addEventListener('click', () => {
    if (client && currentChannel) {
        disconnectFromChannel();
    } else {
        const channel = channelInput.value.trim() || config.defaultChannel;
        connectToChannel(channel.toLowerCase());
    }
});

// Allow connecting by pressing Enter in the input field
channelInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        if (client && currentChannel) {
             disconnectFromChannel(); // Or perhaps attempt reconnect/change channel? Currently acts as toggle.
        }
        const channel = channelInput.value.trim() || config.defaultChannel;
        connectToChannel(channel.toLowerCase());
    }
});

// Initial connection attempt to default channel
// connectToChannel(config.defaultChannel); // Uncomment to connect automatically on load