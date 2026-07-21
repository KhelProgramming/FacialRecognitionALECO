import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import MonitoringService from '../services/MonitoringService';

export function useMonitoringSocket() {
    const [logs, setLogs] = useState([]);
    const [activeTransits, setActiveTransits] = useState({});

    useEffect(() => {
        // 1. Fetch historical data on mount
        const fetchLogs = async () => {
            try {
                const historicalData = await MonitoringService.getTodayLogs();
                setLogs(historicalData);
            } catch (error) {
                console.error("Failed to fetch historical logs:", error);
            }
        };
        fetchLogs();

        // 2. Safely initialize the WebSocket connection
        const socket = io('http://localhost:3000');

        socket.on('new_detection', (incomingLog) => {
            setLogs((prevLogs) => [incomingLog, ...prevLogs]);
        });

        socket.on('transit_start', (personData) => {
            setActiveTransits((prev) => ({
                ...prev,
                [personData.id]: personData
            }));
        });

        socket.on('transit_end', (data) => {
            setActiveTransits((prev) => {
                const newState = { ...prev };
                delete newState[data.id];
                return newState;
            });
        });

        // Clean up the socket if the user leaves the page
        return () => {
            socket.disconnect();
        };
    }, []);

    // 3. Process the raw state into clean arrays for the UI
    const allTransits = Object.values(activeTransits);
    
    // FIX: Match the exact database location string "OUTER"
    const headingInTransits = allTransits
        .filter(person => person.source === 'OUTER')
        .sort((a, b) => b.lastSeen - a.lastSeen) 
        .slice(0, 5); 
    
    // FIX: Match the exact database location string "INNER"
    const headingOutTransits = allTransits
        .filter(person => person.source === 'INNER')
        .sort((a, b) => b.lastSeen - a.lastSeen) 
        .slice(0, 5); 

    return {
        logs,
        headingInTransits,
        headingOutTransits
    };
}