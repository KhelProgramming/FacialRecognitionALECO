class LedgerService {

    static async getLedgerLogs(filters = {}) {

        const { dateFilter, activeSearch, customStartDate, customEndDate } = filters;
        
        let url = 'http://localhost:3000/api/attendance/ledger?';

        if (dateFilter === 'today') {
            const today = new Date().toISOString().split('T')[0]; 
            url += `startDate=${today}&`;
        } else if (dateFilter === 'week') {
            const lastWeek = new Date();
            lastWeek.setDate(lastWeek.getDate() - 7);
            url += `startDate=${lastWeek.toISOString().split('T')[0]}&`;
        } else if (dateFilter === 'custom') {
            if (customStartDate) url += `startDate=${customStartDate}&`;
            if (customEndDate) url += `endDate=${customEndDate}&`;
        }

        if (activeSearch && activeSearch.trim() !== '') {
            url += `searchName=${encodeURIComponent(activeSearch)}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch ledger logs');
        
        return await response.json();
        
    }

}

export default LedgerService;