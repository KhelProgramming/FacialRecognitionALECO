const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const transitLobby = {};

const logAttendance = async (req, res) => {
    try {
        const { fullName, cameraLocation, direction = "UNKNOWN" } = req.body; 
        
        if (!fullName || !cameraLocation) {
            return res.status(400).json({ error: "Missing fullName or cameraLocation from payload." });
        }

        const nameParts = fullName.split(" ");
        const first = nameParts[0];
        const last = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";

        const employee = await prisma.employee.findFirst({
            where: {
                firstName: { contains: first, mode: 'insensitive' },
                lastName: { contains: last, mode: 'insensitive' },
                isActive: true
            }
        });

        if (!employee) {
            console.log(`\n[WARNING] Unrecognized face: ${fullName}`);
            return res.status(404).json({ error: "Employee not found." });
        }

        const empId = employee.id;
        const displayName = `${employee.firstName} ${employee.lastName}`;
        const io = req.app.get('io'); 

        if (transitLobby[empId]) {
            const previousLocation = transitLobby[empId].source;

            if (previousLocation !== cameraLocation) {
                clearTimeout(transitLobby[empId].timeoutId);
                delete transitLobby[empId]; 

                const calcDirection = previousLocation === 'OUTER' ? 'IN' : 'OUT';

                const newLog = await prisma.attendanceLog.create({
                    data: {
                        employee_id: empId,
                        direction: calcDirection
                    }
                });

                console.log(`\n[ATTENDANCE SUCCESS] ${displayName} crossed the threshold!`);

                io.emit('new_detection', {
                    id: newLog.id,
                    companyId: employee.companyId, // <--- ADDED
                    name: displayName,
                    department: employee.department || 'Employee',
                    division: employee.division || 'N/A',
                    direction: calcDirection,
                    time: new Date(newLog.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                });

                io.emit('transit_end', { id: empId });

                return res.status(200).json({ message: "Sequence logged.", log: newLog });
            } else {
                clearTimeout(transitLobby[empId].timeoutId);
                transitLobby[empId].timeoutId = setTimeout(() => {
                    delete transitLobby[empId];
                    io.emit('transit_end', { id: empId });
                }, 30000);
                
                return res.status(200).json({ message: `Timer reset.` });
            }
        } else {
            const timeoutId = setTimeout(() => {
                delete transitLobby[empId];
                io.emit('transit_end', { id: empId });
            }, 30000); 

            transitLobby[empId] = { source: cameraLocation, timeoutId: timeoutId };
            
            console.log(`\n[SEQUENCE STARTED] ${displayName} entered the transit lobby.`);
            
            io.emit('transit_start', {
                id: empId,
                name: displayName,
                department: employee.department || 'Employee',
                source: cameraLocation,
                timestamp: new Date().getTime()
            });

            return res.status(200).json({ message: "Sequence started." });
        }
    } catch (error) {
        console.error("[ERROR]", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const getTodayLogs = async (req, res) => {
    try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const logs = await prisma.attendanceLog.findMany({
            where: { timestamp: { gte: startOfDay } },
            include: { employee: true },
            orderBy: { timestamp: 'desc' }
        });

        const formattedLogs = logs.map(log => ({
            id: log.id,
            companyId: log.employee.companyId, // <--- ADDED
            name: `${log.employee.firstName} ${log.employee.lastName}`,
            department: log.employee.department || 'Employee',
            division: log.employee.division || 'N/A',
            direction: log.direction || 'UNKNOWN',
            time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));

        return res.status(200).json(formattedLogs);
    } catch (error) {
        console.error("[ERROR]", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const getLedgerLogs = async (req, res) => {
    try {
        const { startDate, endDate, searchName } = req.query;
        let whereClause = {};

        if (startDate || endDate) {
            whereClause.timestamp = {};
            if (startDate) {
                whereClause.timestamp.gte = new Date(startDate); 
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                whereClause.timestamp.lte = end;
            }
        }

        if (searchName) {
            whereClause.employee = {
                OR: [
                    { firstName: { contains: searchName, mode: 'insensitive' } },
                    { lastName: { contains: searchName, mode: 'insensitive' } }
                ]
            };
        }

        const logs = await prisma.attendanceLog.findMany({
            where: whereClause,
            include: { employee: true },
            orderBy: { timestamp: 'desc' },
            take: 1000 // Safety limit
        });

        const formattedLogs = logs.map(log => ({
            id: log.id,
            companyId: log.employee.companyId, // <--- ADDED
            name: `${log.employee.firstName} ${log.employee.lastName}`,
            department: log.employee.department || 'Employee',
            division: log.employee.division || 'N/A',
            direction: log.direction || 'UNKNOWN',
            date: new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));

        return res.status(200).json(formattedLogs);
    } catch (error) {
        console.error("[ERROR] Failed to fetch ledger:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const getAttendanceStats = async (req, res) => {
    try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const logs = await prisma.attendanceLog.findMany({
            where: { timestamp: { gte: startOfDay } }
        });

        const totalTransits = logs.length;
        const employeesInside = logs.filter(l => l.direction === 'IN').length - 
                                 logs.filter(l => l.direction === 'OUT').length;

        return res.status(200).json({
            totalTransits,
            employeesInside: Math.max(0, employeesInside) 
        });
    } catch (error) {
        console.error("[ERROR] Failed to fetch stats:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const getPersonnelStatus = async (req, res) => {
    try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const allEmployees = await prisma.employee.findMany({
            where: { isActive: true}
        });

        const todayLogs = await prisma.attendanceLog.findMany({
            where: { timestamp: { gte: startOfDay } },
            orderBy: { timestamp: 'desc' }
        });

        const latestLogs = new Map();
        todayLogs.forEach(log => {
            if (!latestLogs.has(log.employee_id)) {
                latestLogs.set(log.employee_id, log);
            }
        });

        const inside = [];
        const outside = [];

        allEmployees.forEach(emp => {
            const latestLog = latestLogs.get(emp.id);
            const empData = {
                id: emp.id,
                companyId: emp.companyId, // <--- ADDED
                name: `${emp.firstName} ${emp.lastName}`,
                department: emp.department,
                division: emp.division,
                lastSeen: latestLog 
                  ? new Date(latestLog.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                  : 'Not seen today'
            };

            if (latestLog && latestLog.direction === 'IN') {
                inside.push(empData);
            } else {
                outside.push(empData);
            }
        });

        return res.status(200).json({ inside, outside });
    } catch (error) {
        console.error("[ERROR] Failed to fetch personnel status:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

module.exports = { logAttendance, getTodayLogs, getLedgerLogs, getAttendanceStats, getPersonnelStatus };