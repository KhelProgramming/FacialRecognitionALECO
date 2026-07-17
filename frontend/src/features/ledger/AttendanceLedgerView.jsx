import React from 'react';
import { AttendanceLedger } from './components/AttendanceLedger';
import { useLedger } from './hooks/useLedger'; 

export default function AttendanceLedgerView() {
  const {
      logs, isLoading, inputValue, setInputValue,
      dateFilter, setDateFilter, customStartDate, setCustomStartDate,
      customEndDate, setCustomEndDate, executeSearch
  } = useLedger();

  return (
    <div className="h-full w-full flex flex-col max-w-7xl mx-auto">
      <AttendanceLedger>
        
        <AttendanceLedger.Header 
          title="Master Attendance Ledger" 
          subtitle="Complete historical record of all employee facility transit."
          logs={logs} 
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