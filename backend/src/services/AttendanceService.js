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
        const employeesInside = logs.filter(l => l.direction === 'IN').length - 
                                 logs.filter(l => l.direction === 'OUT').length;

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

            if (latestLog && latestLog.direction === 'IN') {
                inside.push(empData);
            } else {
                outside.push(empData);
            }
        });

        return { inside, outside };
    }
}

module.exports = AttendanceService;