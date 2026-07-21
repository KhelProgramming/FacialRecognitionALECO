const prisma = require('../config/database');
const AttendanceService = require('../services/AttendanceService');

class TransitSocketService {
    constructor(io) {
        this.io = io;
        this.activeTransits = new Map();
        this.startDailyResetJob();
        this.initializeEvents();
    }

    startDailyResetJob() {
        setInterval(() => {
            const now = new Date();
            // Resets all stranded lobby sessions at 6:00 AM every day
            if (now.getHours() === 6 && now.getMinutes() === 0) {
                this.activeTransits.forEach((_, empId) => {
                    this.io.emit('transit_end', { id: empId });
                });
                this.activeTransits.clear();
            }
        }, 60000);
    }

    initializeEvents() {
        this.io.on('connection', (socket) => {
            console.log(`[WEBSOCKET] React Dashboard connected: ${socket.id}`);

            socket.on('camera_detect', async (data) => {
                const { fullName, cameraLocation } = data;
                
                if (!fullName || !cameraLocation) return;
                
                try {
                    // ==========================================
                    // 1. THE DATABASE LOOKUP
                    // Fetch if this specific camera is an OUTER_GATE or INNER_GATE
                    // ==========================================
                    const camera = await prisma.cameraConfiguration.findUnique({
                        where: { location: cameraLocation }
                    });

                    if (!camera) {
                        console.log(`[WARNING] Camera ${cameraLocation} not found in database.`);
                        return; 
                    }

                    const currentGateRole = camera.gateRole; 

                    // ==========================================
                    // 2. FIND THE EMPLOYEE
                    // ==========================================
                    const nameParts = fullName.trim().split(/\s+/);
                    const firstName = nameParts[0];
                    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

                    const employee = await prisma.employee.findFirst({
                        where: {
                            firstName: { contains: firstName, mode: 'insensitive' },
                            lastName: { contains: lastName, mode: 'insensitive' },
                            isActive: true
                        }
                    });

                    if (!employee) return;

                    const empId = employee.id;
                    const displayName = `${employee.firstName} ${employee.lastName}`;

                    // ==========================================
                    // 3. THE TRANSIT LOBBY LOGIC
                    // ==========================================
                    if (this.activeTransits.has(empId)) {
                        const transit = this.activeTransits.get(empId);

                        // SCENARIO A: CROSSED THE THRESHOLD!
                        if (transit.gateRole !== currentGateRole) {
                            
                            clearTimeout(transit.timeoutId);
                            this.activeTransits.delete(empId);
                            
                            let direction = "UNKNOWN";
                            if (transit.gateRole === 'OUTER_GATE' && currentGateRole === 'INNER_GATE') {
                                direction = 'ENTERED_CAMPUS';
                            } else if (transit.gateRole === 'INNER_GATE' && currentGateRole === 'OUTER_GATE') {
                                direction = 'EXITED_CAMPUS';
                            }
                            
                            this.io.emit('transit_end', { id: empId });

                            const newLog = await AttendanceService.recordTransit(empId, direction);

                            this.io.emit('new_detection', {
                                id: newLog.id,
                                companyId: employee.companyId, 
                                name: displayName,
                                department: employee.department || 'Employee',
                                division: employee.division || 'N/A',
                                direction: direction, 
                                time: new Date(newLog.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            });

                            console.log(`[SUCCESS] ${displayName} successfully ${direction}!`);
                        
                        } else {
                            // SCENARIO B: LINGERING AT THE SAME GATE TYPE
                            clearTimeout(transit.timeoutId);
                            
                            transit.timeoutId = setTimeout(() => {
                                this.activeTransits.delete(empId);
                                this.io.emit('transit_end', { id: empId });
                                
                                const singleGateDirection = transit.gateRole === 'OUTER_GATE' ? 'AT_OUTER' : 'AT_INNER';
                                AttendanceService.recordTransit(empId, singleGateDirection).catch(console.error);

                            }, 30000);
                            
                            this.activeTransits.set(empId, { gateRole: currentGateRole, timeoutId: transit.timeoutId });

                            // THE FIX: Always use cameraLocation so it stays as "OUTER" or "INNER"
                            this.io.emit('transit_start', { 
                                id: empId, 
                                name: displayName, 
                                department: employee.department || 'Employee',
                                source: cameraLocation, 
                                timestamp: new Date().getTime() 
                            });
                        }
                    } else {
                        // SCENARIO C: NEW ENTRY INTO THE LOBBY
                        const timeoutId = setTimeout(() => {
                            this.activeTransits.delete(empId);
                            this.io.emit('transit_end', { id: empId });
                            
                            const singleGateDirection = currentGateRole === 'OUTER_GATE' ? 'AT_OUTER' : 'AT_INNER';
                            AttendanceService.recordTransit(empId, singleGateDirection).catch(console.error);

                        }, 30000);

                        this.activeTransits.set(empId, { gateRole: currentGateRole, timeoutId });

                        this.io.emit('transit_start', { 
                            id: empId, 
                            name: displayName, 
                            department: employee.department || 'Employee',
                            source: cameraLocation, 
                            timestamp: new Date().getTime() 
                        });
                        
                        console.log(`[LOBBY] ${displayName} detected at ${cameraLocation} (${currentGateRole}). Timer started.`);
                    }
                } catch (error) {
                    console.error("[SOCKET ERROR]", error);
                }
            });
        });
    }
}

module.exports = TransitSocketService;