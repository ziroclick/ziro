
/**
 * Ziro Mobile Protocol Types
 * Shared definitions for Client (Android) and Server (API)
 */

export type CommandType = 'TAP' | 'SCROLL' | 'TYPE' | 'HOME' | 'BACK' | 'OPEN_APP';
export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface DeviceCommand {
    id: string;
    type: CommandType;
    params?: {
        x?: number;
        y?: number;
        text?: string;
        direction?: Direction;
        packageName?: string;
        duration?: number;
    };
    timestamp: number;
}

export interface ClientEvent {
    type: 'AUTH' | 'SCREENSHOT' | 'LOG' | 'ACTION_RESULT';
    payload: any;
    deviceId?: string;
    timestamp: number;
}

export interface AuthPayload {
    token: string;
    deviceInfo: {
        model: string;
        androidVersion: string;
        screenWidth: number;
        screenHeight: number;
    };
}

export interface ScreenshotPayload {
    image: string; // Base64
    md5?: string;
}

export interface ActionResultPayload {
    actionId: string;
    status: 'SUCCESS' | 'FAILURE';
    error?: string;
}
