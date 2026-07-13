import React, { useState, useEffect } from 'react';
import { AttendanceLedger } from './components/AttendanceLedger';

export default function AttendanceLedgerView() {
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

    const fetchFilteredLogs = async () => {
      setIsLoading(true);
      try {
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

        if (activeSearch.trim() !== '') {
          url += `searchName=${encodeURIComponent(activeSearch)}`;
        }

        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          if (isActive) setLogs(data);
        }
      } catch (error) {
        console.error("Failed to fetch ledger:", error);
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    fetchFilteredLogs();

    return () => {
      isActive = false; 
    };

  }, [activeSearch, dateFilter, customStartDate, customEndDate]); 

  return (
    // THE FIX: Changed from py-6 to a strict h-full flex column so it fits perfectly in the layout
    <div className="h-full w-full flex flex-col max-w-7xl mx-auto">
      <AttendanceLedger>
        
        <AttendanceLedger.Header 
          title="Master Attendance Ledger" 
          subtitle="Complete historical record of all employee facility transit."
        />
        
        <AttendanceLedger.FilterBar 
          inputValue={inputValue}
          onInputChange={setInputValue}
          onSearchSubmit={executeSearch}
          dateFilter={dateFilter}
          onDateFilterChange={setDateFilter}
          customStartDate={customStartDate}
          onCustomStartDateChange={setCustomStartDate}
          customEndDate={customEndDate}
          onCustomEndDateChange={setCustomEndDate}
        />

        {isLoading ? (
          <AttendanceLedger.SkeletonTable rows={6} />
        ) : (
          <AttendanceLedger.Table logs={logs} />
        )}
        
      </AttendanceLedger>
    </div>
  );
}