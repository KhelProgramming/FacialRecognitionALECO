const prisma = require('../config/database');

class AttendanceService {

    static async recordTransit(employeeId, direction){
        // record lang to sa database kapag pumasok or lumabas ka ng establishment.
        return await prisma.attendanceLog.create({
            data: {
                employee_id: employeeId,
                direction: direction
            }
        });
    }

    // ==========================================
    // NEW: Handle the Python AI Socket Event
    // ==========================================
    static async processCameraDetection(fullName, cameraLocation) {
        // 1. Find the employee by their first name (Python sends "First Last")
        const firstName = fullName.split(' ')[0];
        const employee = await prisma.employee.findFirst({
            where: { firstName: firstName, isActive: true }
        });

        if (!employee) return null; // Ignore if unregistered

        // 2. Check the database to see if this camera is INNER or OUTER
        const camera = await prisma.cameraConfiguration.findUnique({
            where: { location: cameraLocation }
        });

        if (!camera) return null;

        // 3. Get the employee's very last recorded log
        const lastLog = await prisma.attendanceLog.findFirst({
            where: { employee_id: employee.id },
            orderBy: { timestamp: 'desc' }
        });

        let movementDirection = "UNKNOWN";

        // 4. The Trajectory Logic
        if (lastLog?.direction === 'AT_OUTER' && camera.gateRole === 'INNER_GATE') {
           movementDirection = "ENTERED_CAMPUS";
        } 
        else if (lastLog?.direction === 'AT_INNER' && camera.gateRole === 'OUTER_GATE') {
           movementDirection = "EXITED_CAMPUS";
        }
        else if (camera.gateRole === 'OUTER_GATE') {
           movementDirection = "AT_OUTER";
        }
        else if (camera.gateRole === 'INNER_GATE') {
           movementDirection = "AT_INNER";
        }

        // 5. Anti-Spam: Don't save if they are just standing in front of the same camera
        if (lastLog?.direction === movementDirection) return null;

        return await this.recordTransit(employee.id, movementDirection);
    }

    // for fetching lang to ng logs for today.
    static async getTodayLogs() {
        const startOfDay = new Date();
        startOfDay.setHours(0,0,0,0);

        const logs = await prisma.attendanceLog.findMany({
            where: { timestamp: { gte: startOfDay }},
            include: { employee: true },
            orderBy: { timestamp: 'desc' }
        });

        return logs.map(log => ({
            id: log.id,
            companyId: log.employee.companyId,
            name: `${log.employee.firstName} ${log.employee.lastName}`,
            department: log.employee.department || 'Employee',
            division: log.employee.division || 'N/A',
            direction: log.direction || 'UNKNOWN',
            time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
    }

    // para lang ini duman sa status kang sa establishment if may employees na ba or wala pa.
    static async getStats() {
        const startOfDay = new Date();
        startOfDay.setHours(0,0,0,0);

        const logs = await prisma.attendanceLog.findMany({
            where: { timestamp: { gte: startOfDay }}
        });

        const totalTransits = logs.length;
        
        // UPDATED: Now checks for our new specific entry and exit statuses
        const insideCount = logs.filter(l => ['ENTERED_CAMPUS', 'AT_INNER'].includes(l.direction)).length;
        const outsideCount = logs.filter(l => ['EXITED_CAMPUS'].includes(l.direction)).length;
        
        const employeesInside = insideCount - outsideCount;

        return { totalTransits, employeesInside: Math.max(0, employeesInside) };
    }

    static async getLedgerLogs({ startDate, endDate, searchName }) {
        let whereClause = {};

        // para lang ini sa mga filtering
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

        // para sa pag search lang ini kang names.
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
            take: 1000
        });

        return logs.map(log => ({
            id: log.id,
            companyId: log.employee.companyId,
            name: `${log.employee.firstName} ${log.employee.lastName}`,
            department: log.employee.department || 'Employee',
            division: log.employee.division || 'N/A',
            direction: log.direction || 'UNKNOWN',
            date: new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
    }

    static async getPersonnelStatus() {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const allEmployees = await prisma.employee.findMany({
            where: { isActive: true }
        });

        const todayLogs = await prisma.attendanceLog.findMany({
            where: { timestamp: { gte: startOfDay } },
            orderBy: { timestamp: 'desc' }
        });

        // pang hanap lang to ng latest logs.
        const latestLogs = new Map();
        todayLogs.forEach(log => {
            if (!latestLogs.has(log.employee_id)) {
                latestLogs.set(log.employee_id, log);
            }
        });

        const inside = [];
        const outside = [];

        // sorting based on their direction
        allEmployees.forEach(emp => {
            const latestLog = latestLogs.get(emp.id);
            const empData = {
                id: emp.id,
                companyId: emp.companyId,
                name: `${emp.firstName} ${emp.lastName}`,
                department: emp.department,
                division: emp.division,
                lastSeen: latestLog 
                  ? new Date(latestLog.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                  : 'Not seen today'
            };

            // UPDATED: Use the new direction statuses to determine if they are inside
            if (latestLog && ['ENTERED_CAMPUS', 'AT_INNER'].includes(latestLog.direction)) {
                inside.push(empData);
            } else {
                outside.push(empData);
            }
        });

        return { inside, outside };
    }
}

module.exports = AttendanceService;