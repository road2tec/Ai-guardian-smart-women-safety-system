import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { getSocket } from '../services/socketService';

export const LIVE_LOCATION_TASK = 'ai-guardian-live-location';

let activeSessionRef: string | null = null;

export function setActiveLocationSessionId(sessionId: string | null) {
  activeSessionRef = sessionId;
}

if (!TaskManager.isTaskDefined(LIVE_LOCATION_TASK)) {
  TaskManager.defineTask(LIVE_LOCATION_TASK, async ({ data, error }) => {
    if (error || !activeSessionRef) {
      return;
    }
    const payload = data as { locations?: Location.LocationObject[] } | undefined;
    const latest = payload?.locations?.[0];
    if (!latest) {
      return;
    }
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit('location:update', {
        sessionId: activeSessionRef,
        lat: latest.coords.latitude,
        lng: latest.coords.longitude,
        accuracy: latest.coords.accuracy ?? undefined,
        speed: latest.coords.speed ?? undefined,
        heading: latest.coords.heading ?? undefined,
      });
    }
  });
}
