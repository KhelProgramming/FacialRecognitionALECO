class MonitoringService {
    static async getTodayLogs() {
        const response = await fetch('http://localhost:3000/api/attendance/today');
        if (!response.ok) throw new Error("Failed to fetch historical logs");
        return await response.json();
    }
}

export default MonitoringService;