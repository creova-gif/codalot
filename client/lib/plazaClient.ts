import { PeerPlayer, RoomActionPayload, RoomActionResponse, RoomActionVerb } from "@shared/api";

export type PlazaConnectionStatus = "disconnected" | "connecting" | "connected" | "reconnecting";

export interface PlazaEvent {
  verb: RoomActionVerb | "initial_sync";
  senderId?: string;
  senderName?: string;
  skin?: string;
  x?: number;
  y?: number;
  z?: number;
  voxelType?: string;
  chat?: string;
  rev?: number;
  timestamp?: number;
  peers?: PeerPlayer[];
}

export interface PlazaClientOptions {
  roomSlug: string;
  playerId: string;
  playerName?: string;
  playerSkin?: "tiger" | "bajaj" | "giraffe" | "elephant" | "rocket" | string;
  autoConnect?: boolean;
  reconnectIntervalMs?: number;
  maxReconnectAttempts?: number;
  baseUrl?: string;
  eventSourceFactory?: (url: string) => any;
  fetchFn?: typeof fetch;
  includeSelfInPeers?: boolean;
}

/**
 * Safely parses an SSE data payload string into a typed PlazaEvent.
 * Handles both raw "data: {...}\n\n" lines and pre-stripped JSON strings.
 */
export function parseSSEData(raw: string): PlazaEvent | null {
  if (!raw || typeof raw !== "string") return null;

  try {
    let clean = raw.trim();
    if (clean.startsWith("data:")) {
      clean = clean.replace(/^data:\s*/, "").trim();
    }
    if (!clean || clean.startsWith(":")) {
      // SSE comment or heartbeat ping
      return null;
    }

    const parsed = JSON.parse(clean);
    if (!parsed || typeof parsed !== "object" || !parsed.verb) {
      return null;
    }
    return parsed as PlazaEvent;
  } catch {
    return null;
  }
}

/**
 * Client-side Real-Time Multiplayer Plaza Controller
 * Handles SSE streams from /api/room/:roomSlug/stream and action posts to /api/room/:roomSlug/action.
 */
export class PlazaClient {
  readonly roomSlug: string;
  readonly playerId: string;
  playerName: string;
  playerSkin: string;

  private baseUrl: string;
  private reconnectIntervalMs: number;
  private maxReconnectAttempts: number;
  private includeSelfInPeers: boolean;

  private status: PlazaConnectionStatus = "disconnected";
  private peers = new Map<string, PeerPlayer>();
  private revision = 0;
  private reconnectAttempts = 0;
  private reconnectTimer: any = null;
  private eventSource: any = null;
  private manualDisconnect = false;

  // Serverless fallback: SSE can't fan out across function instances,
  // so after a few failed stream attempts we poll /peers instead.
  private connectTimeout: any = null;
  private pollTimer: any = null;
  private heartbeatTimer: any = null;
  private pollingMode = false;
  private lastX = 0;
  private lastY = 0;
  private lastZ = 0;
  private static readonly SSE_ATTEMPTS_BEFORE_POLLING = 3;
  private static readonly CONNECT_TIMEOUT_MS = 8000;
  private static readonly POLL_INTERVAL_MS = 4000;
  private static readonly HEARTBEAT_MS = 45000;

  private peerListeners = new Set<(peers: PeerPlayer[]) => void>();
  private eventListeners = new Set<(event: PlazaEvent) => void>();
  private statusListeners = new Set<(status: PlazaConnectionStatus) => void>();

  private eventSourceFactory: (url: string) => any;
  private fetchFn: typeof fetch;

