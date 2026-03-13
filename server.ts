import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";

const db = new Database("database.sqlite");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    city TEXT,
    rating REAL DEFAULT 5.0
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY,
    uploader_id TEXT,
    movie_name TEXT,
    theatre TEXT,
    show_time TEXT,
    seats INTEGER,
    seat_numbers TEXT,
    price TEXT,
    type TEXT, -- 'story' or 'post'
    city TEXT,
    image_url TEXT,
    status TEXT DEFAULT 'AVAILABLE', -- 'AVAILABLE', 'CLAIMED', 'EXPIRED'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(uploader_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    sender_id TEXT,
    receiver_id TEXT,
    ticket_id TEXT,
    content TEXT,
    type TEXT DEFAULT 'text',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer });
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Mock Auth Middleware (for demo purposes, we'll use a header or query param)
  app.use((req, res, next) => {
    const userId = req.headers['x-user-id'] as string;
    if (userId) {
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      if (user) {
        (req as any).user = user;
      }
    }
    next();
  });

  // API Routes
  app.get("/api/cities", (req, res) => {
    const cities = ["Hyderabad", "Mumbai", "Delhi", "Chennai", "Bengaluru", "Pune", "Kolkata", "Ahmedabad"];
    res.json(cities);
  });

  app.post("/api/users/sync", (req, res) => {
    const { id, name, city } = req.body;
    const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    if (!existing) {
      db.prepare("INSERT INTO users (id, name, city) VALUES (?, ?, ?)").run(id, name, city);
    } else {
      db.prepare("UPDATE users SET name = ?, city = ? WHERE id = ?").run(name, city, id);
    }
    res.json({ success: true });
  });

  app.get("/api/tickets", (req, res) => {
    const { city, type } = req.query;
    let query = "SELECT t.*, u.name as uploader_name FROM tickets t JOIN users u ON t.uploader_id = u.id WHERE t.status = 'AVAILABLE'";
    const params: any[] = [];

    if (city) {
      query += " AND t.city = ?";
      params.push(city);
    }
    if (type) {
      query += " AND t.type = ?";
      params.push(type);
    }

    query += " ORDER BY t.created_at DESC";
    const tickets = db.prepare(query).all(...params);
    res.json(tickets);
  });

  app.post("/api/tickets", (req, res) => {
    const { movie_name, theatre, show_time, seats, seat_numbers, price, type, city, image_data, uploader_id } = req.body;
    const id = uuidv4();
    
    // In a real app, we'd save the image to storage. Here we'll just use the base64 or a placeholder.
    const image_url = image_data || `https://picsum.photos/seed/${id}/400/600`;

    db.prepare(`
      INSERT INTO tickets (id, uploader_id, movie_name, theatre, show_time, seats, seat_numbers, price, type, city, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, uploader_id, movie_name, theatre, show_time, seats, seat_numbers, price, type, city, image_url);

    res.json({ id, success: true });
  });

  app.post("/api/tickets/:id/claim", (req, res) => {
    const { id } = req.params;
    const { claimer_id } = req.body;

    const ticket = db.prepare("SELECT * FROM tickets WHERE id = ?").get(id);
    if (!ticket || ticket.status !== 'AVAILABLE') {
      return res.status(400).json({ error: "Ticket not available" });
    }

    db.prepare("UPDATE tickets SET status = 'CLAIMED' WHERE id = ?").run(id);
    
    // Create initial system message
    const msgId = uuidv4();
    db.prepare(`
      INSERT INTO messages (id, sender_id, receiver_id, ticket_id, content, type)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(msgId, 'system', claimer_id, id, `You claimed the ticket for ${ticket.movie_name}!`, 'system');

    // Notify uploader via WS if connected (handled in wss logic)
    broadcast({ type: 'TICKET_CLAIMED', ticketId: id });

    res.json({ success: true, uploader_id: ticket.uploader_id });
  });

  app.get("/api/messages/:ticketId", (req, res) => {
    const { ticketId } = req.params;
    const messages = db.prepare("SELECT * FROM messages WHERE ticket_id = ? ORDER BY created_at ASC").all(ticketId);
    res.json(messages);
  });

  app.get("/api/chats", (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    // Get all unique ticket conversations for this user
    const chats = db.prepare(`
      SELECT DISTINCT t.id as ticket_id, t.movie_name, t.theatre, t.image_url, 
             CASE WHEN t.uploader_id = ? THEN (SELECT name FROM users WHERE id = (SELECT sender_id FROM messages WHERE ticket_id = t.id AND sender_id != ? LIMIT 1))
                  ELSE (SELECT name FROM users WHERE id = t.uploader_id) END as partner_name
      FROM tickets t
      JOIN messages m ON t.id = m.ticket_id
      WHERE t.uploader_id = ? OR m.sender_id = ? OR m.receiver_id = ?
    `).all(userId, userId, userId, userId, userId);
    res.json(chats);
  });

  // WebSocket Logic
  const clients = new Map<string, WebSocket>();

  wss.on("connection", (ws, req) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const userId = url.searchParams.get("userId");
    if (userId) {
      clients.set(userId, ws);
    }

    ws.on("message", (data) => {
      const message = JSON.parse(data.toString());
      if (message.type === 'CHAT_MESSAGE') {
        const { sender_id, receiver_id, ticket_id, content } = message.payload;
        const id = uuidv4();
        db.prepare(`
          INSERT INTO messages (id, sender_id, receiver_id, ticket_id, content)
          VALUES (?, ?, ?, ?, ?)
        `).run(id, sender_id, receiver_id, ticket_id, content);

        const payload = { ...message.payload, id, created_at: new Date().toISOString() };
        
        // Send to receiver if online
        const receiverWs = clients.get(receiver_id);
        if (receiverWs && receiverWs.readyState === WebSocket.OPEN) {
          receiverWs.send(JSON.stringify({ type: 'NEW_MESSAGE', payload }));
        }
        // Echo back to sender
        ws.send(JSON.stringify({ type: 'MESSAGE_SENT', payload }));
      }
    });

    ws.on("close", () => {
      if (userId) clients.delete(userId);
    });
  });

  function broadcast(data: any) {
    const payload = JSON.stringify(data);
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
