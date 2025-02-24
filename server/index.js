const express = require('express');
const { Client } = require('whatsapp-web.js');
const { LocalAuth } = require('whatsapp-web.js');
const fs = require('fs');
const cors = require("cors");
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "http://localhost:5173", credentials: true }
});

app.use(express.json());
app.use(cors({ credentials: true, origin: "http://localhost:5173" }));

const clients = {};

class CustomLocalAuth extends LocalAuth {
    async logout() {
        try {
            await this.client.destroy();
            fs.rm(this.userDataDir, { recursive: true, force: true }, (err) => {
                if (err) {
                    throw new Error(err);
                } else {
                    console.log('Session deleted!');
                    console.log('Disconnected!');
                }
            });
        } catch (error) {
            console.error('Error during logout:', error);
            throw error;
        }
    }
}

const initializeClient = (userId, socket) => {
    if (clients[userId]) {
        console.log(`User ${userId} is already logged in.`);
        socket.emit("status", { status: "READY" });
        return;
    }

    const client = new Client({
        authStrategy: new CustomLocalAuth({ clientId: userId }),
        puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] },
    });

    client.on('qr', async (qr) => {
        console.log(`QR received for user ${userId}`);
        socket.emit("qr", { userId, qrCode: qr });
    });

    client.on('ready', () => {
        console.log(`WhatsApp is ready for ${userId}!`);
        socket.emit("status", { status: "READY",userId });
    });

    client.on('disconnected', (reason) => {
        console.log(`${userId} disconnected: ${reason}`);
        socket.emit("status", { status: "DISCONNECTED" });
        delete clients[userId];
    });

    client.on('auth_failure', () => {
        console.log(`Auth Failed for ${userId}!`);
        socket.emit("status", { status: "AUTH_FAILED" });
        delete clients[userId];
    });

    client.initialize();
    clients[userId] = client;
};

// **Socket.IO Connection**
io.on("connection", (socket) => {
    console.log("A user connected.");

    socket.on("login", (userId) => {
        console.log(`Starting login for ${userId}`);
        initializeClient(userId, socket);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected.");
    });
});

// **Send Message API**
app.post('/send-message/:userId', async (req, res) => {
    const userId = req.params.userId;
    console.log(req.body)
    const { phoneNumber, message } = req.body;

    if (!clients[userId]) {
        return res.status(400).json({ error: 'User not logged in' });
    }
    if (!phoneNumber || !message) {
        return res.status(400).json({ error: 'Phone number and message are required' });
    }

    try {
        const response = await clients[userId].sendMessage(phoneNumber + '@c.us', message);
        res.json({ success: true, message: 'Message sent', response });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to send message', error });
    }
});

// **Logout API**
app.get('/logout/:userId', async (req, res) => {
    const userId = req.params.userId;
    if (clients[userId]) {
        await clients[userId].logout();
        clients[userId].destroy();
        delete clients[userId];
        res.json({ success: true, message: `User ${userId} logged out.` });
    } else {
        res.status(400).json({ error: 'User not logged in' });
    }
});

// **Start the Server**
server.listen(3000, () => {
    console.log(`Server is running on http://localhost:3000`);
});
