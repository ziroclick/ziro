import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Button, ScrollView } from 'react-native';
import React, { useEffect, useState, useRef } from 'react';
import ZiroAccessibility from 'ziro-accessibility';

// API URL (Emulator Loopback)
const WS_URL = 'ws://10.0.2.2:8787/api/mobile/ws';

export default function App() {
    const [status, setStatus] = useState('Disconnected');
    const [logs, setLogs] = useState<string[]>([]);
    const ws = useRef<WebSocket | null>(null);
    const [serviceEnabled, setServiceEnabled] = useState(false);

    const addLog = (msg: string) => {
        setLogs(prev => [msg, ...prev].slice(0, 20));
    };

    const connect = () => {
        if (ws.current) ws.current.close();

        addLog(`Connecting to ${WS_URL}...`);
        const socket = new WebSocket(WS_URL);
        ws.current = socket;

        socket.onopen = () => {
            setStatus('Connected');
            addLog('Connected to Brain');
            socket.send(JSON.stringify({
                type: 'AUTH',
                deviceId: 'android_prototype_1',
                timestamp: Date.now()
            }));

            // Start screenshot loop if service enabled
            startScreenshotLoop();
        };

        socket.onmessage = async (e) => {
            try {
                const cmd = JSON.parse(e.data);
                addLog(`CMD: ${cmd.type}`);

                if (cmd.type === 'TAP') {
                    ZiroAccessibility.tap(cmd.params?.x || 0, cmd.params?.y || 0);
                    socket.send(JSON.stringify({ type: 'ACTION_RESULT', actionId: cmd.id, status: 'SUCCESS' }));
                }
            } catch (err) {
                addLog('Error processing command');
            }
        };

        socket.onclose = () => {
            setStatus('Disconnected');
            addLog('Disconnected');
        };

        socket.onerror = (e) => {
            addLog(`Error: ${e.message}`);
        };
    };

    const checkService = () => {
        const enabled = ZiroAccessibility.isEnabled();
        setServiceEnabled(enabled);
        addLog(`Service Enabled: ${enabled}`);
    };

    const startScreenshotLoop = () => {
        // Basic loop: Capture every 5 seconds
        setInterval(async () => {
            if (ws.current?.readyState === WebSocket.OPEN && ZiroAccessibility.isEnabled()) {
                try {
                    addLog('Capturing screen...');
                    const base64 = await ZiroAccessibility.captureScreen();
                    addLog(`Sending screenshot (${base64.length} bytes)`);
                    ws.current.send(JSON.stringify({
                        type: 'SCREENSHOT',
                        deviceId: 'android_prototype_1',
                        payload: { image: base64 }, // TODO: Clean up protocol to match expected format
                        timestamp: Date.now()
                    }));
                } catch (e) {
                    addLog(`Screenshot failed: ${e}`);
                }
            }
        }, 5000);
    };

    useEffect(() => {
        const interval = setInterval(checkService, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Ziro Puppet</Text>
            <Text style={styles.status}>Status: {status}</Text>
            <Text style={{ color: serviceEnabled ? 'green' : 'red', fontWeight: 'bold' }}>
                Accessibility Service: {serviceEnabled ? 'ACTIVE' : 'INACTIVE'}
            </Text>

            <View style={styles.controls}>
                <Button title="Connect" onPress={connect} disabled={status === 'Connected'} />
                <Button title="Test Tap (Self)" onPress={() => ZiroAccessibility.tap(500, 500)} />
            </View>

            <ScrollView style={styles.logs}>
                {logs.map((log, i) => (
                    <Text key={i} style={styles.logItem}>{log}</Text>
                ))}
            </ScrollView>
            <StatusBar style="auto" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        paddingTop: 80,
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    status: {
        fontSize: 18,
        marginBottom: 10,
    },
    controls: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 20,
    },
    logs: {
        flex: 1,
        width: '100%',
        backgroundColor: '#f0f0f0',
        borderRadius: 10,
        padding: 10,
    },
    logItem: {
        fontSize: 12,
        marginBottom: 5,
        fontFamily: 'monospace',
    }
});
