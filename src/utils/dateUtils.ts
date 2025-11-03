// Format date to YYYY-MM-DD
export const formatDateToISO = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// Get the day of the week (Sunday = 0, Monday = 1, etc.)
export const getDayOfWeek = (dateStr: string): number => {
  return new Date(dateStr).getDay();
};

// Check if date is today
export const isToday = (dateStr: string): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const date = new Date(dateStr);
  date.setHours(0, 0, 0, 0);
  
  return date.getTime() === today.getTime();
};

// Get formatted date: "Monday, April 28, 2025"
export const getFormattedDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Convert time from 24-hour to 12-hour format with AM/PM
export const formatTime12Hour = (time24: string): string => {
  const [hours, minutes] = time24.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12;
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
};

// Get formatted time range: "9:00 AM - 10:00 AM"
export const getFormattedTimeRange = (startTime: string, endTime: string): string => {
  return `${formatTime12Hour(startTime)} - ${formatTime12Hour(endTime)}`;
};