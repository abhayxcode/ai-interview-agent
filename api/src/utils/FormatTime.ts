/**
 * Get formatted date and time for a given ISO string and timezone.
 * @param {string} isoString - The ISO string to be converted.
 * @param {string} timeZone - The IANA timezone string (e.g., "Asia/Kolkata", "Europe/London").
 * @returns {{ date: string, time: string }} - An object containing the formatted date and time.
 */
export const getDateAndTime = (isoString :string, timeZone:string = 'Asia/Kolkata') => {
  const date = new Date(isoString);

  // Format date in the required format
  const formattedDate = new Intl.DateTimeFormat("en-GB", { 
      day: "2-digit", 
      month: "short", 
      year: "numeric", 
      timeZone: timeZone 
  }).format(date);

  // Format time in 12-hour format
  const formattedTime = new Intl.DateTimeFormat("en-GB", { 
      hour: "numeric", 
      minute: "numeric", 
      hour12: true, 
      timeZone: timeZone 
  }).format(date);

  return { date: formattedDate, time: formattedTime };
};


/**
 * Calculate the duration between two ISO string times.
 * @param {string} startTime - The start time in ISO 8601 format.
 * @param {string} endTime - The end time in ISO 8601 format.
 * @returns {{ hours: number, minutes: number, seconds: number }} - An object representing the duration, with hours, minutes, and seconds.
 */
export const calculateDuration = (startTime: string, endTime: string) => {
  // Convert ISO strings to Date objects
  const startDate = new Date(startTime);
  const endDate = new Date(endTime);

  // Calculate the difference in milliseconds
  const durationMs = endDate.getTime() - startDate.getTime();

  // Convert milliseconds to hours, minutes, and seconds
  const hours = Math.floor(durationMs / (1000 * 60 * 60)); // Hours
  const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60)); // Minutes
  const seconds = Math.floor((durationMs % (1000 * 60)) / 1000); // Seconds

  return { hours, minutes, seconds };
};
