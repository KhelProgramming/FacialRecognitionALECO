const AttendanceService = require('../services/AttendanceService');

const getTodayLogs = async (req, res) => {

    try {
        // request lang to sa service natin para kunin yung logs for today.
        const formattedLogs = await AttendanceService.getTodayLogs();
        return res.status(200).json(formattedLogs);screenX

    } catch (error) {
        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }

};

const getAttendanceStats = async (req, res) => {
    
    try {
        // request lang din to para ma check yung sa establishment na mga employees.
        const stats = await AttendanceService.getStats();
        return res.status(200).json(stats);

    } catch (error) {
        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }

};

const getLedgerLogs = async (req, res) => {
    
    try {

        // filters lang to based sa browser nila
        const { startDate, endDate, searchName } = req.query;
        
        // pasa lang sa service para ma process.
        const formattedLogs = await AttendanceService.getLedgerLogs({ startDate, endDate, searchName });
        return res.status(200).json(formattedLogs);


    } catch (error) {
        return res.status(500).json({
            error: "Internal Server Error."
        });
    }

}

const getPersonnelStatus = async (req, res) => {

    try {
        
        const status = await AttendanceService.getPersonnelStatus();
        return res.status(200).json(status);

    } catch (error) {
        return res.status(500).json({
            error: 'Internal Server Error.'
        });
    }

}


module.exports = { getTodayLogs, getAttendanceStats, getLedgerLogs, getPersonnelStatus };