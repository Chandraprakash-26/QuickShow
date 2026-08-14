const timeFormat = (minutes) => {
  if (!minutes || isNaN(minutes)) return "N/A";
  const hours = Math.floor(minutes / 60);
  const minutesRemainder = minutes % 60;
  if (hours === 0) return `${minutesRemainder}m`;
  return `${hours}h ${minutesRemainder}m`;
};

export default timeFormat;
