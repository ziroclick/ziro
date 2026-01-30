
import { Hono } from 'hono';
import { Env } from '@ziro/types';
import { DeviceCommand, ClientEvent } from './types';
import { LMStudioVisionService } from './ai/vision-service';
import { LMStudioDecisionEngine } from './ai/decision-engine';

// In-memory store for active connections (Prototype only - per isolate)
const activeConnections = new Map<string, WebSocket>();
const visionService = new LMStudioVisionService();
const decisionEngine = new LMStudioDecisionEngine();

const mobileControlRouter = new Hono<{ Bindings: Env }>();

/**
 * WebSocket Endpoint for Devices
 * Endpoint: /api/mobile/ws
 */
mobileControlRouter.get('/ws', async (c) => {
    const upgradeHeader = c.req.header('Upgrade');
    if (!upgradeHeader || upgradeHeader !== 'websocket') {
        return c.text('Expected Upgrade: websocket', 426);
    }

    const { 0: client, 1: server } = new WebSocketPair();
    if (!server || !client) {
        return c.text('WebSocket setup failed', 500);
    }

    server.accept();

    // Handle incoming messages
    server.addEventListener('message', async (event) => {
        try {
            const data = JSON.parse(event.data as string) as ClientEvent;

            if (data.type === 'AUTH') {
                // Authenticate device
                // TODO: Validate token against DB
                const deviceId = data.deviceId || 'unknown_device';
                activeConnections.set(deviceId, server);
                console.log(`[MobileControl] Device connected: ${deviceId}`);

                // Ack
                server.send(JSON.stringify({ type: 'AUTH_SUCCESS', message: 'Connected to Ziro Brain' }));
            } else if (data.type === 'SCREENSHOT') {
                // Handle screenshot upload (e.g. send to AI queue)
                console.log(`[MobileControl] Received screenshot from ${data.deviceId}`);

                // 1. Analyze Screen
                const uiState = await visionService.analyze(data.payload.image);

                // 2. Decide Action (with hardcoded objective for prototype)
                const command = await decisionEngine.decide("Post Hello World", uiState, data.deviceId || 'unknown');

                // 3. Send Command
                if (command) {
                    console.log(`[MobileControl] Sending command: ${command.type}`);
                    server.send(JSON.stringify(command));
                }
            }
        } catch (e) {
            console.error('[MobileControl] Error parsing message:', e);
        }
    });

    server.addEventListener('close', () => {
        console.log('[MobileControl] Client disconnected');
        // Cleanup would go here (need deviceId reference)
    });

    return new Response(null, {
        status: 101,
        webSocket: client,
    });
});

/**
 * Command Injection Endpoint (for Admin/AI)
 * POST /api/mobile/command
 */
mobileControlRouter.post('/command', async (c) => {
    const body = await c.req.json<{ deviceId: string; command: DeviceCommand }>();
    const { deviceId, command } = body;

    const ws = activeConnections.get(deviceId);
    if (!ws) {
        return c.json({ success: false, error: 'Device not connected (or connected to different isolate)' }, 404);
    }

    ws.send(JSON.stringify(command));
    return c.json({ success: true, message: 'Command sent' });
});

/**
 * List Active Devices (Debug)
 */
mobileControlRouter.get('/devices', (c) => {
    return c.json({
        devices: Array.from(activeConnections.keys()),
        count: activeConnections.size
    });
});

export { mobileControlRouter };
