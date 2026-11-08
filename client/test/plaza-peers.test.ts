import { describe, expect, it, vi } from "vitest";
import {
  createPlazaClient,
  parseSSEData,
  PlazaClient,
  PlazaEvent,
} from "../lib/plazaClient";
import { PeerPlayer, RoomActionResponse } from "@shared/api";
import { PeerAvatar } from "../components/VoxelWorld";

/**
 * Mock EventSource implementation for testing SSE connections
 */
class MockEventSource {
  static instances: MockEventSource[] = [];
  url: string;
  onopen: ((event: any) => void) | null = null;
  onmessage: ((event: any) => void) | null = null;
  onerror: ((event: any) => void) | null = null;
  closed = false;

  constructor(url: string) {
    this.url = url;
    MockEventSource.instances.push(this);
  }

  simulateOpen() {
    if (this.onopen) {
      this.onopen({ type: "open" });
    }
  }

  simulateMessage(data: string) {
    if (this.onmessage) {
      this.onmessage({ data });
    }
  }

  simulateError() {
    if (this.onerror) {
      this.onerror({ type: "error" });
    }
  }

  close() {
    this.closed = true;
  }
}

describe("Co-Op Plaza Client & Real-Time Multiplayer Sync", () => {
  // ==========================================
  // 1. SSE Event Parsing
  // ==========================================
  describe("SSE Event Parsing (parseSSEData)", () => {
    it("parses initial_sync payload containing active peers and revision", () => {
      const ssePayload = JSON.stringify({
        verb: "initial_sync",
        peers: [
          {
            id: "kid-1",
            name: "Savanna Leopard",
            skin: "tiger",
            x: 2,
            y: 0,
            z: -1,
            chatBubble: "Jambo!",
            lastActive: 1000,
          },
          {
            id: "kid-2",
            name: "Sky Rocket",
            skin: "rocket",
            x: 4,
            y: 0,
            z: 2,
            lastActive: 2000,
          },
        ],
        rev: 12,
        timestamp: Date.now(),
      });

      const parsed = parseSSEData(`data: ${ssePayload}\n\n`);
      expect(parsed).not.toBeNull();
      expect(parsed?.verb).toBe("initial_sync");
      expect(parsed?.rev).toBe(12);
      expect(parsed?.peers).toHaveLength(2);
      expect(parsed?.peers?.[0].name).toBe("Savanna Leopard");
      expect(parsed?.peers?.[1].skin).toBe("rocket");
    });

    it("parses real-time action events with 'data:' prefix", () => {
      const stepRaw = `data: {"verb":"avatar_step","senderId":"kid-99","senderName":"Giraffe Hero","skin":"giraffe","x":3,"y":0,"z":5,"rev":13}`;
      const parsed = parseSSEData(stepRaw);

      expect(parsed).toEqual({
        verb: "avatar_step",
        senderId: "kid-99",
        senderName: "Giraffe Hero",
        skin: "giraffe",
        x: 3,
        y: 0,
        z: 5,
        rev: 13,
      });
    });

    it("parses chat bubble and voxel actions", () => {
      const chatRaw = `data: {"verb":"chat_bubble","senderId":"kid-42","chat":"Look at my bridge!","rev":14}`;
      const parsedChat = parseSSEData(chatRaw);
      expect(parsedChat?.verb).toBe("chat_bubble");
      expect(parsedChat?.chat).toBe("Look at my bridge!");

      const voxelRaw = `data: {"verb":"voxel_place","senderId":"kid-42","x":1,"y":2,"z":3,"voxelType":"gold","rev":15}`;
      const parsedVoxel = parseSSEData(voxelRaw);
      expect(parsedVoxel?.verb).toBe("voxel_place");
      expect(parsedVoxel?.voxelType).toBe("gold");
      expect(parsedVoxel?.x).toBe(1);
    });

    it("returns null for SSE comments, heartbeats, and invalid input", () => {
      expect(parseSSEData(": welcome to littleminds real-time plaza\n\n")).toBeNull();
      expect(parseSSEData(": heartbeat\n\n")).toBeNull();
      expect(parseSSEData("")).toBeNull();
      expect(parseSSEData("not-a-json")).toBeNull();
      expect(parseSSEData("data: { bad json }")).toBeNull();
      expect(parseSSEData("data: {}")).toBeNull(); // Missing verb
    });
  });

  // ==========================================
  // 2. Peer State Management
  // ==========================================
  describe("Peer State Management", () => {
    it("populates peers from initial_sync and excludes local player by default", () => {
      const client = new PlazaClient({
        roomSlug: "savanna-coop",
        playerId: "me-local",
        playerName: "My Nova",
      });

      const initialPeers: PeerPlayer[] = [
        {
          id: "me-local",
          name: "My Nova",
          skin: "tiger",
          x: 0,
          y: 0,
          z: 0,
          lastActive: 1000,
        },
        {
          id: "peer-1",
          name: "Savanna Friend",
          skin: "bajaj",
          x: 1,
          y: 0,
          z: 2,
          lastActive: 1050,
        },
      ];

      client.handleEvent({
        verb: "initial_sync",
        peers: initialPeers,
        rev: 5,
        timestamp: 2000,
      });

      expect(client.getRevision()).toBe(5);
      const peers = client.getPeers();
      expect(peers).toHaveLength(1);
      expect(peers[0].id).toBe("peer-1");
      expect(peers[0].skin).toBe("bajaj");
      expect(client.getPeer("peer-1")?.name).toBe("Savanna Friend");
      expect(client.getPeer("me-local")).toBeUndefined();
    });

    it("adds new peers when player_join event is received", () => {
      const client = new PlazaClient({
        roomSlug: "savanna-coop",
        playerId: "me-local",
      });

      let updatedPeers: PeerPlayer[] = [];
      client.onPeersChange((peers) => {
        updatedPeers = peers;
      });

      client.handleEvent({
        verb: "player_join",
        senderId: "kid-elephant",
        senderName: "Tembo Coder",
        skin: "elephant",
        x: 3,
        y: 0,
        z: -2,
        timestamp: 3000,
      });

      expect(updatedPeers).toHaveLength(1);
      expect(updatedPeers[0].id).toBe("kid-elephant");
      expect(updatedPeers[0].skin).toBe("elephant");
      expect(updatedPeers[0].x).toBe(3);
    });

    it("updates peer positions on avatar_step events", () => {
      const client = new PlazaClient({
        roomSlug: "savanna-coop",
        playerId: "me-local",
      });

      client.handleEvent({
        verb: "player_join",
        senderId: "kid-rocket",
        senderName: "Star Hopper",
        skin: "rocket",
        x: 0,
        y: 0,
        z: 0,
      });

      client.handleEvent({
        verb: "avatar_step",
        senderId: "kid-rocket",
        x: 4,
        y: 1,
        z: 2,
        timestamp: 4000,
      });

      const peer = client.getPeer("kid-rocket");
      expect(peer).toBeDefined();
      expect(peer?.x).toBe(4);
      expect(peer?.y).toBe(1);
      expect(peer?.z).toBe(2);
      expect(peer?.lastActive).toBe(4000);
    });

    it("attaches chat bubble text to active peers on chat_bubble events", () => {
      const client = new PlazaClient({
        roomSlug: "savanna-coop",
        playerId: "me-local",
      });

      client.handleEvent({
        verb: "player_join",
        senderId: "kid-giraffe",
        senderName: "Twiga Maker",
        skin: "giraffe",
        x: 1,
        y: 0,
        z: 1,
      });

      client.handleEvent({
        verb: "chat_bubble",
        senderId: "kid-giraffe",
        chat: "Can you place a golden voxel here?",
        timestamp: 5000,
      });

      const peer = client.getPeer("kid-giraffe");
      expect(peer?.chatBubble).toBe("Can you place a golden voxel here?");
    });

    it("removes peers when player_leave event is received", () => {
      const client = new PlazaClient({
        roomSlug: "savanna-coop",
        playerId: "me-local",
      });

      client.handleEvent({
        verb: "player_join",
        senderId: "kid-leaver",
        senderName: "Fast Cheetah",
        skin: "tiger",
        x: 0,
        y: 0,
        z: 0,
      });

      expect(client.getPeers()).toHaveLength(1);

      client.handleEvent({
        verb: "player_leave",
        senderId: "kid-leaver",
      });

      expect(client.getPeers()).toHaveLength(0);
      expect(client.getPeer("kid-leaver")).toBeUndefined();
    });

    it("notifies event listeners on all incoming actions", () => {
      const client = new PlazaClient({
        roomSlug: "savanna-coop",
        playerId: "me-local",
      });

      const received: PlazaEvent[] = [];
      const unsubscribe = client.onEvent((evt) => {
        received.push(evt);
      });

      client.handleEvent({ verb: "voxel_place", x: 1, y: 1, z: 1, voxelType: "flower" });
      client.handleEvent({ verb: "voxel_remove", x: 1, y: 1, z: 1 });

      expect(received).toHaveLength(2);
      expect(received[0].verb).toBe("voxel_place");
      expect(received[1].verb).toBe("voxel_remove");

      unsubscribe();
      client.handleEvent({ verb: "avatar_step", senderId: "kid-x" });
      expect(received).toHaveLength(2); // No new events after unsubscribe
    });
  });

  // ==========================================
  // 3. Action Payloads & HTTP Dispatch
  // ==========================================
  describe("Action Payloads & HTTP Dispatch", () => {
    it("formats and dispatches player_join action with default sender details", async () => {
      let dispatchedUrl = "";
      let dispatchedBody: any = null;

      const mockFetch: typeof fetch = vi.fn(async (url: any, init: any) => {
        dispatchedUrl = url;
        dispatchedBody = JSON.parse(init.body);
        const resp: RoomActionResponse = {
          success: true,
          actionId: "act-123",
          rev: 10,
          activePeersCount: 2,
        };
        return new Response(JSON.stringify(resp), { status: 200 });
      });

      const client = new PlazaClient({
        roomSlug: "wonder-room-77",
        playerId: "kid-alpha",
        playerName: "Curious Elephant",
        playerSkin: "elephant",
        fetchFn: mockFetch,
      });

      const res = await client.join({ x: 2, y: 0, z: -3 });

      expect(dispatchedUrl).toBe("/api/room/wonder-room-77/action");
      expect(dispatchedBody).toEqual({
        verb: "player_join",
        senderId: "kid-alpha",
        senderName: "Curious Elephant",
        skin: "elephant",
        x: 2,
        y: 0,
        z: -3,
        voxelType: undefined,
        chat: undefined,
      });
      expect(res.success).toBe(true);
      expect(client.getRevision()).toBe(10);
    });

    it("sends avatar_step, chat_bubble, and voxel actions with correct payloads", async () => {
      const dispatchedBodies: any[] = [];
      const mockFetch: typeof fetch = vi.fn(async (_url: any, init: any) => {
        dispatchedBodies.push(JSON.parse(init.body));
        return new Response(JSON.stringify({ success: true, actionId: "a", rev: 1, activePeersCount: 1 }), {
          status: 200,
        });
      });

      const client = new PlazaClient({
        roomSlug: "room-abc",
        playerId: "kid-1",
        playerSkin: "rocket",
        fetchFn: mockFetch,
      });

      await client.step(5, 0, 8);
      await client.sendChat("Building a pyramid!");
      await client.placeVoxel(5, 1, 8, "gold");
      await client.removeVoxel(5, 1, 8);
      await client.leave();

      expect(dispatchedBodies).toHaveLength(5);
      expect(dispatchedBodies[0].verb).toBe("avatar_step");
      expect(dispatchedBodies[0].x).toBe(5);
      expect(dispatchedBodies[1].verb).toBe("chat_bubble");
      expect(dispatchedBodies[1].chat).toBe("Building a pyramid!");
      expect(dispatchedBodies[2].verb).toBe("voxel_place");
      expect(dispatchedBodies[2].voxelType).toBe("gold");
      expect(dispatchedBodies[3].verb).toBe("voxel_remove");
      expect(dispatchedBodies[4].verb).toBe("player_leave");
    });

    it("throws clear error when room action returns non-ok status", async () => {
      const mockFetch: typeof fetch = vi.fn(async () => {
        return new Response(JSON.stringify({ error: "Room is currently full." }), { status: 400 });
      });

      const client = new PlazaClient({
        roomSlug: "busy-room",
        playerId: "kid-late",
        fetchFn: mockFetch,
      });

      await expect(client.join()).rejects.toThrow("Room is currently full.");
    });
  });

  // ==========================================
  // 4. SSE Stream Lifecycle & Automatic Reconnect
  // ==========================================
  describe("SSE Connection Lifecycle & Automatic Reconnect", () => {
    it("connects to stream endpoint and updates status", () => {
      MockEventSource.instances = [];
      const client = new PlazaClient({
        roomSlug: "safari-hub",
        playerId: "kid-1",
        eventSourceFactory: (url) => new MockEventSource(url),
      });

      expect(client.getStatus()).toBe("disconnected");

      client.connect();
      expect(client.getStatus()).toBe("connecting");

      const es = MockEventSource.instances[0];
      expect(es.url).toBe("/api/room/safari-hub/stream");

      es.simulateOpen();
      expect(client.getStatus()).toBe("connected");
    });

    it("automatically transitions to reconnecting on stream error", () => {
      vi.useFakeTimers();
      MockEventSource.instances = [];

      const client = new PlazaClient({
        roomSlug: "safari-hub",
        playerId: "kid-1",
        reconnectIntervalMs: 500,
        eventSourceFactory: (url) => new MockEventSource(url),
      });

      client.connect();
      const es1 = MockEventSource.instances[0];
      es1.simulateOpen();
      expect(client.getStatus()).toBe("connected");

      // Network drop
      es1.simulateError();
      expect(client.getStatus()).toBe("reconnecting");
      expect(es1.closed).toBe(true);

      // Advance timer for reconnect
      vi.advanceTimersByTime(600);
      expect(MockEventSource.instances).toHaveLength(2);
      expect(client.getStatus()).toBe("connecting");

      const es2 = MockEventSource.instances[1];
      es2.simulateOpen();
      expect(client.getStatus()).toBe("connected");

      vi.useRealTimers();
    });

    it("stops reconnecting and cleans up when disconnect() is called explicitly", () => {
      vi.useFakeTimers();
      MockEventSource.instances = [];

      const client = new PlazaClient({
        roomSlug: "safari-hub",
        playerId: "kid-1",
        eventSourceFactory: (url) => new MockEventSource(url),
      });

      client.connect();
      const es = MockEventSource.instances[0];
      es.simulateOpen();

      client.disconnect();
      expect(client.getStatus()).toBe("disconnected");
      expect(es.closed).toBe(true);

      // Triggering an error after manual disconnect does not schedule reconnect
      es.simulateError();
      vi.advanceTimersByTime(5000);
      expect(MockEventSource.instances).toHaveLength(1);
      expect(client.getStatus()).toBe("disconnected");

      vi.useRealTimers();
    });
  });

  // ==========================================
  // 5. VoxelWorld Peer Avatars Compatibility
  // ==========================================
  describe("VoxelWorld Peer Avatar Compatibility", () => {
    it("supports all 5 character skin archetypes for peers", () => {
      const skins: Array<PeerAvatar["skin"]> = [
        "tiger",
        "bajaj",
        "giraffe",
        "elephant",
        "rocket",
      ];

      const peers: PeerAvatar[] = skins.map((skin, idx) => ({
        id: `peer-${idx}`,
        name: `Friend ${idx}`,
        skin,
        x: idx * 2,
        y: 0,
        z: -idx,
        chatBubble: `Hello from ${skin}!`,
      }));

      expect(peers).toHaveLength(5);
      peers.forEach((peer, i) => {
        expect(peer.skin).toBe(skins[i]);
        expect(peer.chatBubble).toContain(skins[i]);
        expect(typeof peer.x).toBe("number");
        expect(typeof peer.y).toBe("number");
        expect(typeof peer.z).toBe("number");
      });
    });

    it("correctly adapts PeerPlayer from shared contracts to VoxelWorld PeerAvatar", () => {
      const sharedPeer: PeerPlayer = {
        id: "peer-cloud-42",
        name: "Savanna Pilot",
        skin: "rocket",
        x: -3,
        y: 1,
        z: 4,
        chatBubble: "Blast off! 🚀",
        lastActive: Date.now(),
      };

      // Ensure PeerPlayer satisfies PeerAvatar
      const avatarPeer: PeerAvatar = sharedPeer;
      expect(avatarPeer.id).toBe("peer-cloud-42");
      expect(avatarPeer.name).toBe("Savanna Pilot");
      expect(avatarPeer.skin).toBe("rocket");
      expect(avatarPeer.chatBubble).toBe("Blast off! 🚀");
    });
  });
});
