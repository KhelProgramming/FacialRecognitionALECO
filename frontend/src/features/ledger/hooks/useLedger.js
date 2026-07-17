import { useState, useEffect } from 'react';
import LedgerService from '../services/LedgerService';

export function useLedger() {
    const [logs, setLogs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [inputValue, setInputValue] = useState('');
    const [activeSearch, setActiveSearch] = useState('');
    const [dateFilter, setDateFilter] = useState('today'); 
    const [customStartDate, setCustomStartDate] = useState('');
    const [customEndDate, setCustomEndDate] = useState('');

    const executeSearch = () => {
        setActiveSearch(inputValue);
    };

    useEffect(() => {
        let isActive = true;

        const fetchLogs = async () => {
            setIsLoading(true);
            try {
                const data = await LedgerService.getLedgerLogs({
                    dateFilter,
                    activeSearch,
                    customStartDate,
                    customEndDate
                });
                
                if (isActive) setLogs(data);
            } catch (error) {
                console.error("Ledger fetch error:", error);
            } finally {
                if (isActive) setIsLoading(false);
            }
        };

        fetchLogs();

        return () => { isActive = false; };
    }, [activeSearch, dateFilter, customStartDate, customEndDate]);

    return {
        logs, isLoading, inputValue, setInputValue,
        dateFilter, setDateFilter, customStartDate, setCustomStartDate,
        customEndDate, setCustomEndDate, executeSearch
    };
}