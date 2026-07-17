import React from 'react';
import { MonitoringDashboard } from './components/MonitoringDashboard';
import { useMonitoringSocket } from './hooks/useMonitoringSocket';

export default function MonitoringView() {
  // Grab the clean data directly from our Socket Controller!
  const { logs, headingInTransits, headingOutTransits } = useMonitoringSocket();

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