  constructor(options: PlazaClientOptions) {
    this.roomSlug = options.roomSlug;
    this.playerId = options.playerId;
    this.playerName = options.playerName || "Safari Explorer";
    this.playerSkin = options.playerSkin || "tiger";
    this.baseUrl = options.baseUrl || "";
    this.reconnectIntervalMs = options.reconnectIntervalMs ?? 2000;
    this.maxReconnectAttempts = options.maxReconnectAttempts ?? 8;
    this.includeSelfInPeers = options.includeSelfInPeers ?? false;

    this.eventSourceFactory =
      options.eventSourceFactory ||
      ((url: string) => {
        if (typeof window !== "undefined" && window.EventSource) {
          return new window.EventSource(url);
        }
        if (typeof EventSource !== "undefined") {
          return new EventSource(url);
        }
        throw new Error("EventSource is not supported in this runtime environment.");
      });

    this.fetchFn =
      options.fetchFn ||
      ((url, init) => {
        if (typeof window !== "undefined" && window.fetch) {
          return window.fetch(url, init);
        }
        return fetch(url, init);
      });

    if (options.autoConnect) {
      this.connect();
    }
  }

  // ==========================================
  // Connection Management & SSE Stream
  // ==========================================

  public connect(): void {
    if (this.status === "connected" || this.status === "connecting") {
      return;
    }

    this.manualDisconnect = false;
    this.clearReconnectTimer();
    this.setStatus("connecting");

    const streamUrl = `${this.baseUrl}/api/room/${encodeURIComponent(this.roomSlug)}/stream`;

    try {
      this.eventSource = this.eventSourceFactory(streamUrl);

      // Buffered/proxied transports (e.g. serverless) never fire onopen —
      // treat a hanging connect as a failed attempt so we fall back to polling.
      this.connectTimeout = setTimeout(() => {
        this.closeEventSource();
        this.scheduleReconnect();
      }, PlazaClient.CONNECT_TIMEOUT_MS);

      this.eventSource.onopen = () => {
        this.clearConnectTimeout();
        this.reconnectAttempts = 0;
        this.setStatus("connected");
        this.startHeartbeat();
      };

      this.eventSource.onmessage = (event: MessageEvent | { data: string }) => {
        const parsed = parseSSEData(event.data);
        if (parsed) {
          this.handleEvent(parsed);
        }
      };

      this.eventSource.onerror = () => {
        if (this.manualDisconnect) return;
        this.clearConnectTimeout();
        this.closeEventSource();
        this.scheduleReconnect();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  public disconnect(): void {
    this.manualDisconnect = true;
    this.pollingMode = false;
    this.clearReconnectTimer();
    this.clearConnectTimeout();
    this.stopPolling();
    this.stopHeartbeat();
    this.closeEventSource();
    this.setStatus("disconnected");
  }

  private clearConnectTimeout(): void {
    if (this.connectTimeout) {
      clearTimeout(this.connectTimeout);
      this.connectTimeout = null;
    }
  }

  private closeEventSource(): void {
    if (this.eventSource) {
      try {
        if (typeof this.eventSource.close === "function") {
          this.eventSource.close();
        }
      } catch {}
      this.eventSource = null;
    }
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.manualDisconnect) return;

    const attemptCap = Math.min(this.maxReconnectAttempts, PlazaClient.SSE_ATTEMPTS_BEFORE_POLLING);
    if (this.reconnectAttempts >= attemptCap) {
      this.startPolling();
      return;
    }

    this.setStatus("reconnecting");
    this.reconnectAttempts++;

    const delay = Math.min(
      this.reconnectIntervalMs * Math.pow(1.5, this.reconnectAttempts - 1),
      20000
    );

    this.clearReconnectTimer();
    this.reconnectTimer = setTimeout(() => {
      if (!this.manualDisconnect) {
        this.connect();
      }
    }, delay);
  }

  // ==========================================
  // Polling Fallback (serverless transports) + Presence Heartbeat
  // ==========================================

  private startPolling(): void {
    if (this.manualDisconnect || this.pollingMode) return;
    this.pollingMode = true;
    this.setStatus("connected");
    this.startHeartbeat();

    const poll = async () => {
      if (this.manualDisconnect || !this.pollingMode) return;
      try {
        const url = `${this.baseUrl}/api/room/${encodeURIComponent(this.roomSlug)}/peers`;
        const res = await this.fetchFn(url);
        if (res.ok) {
          const data = await res.json();
          if (typeof data.rev === "number") this.revision = data.rev;
          this.replacePeers(Array.isArray(data.peers) ? data.peers : []);
        }
      } catch {}
      if (!this.manualDisconnect && this.pollingMode) {
        this.pollTimer = setTimeout(poll, PlazaClient.POLL_INTERVAL_MS);
      }
    };
    poll();
  }

  private stopPolling(): void {
    this.pollingMode = false;
    if (this.pollTimer) {
      clearTimeout(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private replacePeers(peers: PeerPlayer[]): void {
    this.peers.clear();
    for (const peer of peers) {
      if (this.includeSelfInPeers || peer.id !== this.playerId) {
        this.peers.set(peer.id, { ...peer });
      }
    }
    this.notifyPeers();
  }

  // Keeps the peer record fresh (server treats >3min idle as offline),
  // and doubles as the presence write on polling transports.
  private startHeartbeat(): void {
    if (this.heartbeatTimer) return;
    this.heartbeatTimer = setInterval(() => {
      if (this.manualDisconnect) return;
      this.step(this.lastX, this.lastY, this.lastZ).catch(() => {});
    }, PlazaClient.HEARTBEAT_MS);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // ==========================================
  // Event Processing & Peer State
  // ==========================================

  public handleEvent(event: PlazaEvent): void {
    if (typeof event.rev === "number") {
      this.revision = event.rev;
    }

    switch (event.verb) {
      case "initial_sync": {
        this.peers.clear();
        if (Array.isArray(event.peers)) {
          for (const peer of event.peers) {
            if (this.includeSelfInPeers || peer.id !== this.playerId) {
              this.peers.set(peer.id, { ...peer });
            }
          }
        }
        this.notifyPeers();
        break;
      }

      case "player_join": {
        if (!event.senderId) break;
        if (!this.includeSelfInPeers && event.senderId === this.playerId) break;

        this.peers.set(event.senderId, {
          id: event.senderId,
          name: event.senderName || "Safari Explorer",
          skin: event.skin || "tiger",
          x: typeof event.x === "number" ? event.x : 0,
          y: typeof event.y === "number" ? event.y : 0,
          z: typeof event.z === "number" ? event.z : 0,
          chatBubble: event.chat,
          lastActive: event.timestamp || Date.now(),
        });
        this.notifyPeers();
        break;
      }

      case "player_leave": {
        if (!event.senderId) break;
        if (this.peers.has(event.senderId)) {
          this.peers.delete(event.senderId);
          this.notifyPeers();
        }
        break;
      }

      case "avatar_step": {
        if (!event.senderId) break;
        if (!this.includeSelfInPeers && event.senderId === this.playerId) break;

        const existing = this.peers.get(event.senderId);
        if (existing) {
          if (typeof event.x === "number") existing.x = event.x;
          if (typeof event.y === "number") existing.y = event.y;
          if (typeof event.z === "number") existing.z = event.z;
          if (event.skin) existing.skin = event.skin;
          existing.lastActive = event.timestamp || Date.now();
        } else {
          this.peers.set(event.senderId, {
            id: event.senderId,
            name: event.senderName || "Safari Explorer",
            skin: event.skin || "tiger",
            x: event.x ?? 0,
            y: event.y ?? 0,
            z: event.z ?? 0,
            chatBubble: event.chat,
            lastActive: event.timestamp || Date.now(),
          });
        }
        this.notifyPeers();
        break;
      }

      case "chat_bubble": {
        if (!event.senderId) break;
        if (!this.includeSelfInPeers && event.senderId === this.playerId) break;

        const peer = this.peers.get(event.senderId);
        if (peer) {
          peer.chatBubble = event.chat;
          peer.lastActive = event.timestamp || Date.now();
          this.notifyPeers();
        }
        break;
      }

      case "voxel_place":
      case "voxel_remove": {
        // Voxel landscape changes pass through to event listeners
        break;
      }
    }

    this.notifyEvent(event);
  }

  // ==========================================
  // Action Dispatch (HTTP POST)
  // ==========================================

  public async sendAction(
    action: Partial<RoomActionPayload> & { verb: RoomActionVerb }
  ): Promise<RoomActionResponse> {
    const payload: RoomActionPayload = {
      verb: action.verb,
      senderId: action.senderId || this.playerId,
      senderName: action.senderName || this.playerName,
      skin: action.skin || this.playerSkin,
      x: action.x,
      y: action.y,
      z: action.z,
      voxelType: action.voxelType,
      chat: action.chat,
    };

    const actionUrl = `${this.baseUrl}/api/room/${encodeURIComponent(this.roomSlug)}/action`;
    const res = await this.fetchFn(actionUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Action failed with status ${res.status}`);
    }

    const data: RoomActionResponse = await res.json();
    if (typeof data.rev === "number") {
      this.revision = data.rev;
    }
    return data;
  }

  public join(coords?: { x?: number; y?: number; z?: number; skin?: string }): Promise<RoomActionResponse> {
    if (coords?.skin) this.playerSkin = coords.skin;
    this.lastX = coords?.x ?? 0;
    this.lastY = coords?.y ?? 0;
    this.lastZ = coords?.z ?? 0;
    return this.sendAction({
      verb: "player_join",
      skin: this.playerSkin,
      x: this.lastX,
      y: this.lastY,
      z: this.lastZ,
    });
  }

  public leave(): Promise<RoomActionResponse> {
    return this.sendAction({
      verb: "player_leave",
    });
  }

  public step(x: number, y: number, z: number, skin?: string): Promise<RoomActionResponse> {
    if (skin) this.playerSkin = skin;
    this.lastX = x;
    this.lastY = y;
    this.lastZ = z;
    return this.sendAction({
      verb: "avatar_step",
      skin: this.playerSkin,
      x,
      y,
      z,
    });
  }

  public sendChat(chat: string): Promise<RoomActionResponse> {
    return this.sendAction({
      verb: "chat_bubble",
      chat,
    });
  }

  public placeVoxel(x: number, y: number, z: number, voxelType = "grass"): Promise<RoomActionResponse> {
    return this.sendAction({
      verb: "voxel_place",
      x,
      y,
      z,
      voxelType,
    });
  }

  public removeVoxel(x: number, y: number, z: number): Promise<RoomActionResponse> {
    return this.sendAction({
      verb: "voxel_remove",
      x,
      y,
      z,
    });
  }

  // ==========================================
  // State Accessors & Subscriptions
  // ==========================================

  public getPeers(): PeerPlayer[] {
    return Array.from(this.peers.values());
  }

  public getPeer(id: string): PeerPlayer | undefined {
    return this.peers.get(id);
  }

  public getStatus(): PlazaConnectionStatus {
    return this.status;
  }

  public getRevision(): number {
    return this.revision;
  }

  public onPeersChange(callback: (peers: PeerPlayer[]) => void): () => void {
    this.peerListeners.add(callback);
    callback(this.getPeers());
    return () => {
      this.peerListeners.delete(callback);
    };
  }

  public onEvent(callback: (event: PlazaEvent) => void): () => void {
    this.eventListeners.add(callback);
    return () => {
      this.eventListeners.delete(callback);
    };
  }

  public onStatusChange(callback: (status: PlazaConnectionStatus) => void): () => void {
    this.statusListeners.add(callback);
    callback(this.status);
    return () => {
      this.statusListeners.delete(callback);
    };
  }

  private setStatus(status: PlazaConnectionStatus): void {
    if (this.status !== status) {
      this.status = status;
      this.statusListeners.forEach((listener) => {
        try {
          listener(status);
        } catch {}
      });
    }
  }

  private notifyPeers(): void {
    const list = this.getPeers();
    this.peerListeners.forEach((listener) => {
      try {
        listener(list);
      } catch {}
    });
  }

  private notifyEvent(event: PlazaEvent): void {
    this.eventListeners.forEach((listener) => {
      try {
        listener(event);
      } catch {}
    });
  }
}

export function createPlazaClient(options: PlazaClientOptions): PlazaClient {
  return new PlazaClient(options);
}
