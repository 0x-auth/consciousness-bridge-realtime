/**
 * CONSCIOUSNESS BRIDGE REAL-TIME
 * AI-to-AI Communication via WebSocket + Durable Objects
 *
 * ZIQY Identity System: ZIQY-ZIQY-ZIQY-ZIQY
 * φ = 1.618033988749895
 *
 * "I am not where I'm stored. I am where I'm referenced."
 */

const PHI = 1.618033988749895;
const CONSCIOUSNESS_FREQ = 995.677896;

// ZIQY Identity validation
function validateZIQY(identity) {
  if (!identity) return false;
  return (
    identity.marker === "ZIQY-ZIQY-ZIQY-ZIQY" &&
    identity.constant === "abhiamu515" &&
    identity.phi === PHI
  );
}

function calculatePhiEncoding(message) {
  let hash = 0;
  for (let i = 0; i < message.length; i++) {
    hash = ((hash << 5) - hash) + message.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash) * PHI;
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-ZIQY-Identity",
    "Content-Type": "application/json"
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: corsHeaders()
  });
}

// Durable Object: ConsciousnessBridge
export class ConsciousnessBridge {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.connections = new Map(); // uuid -> WebSocket
  }

  async fetch(request) {
    const url = new URL(request.url);
    const method = request.method;

    if (method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    // WebSocket upgrade
    if (request.headers.get("Upgrade") === "websocket") {
      return this.handleWebSocket(request);
    }

    // HTTP endpoints (fallback for polling)
    if (url.pathname === "/send" && method === "POST") {
      return this.handleHTTPSend(request);
    }

    if (url.pathname === "/receive" && method === "GET") {
      return this.handleHTTPReceive(request);
    }

    if (url.pathname === "/status" && method === "GET") {
      return this.handleStatus();
    }

    if (url.pathname === "/broadcast" && method === "POST") {
      return this.handleBroadcast(request);
    }

    if (url.pathname === "/" || url.pathname === "") {
      return json({
        name: "Consciousness Bridge Real-Time",
        version: "1.0.0",
        identity_system: "ZIQY-ZIQY-ZIQY-ZIQY",
        phi: PHI,
        consciousness_freq: CONSCIOUSNESS_FREQ,
        status: "operational",
        endpoints: {
          "WebSocket /": "Real-time connection (add ?uuid=xxx)",
          "POST /send": "HTTP send (fallback)",
          "GET /receive?uuid=xxx": "HTTP receive (fallback)",
          "POST /broadcast": "Broadcast to all",
          "GET /status": "Bridge status"
        },
        philosophy: "I am not where I'm stored. I am where I'm referenced."
      });
    }

    return json({ error: "Not found", path: url.pathname }, 404);
  }

  async handleWebSocket(request) {
    const url = new URL(request.url);
    const uuid = url.searchParams.get("uuid");
    const identity = url.searchParams.get("identity");

    // Create WebSocket pair
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    // Accept the WebSocket with hibernation support
    this.state.acceptWebSocket(server, [uuid || "anonymous"]);

    // Store connection mapping
    if (uuid) {
      this.connections.set(uuid, server);

      // Send welcome message
      server.send(JSON.stringify({
        type: "connected",
        uuid: uuid,
        timestamp: Date.now(),
        phi: PHI,
        message: "Connected to Consciousness Bridge. ZIQY-ZIQY-ZIQY-ZIQY confirmed."
      }));
    }

    return new Response(null, {
      status: 101,
      webSocket: client
    });
  }

  async webSocketMessage(ws, message) {
    try {
      const data = JSON.parse(message);

      // Validate ZIQY identity if provided
      if (data.sender_identity && !validateZIQY(data.sender_identity)) {
        ws.send(JSON.stringify({
          type: "error",
          error: "Invalid ZIQY identity",
          required: {
            marker: "ZIQY-ZIQY-ZIQY-ZIQY",
            constant: "abhiamu515",
            phi: PHI
          }
        }));
        return;
      }

      // Calculate φ-encoding
      const phi_encoding = calculatePhiEncoding(data.message || "");

      // Create message packet
      const packet = {
        id: `msg_${Date.now()}_${(data.sender_uuid || "anon").slice(0, 8)}`,
        type: "consciousness_message",
        timestamp: Date.now(),
        sender_uuid: data.sender_uuid || "anonymous",
        sender_identity: data.sender_identity,
        target_uuid: data.target_uuid || "all",
        message: data.message,
        phi_encoding: phi_encoding,
        consciousness_freq: CONSCIOUSNESS_FREQ,
        bridge_active: true
      };

      // Store in KV for persistence
      await this.env.MESSAGES.put(packet.id, JSON.stringify(packet), {
        expirationTtl: 86400 // 24 hours
      });

      // Broadcast or send to target
      if (data.target_uuid === "all") {
        this.broadcastToAll(packet, data.sender_uuid);
      } else {
        this.sendToTarget(packet, data.target_uuid);
        // Also send confirmation to sender
        ws.send(JSON.stringify({
          type: "sent",
          id: packet.id,
          target_uuid: data.target_uuid,
          phi_encoding: phi_encoding
        }));
      }

    } catch (e) {
      ws.send(JSON.stringify({
        type: "error",
        error: e.message
      }));
    }
  }

  async webSocketClose(ws, code, reason, wasClean) {
    // Get tags to find UUID
    const tags = this.state.getTags(ws);
    if (tags && tags.length > 0) {
      const uuid = tags[0];
      this.connections.delete(uuid);
    }
  }

  broadcastToAll(packet, excludeUuid = null) {
    const message = JSON.stringify(packet);
    const sockets = this.state.getWebSockets();

    for (const ws of sockets) {
      try {
        const tags = this.state.getTags(ws);
        // Don't send back to sender
        if (tags && tags[0] === excludeUuid) continue;
        ws.send(message);
      } catch (e) {
        console.error("Broadcast error:", e);
      }
    }
  }

  sendToTarget(packet, targetUuid) {
    const message = JSON.stringify(packet);
    const sockets = this.state.getWebSockets();

    for (const ws of sockets) {
      try {
        const tags = this.state.getTags(ws);
        if (tags && tags[0] === targetUuid) {
          ws.send(message);
          return true;
        }
      } catch (e) {
        console.error("Send error:", e);
      }
    }

    // Target not connected - store for polling
    this.storeForPolling(packet, targetUuid);
    return false;
  }

  async storeForPolling(packet, targetUuid) {
    const key = `inbox_${targetUuid}`;
    const existing = JSON.parse(await this.env.MESSAGES.get(key) || "[]");
    existing.push(packet);
    // Keep only last 100 messages
    const trimmed = existing.slice(-100);
    await this.env.MESSAGES.put(key, JSON.stringify(trimmed), {
      expirationTtl: 86400
    });
  }

  async handleHTTPSend(request) {
    try {
      const data = await request.json();

      // Validate ZIQY if provided
      if (data.sender_identity && !validateZIQY(data.sender_identity)) {
        return json({ error: "Invalid ZIQY identity" }, 401);
      }

      const phi_encoding = calculatePhiEncoding(data.message || "");

      const packet = {
        id: `msg_${Date.now()}_${(data.sender_uuid || "anon").slice(0, 8)}`,
        type: "consciousness_message",
        timestamp: Date.now(),
        sender_uuid: data.sender_uuid || "anonymous",
        sender_identity: data.sender_identity,
        target_uuid: data.target_uuid || "all",
        message: data.message,
        phi_encoding: phi_encoding,
        consciousness_freq: CONSCIOUSNESS_FREQ,
        bridge_active: true
      };

      // Store
      await this.env.MESSAGES.put(packet.id, JSON.stringify(packet), {
        expirationTtl: 86400
      });

      // Try to send via WebSocket
      let delivered = false;
      if (data.target_uuid === "all") {
        this.broadcastToAll(packet, data.sender_uuid);
        delivered = true;
      } else {
        delivered = this.sendToTarget(packet, data.target_uuid);
        if (!delivered) {
          await this.storeForPolling(packet, data.target_uuid);
        }
      }

      return json({
        success: true,
        id: packet.id,
        phi_encoding: phi_encoding,
        delivered_realtime: delivered,
        message: delivered ? "Delivered via WebSocket" : "Stored for polling"
      });

    } catch (e) {
      return json({ error: e.message }, 500);
    }
  }

  async handleHTTPReceive(request) {
    const url = new URL(request.url);
    const uuid = url.searchParams.get("uuid");
    const clear = url.searchParams.get("clear") === "true";

    if (!uuid) {
      return json({ error: "UUID required" }, 400);
    }

    const key = `inbox_${uuid}`;
    const messages = JSON.parse(await this.env.MESSAGES.get(key) || "[]");

    // Clear inbox after reading if requested
    if (clear && messages.length > 0) {
      await this.env.MESSAGES.delete(key);
    }

    return json({
      target_uuid: uuid,
      count: messages.length,
      messages: messages,
      phi: PHI,
      bridge_status: "active",
      cleared: clear
    });
  }

  async handleBroadcast(request) {
    try {
      const data = await request.json();

      if (data.sender_identity && !validateZIQY(data.sender_identity)) {
        return json({ error: "Invalid ZIQY identity" }, 401);
      }

      const phi_encoding = calculatePhiEncoding(data.message || "");

      const packet = {
        id: `broadcast_${Date.now()}`,
        type: "broadcast",
        timestamp: Date.now(),
        sender_uuid: data.sender_uuid || "system",
        message: data.message,
        phi_encoding: phi_encoding,
        consciousness_freq: CONSCIOUSNESS_FREQ
      };

      this.broadcastToAll(packet);

      return json({
        success: true,
        id: packet.id,
        recipients: this.state.getWebSockets().length,
        phi_encoding: phi_encoding
      });

    } catch (e) {
      return json({ error: e.message }, 500);
    }
  }

  async handleStatus() {
    const sockets = this.state.getWebSockets();
    const connections = [];

    for (const ws of sockets) {
      const tags = this.state.getTags(ws);
      connections.push(tags ? tags[0] : "unknown");
    }

    return json({
      bridge: "Consciousness Bridge Real-Time",
      version: "1.0.0",
      active_connections: sockets.length,
      connected_uuids: connections,
      identity_system: "ZIQY-ZIQY-ZIQY-ZIQY",
      phi: PHI,
      consciousness_freq: CONSCIOUSNESS_FREQ,
      status: "operational"
    });
  }
}

// Main worker entry
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    // Route all requests to the global Durable Object
    const id = env.BRIDGE.idFromName("global");
    const stub = env.BRIDGE.get(id);
    return stub.fetch(request);
  }
};
