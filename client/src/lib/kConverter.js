export const kConverter = (num) => {
  if (!num || isNaN(num)) return "0";
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "k";
  } else {
    return num.toString();
  }
};
