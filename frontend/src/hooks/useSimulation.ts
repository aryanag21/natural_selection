import { useState, useEffect, useCallback, useRef } from 'react';
import { useWebSocket } from './useWebSocket';

export interface FlySummary {
  id: string;
  position: [number, number, number];
  velocity: [number, number, number];
  speed: number;
  orientation: [number, number, number];
  fear: number;
  urgency: number;
  energy: number;
  fatigue: number;
  generation: number;
  behaviour: string;
  is_alive: boolean;
}

export interface TerminalExplosion {
  id?: string;
  fly_id: string;
  timestamp: number;
  lifespan: number;
  cause: string;
  final_position: [number, number, number];
  final_velocity: [number, number, number];
  final_speed: number;
  final_fear: number;
  final_urgency: number;
  final_energy: number;
  generation: number;
}

export interface SimulationEvent {
  id: string;
  type: 'BIRTH' | 'DEATH' | 'MUTATION' | 'ENVIRONMENT' | 'EXPLOSION';
  timestamp: number;
  fly_id?: string;
  generation?: number;
  title: string;
  description: string;
}

export interface SimulationFrame {
  tick: number;
  time: number;
  is_paused: boolean;
  speed_multiplier: number;
  population_size: number;
  active_flies: FlySummary[];
  terminal_explosions: TerminalExplosion[];
  new_births: FlySummary[];
  metrics: Record<string, any>;
  environment: Record<string, any>;
  events?: SimulationEvent[];
}

export function useSimulation() {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const [currentFrame, setCurrentFrame] = useState<SimulationFrame | null>(null);
  const [metricsHistory, setMetricsHistory] = useState<any[]>([]);
  const [eventsLog, setEventsLog] = useState<SimulationEvent[]>([]);

  useEffect(() => {
    if (!lastMessage) return;

    if (lastMessage.type === 'INITIAL_STATE' || lastMessage.type === 'FRAME_UPDATE') {
      const frame = lastMessage.frame as SimulationFrame;
      setCurrentFrame(frame);

      // Append new discrete events to log
      if (frame.events && frame.events.length > 0) {
        setEventsLog((prev) => {
          const next = [...frame.events!, ...prev];
          return next.slice(0, 150); // Keep latest 150 events
        });
      }

      // Append to metrics history if valid metrics present
      if (frame.metrics && frame.metrics.timestamp !== undefined) {
        setMetricsHistory((prev) => {
          const last = prev[prev.length - 1];
          if (!last || Math.abs(last.timestamp - frame.metrics.timestamp) >= 0.5) {
            const next = [...prev, frame.metrics];
            return next.length > 200 ? next.slice(next.length - 200) : next;
          }
          return prev;
        });
      }
    }
  }, [lastMessage]);

  const togglePause = useCallback(() => {
    if (!currentFrame) return;
    sendMessage({ type: currentFrame.is_paused ? 'RESUME' : 'PAUSE' });
  }, [currentFrame, sendMessage]);

  const reset = useCallback(() => {
    sendMessage({ type: 'RESET' });
    setMetricsHistory([]);
    setEventsLog([]);
  }, [sendMessage]);

  const setSpeed = useCallback((multiplier: number) => {
    sendMessage({ type: 'SET_SPEED', multiplier });
  }, [sendMessage]);

  const requestFlyDetails = useCallback((flyId: string) => {
    sendMessage({ type: 'REQUEST_FLY_DETAILS', fly_id: flyId });
  }, [sendMessage]);

  return {
    isConnected,
    currentFrame,
    metricsHistory,
    eventsLog,
    togglePause,
    reset,
    setSpeed,
    requestFlyDetails,
    sendMessage
  };
}
