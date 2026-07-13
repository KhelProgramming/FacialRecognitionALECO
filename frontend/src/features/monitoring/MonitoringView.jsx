import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { MonitoringDashboard } from './components/MonitoringDashboard';

export default function MonitoringView() {
  const [logs, setLogs] = useState([]);
  const [activeTransits, setActiveTransits] = useState({});

  useEffect(() => {
    const fetchTodayLogs = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/attendance/today');
        if (response.ok) {
          const historicalData = await response.json();
          setLogs(historicalData);
        }
      } catch (error) {
        console.error("Failed to fetch historical logs:", error);
      }
    };

    fetchTodayLogs();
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

    return () => {
      socket.disconnect();
    };
  }, []);

  // 1. Convert the state dictionary into an array
  const allTransits = Object.values(activeTransits);
  
  // 2. Filter for Camera 1, sort by most recently seen, and limit to top 5
  const headingInTransits = allTransits
    .filter(person => person.source === 'Outer Camera' || person.source === 'Camera 1')
    .sort((a, b) => b.lastSeen - a.lastSeen) // Newest at the top!
    .slice(0, 5); // Prevents the container from overflowing
  
  // 3. Filter for Camera 2, sort by most recently seen, and limit to top 5
  const headingOutTransits = allTransits
    .filter(person => person.source === 'Inner Camera' || person.source === 'Camera 2')
    .sort((a, b) => b.lastSeen - a.lastSeen) // Newest at the top!
    .slice(0, 5); // Prevents the container from overflowing

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      <MonitoringDashboard>
        
        <MonitoringDashboard.Header 
          title="Security Monitoring" 
          subtitle="Dual-camera directional flow and real-time attendance tracking."
        />

        <MonitoringDashboard.Grid>
          
          <div className="lg:col-span-2 flex flex-col gap-6 h-full min-h-0">
            <MonitoringDashboard.CameraBox 
              title="Camera 1: Outer Entrance" 
              feedUrl="http://localhost:5000/video_feed/outer"
              placeholderText="Outer Camera Offline"
              transits={headingInTransits}
              transitDirection="Heading In:"
            />
            
            <MonitoringDashboard.CameraBox 
              title="Camera 2: Inner Lobby" 
              feedUrl="http://localhost:5000/video_feed/inner"
              placeholderText="Inner Camera Offline"
              transits={headingOutTransits}
              transitDirection="Heading Out:"
            />
          </div>
          
          <div className="lg:col-span-1 flex flex-col h-full min-h-0">
            <MonitoringDashboard.LogFeed logs={logs} />
          </div>

        </MonitoringDashboard.Grid>

      </MonitoringDashboard>
    </div>
  );
}