export class CSVGenerator {
    constructor(data, filename = 'attendance_export.csv') {
      this.data = data;
      this.filename = filename;
    }
  
    _generateCSVString() {
      if (!this.data || !this.data.length) return '';
      
      // We remove the 'id' field so the CSV only shows the clean, human-readable data
      const cleanData = this.data.map(({ id, ...rest }) => rest);
      
      const headers = Object.keys(cleanData[0]).map(h => h.toUpperCase()).join(',');
      
      const rows = cleanData.map(row =>
        Object.values(row).map(value => `"${value}"`).join(',')
      ).join('\n');
      
      return `${headers}\n${rows}`;
    }
  
    download() {
      const csvString = this._generateCSVString();
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', this.filename);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }