import axios from './axios';

export const reportApi = {
  // Download Attendance Report
  downloadAttendanceReport: async (month: number, year: number): Promise<void> => {
    const response = await axios.get(
      `/reports/attendance/download?month=${month}&year=${year}`,
      { responseType: 'blob' }
    );

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `attendance-report-${month}-${year}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  // Download Salary Report
  downloadSalaryReport: async (month: number, year: number): Promise<void> => {
    const response = await axios.get(
      `/reports/salary/download?month=${month}&year=${year}`,
      { responseType: 'blob' }
    );

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `salary-report-${month}-${year}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};