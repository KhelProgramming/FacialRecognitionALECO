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
                
                // Keep uppercase purely for backend math, DO NOT send this to React
                const sourceLogic = cameraLocation.toUpperCase();

                try {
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

                    if (this.activeTransits.has(empId)) {
                        const transit = this.activeTransits.get(empId);

                        // SCENARIO A: Crossed the threshold!
                        if (transit.sourceLogic !== sourceLogic) {
                            
                            clearTimeout(transit.timeoutId);
                            this.activeTransits.delete(empId);
                            
                            const direction = transit.sourceLogic === 'OUTER' ? 'IN' : 'OUT';
                            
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

                            console.log(`[SUCCESS] ${displayName} successfully headed ${direction}!`);
                        
                        } else {
                            // SCENARIO B: Lingering
                            clearTimeout(transit.timeoutId);
                            transit.timeoutId = setTimeout(() => {
                                this.activeTransits.delete(empId);
                                this.io.emit('transit_end', { id: empId });
                            }, 30000);
                            
                            this.activeTransits.set(empId, { sourceLogic, timeoutId: transit.timeoutId });

                            // EMIT EXACT ORIGINAL CASING TO REACT
                            this.io.emit('transit_start', { 
                                id: empId, 
                                name: displayName, 
                                department: employee.department || 'Employee',
                                source: cameraLocation.toUpperCase() === 'OUTER' ? 'Outer Camera' : 'Inner Camera',
                                timestamp: new Date().getTime() 
                            });
                        }
                    } else {
                        // SCENARIO C: New entry
                        const timeoutId = setTimeout(() => {
                            this.activeTransits.delete(empId);
                            this.io.emit('transit_end', { id: empId });
                        }, 30000);

                        this.activeTransits.set(empId, { sourceLogic, timeoutId });

                        // EMIT EXACT ORIGINAL CASING TO REACT
                        this.io.emit('transit_start', { 
                            id: empId, 
                            name: displayName, 
                            department: employee.department || 'Employee',
                            source: cameraLocation, // <--- MUST BE ORIGINAL CASING
                            timestamp: new Date().getTime() 
                        });
                        
                        console.log(`[LOBBY] ${displayName} detected at ${cameraLocation}. Timer started.`);
                    }
                } catch (error) {
                    console.error("[SOCKET ERROR]", error);
                }
            });
        });
    }
}

module.exports = TransitSocketService;