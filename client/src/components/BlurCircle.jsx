const BlurCircle = ({ top = "auto", left = "auto", right = "auto", bottom = "auto" }) => {
  return (
    <div
      className="absolute -z-10 h-56 w-56 aspect-square rounded-full bg-indigo-300/20 blur-3xl pointer-events-none"
      style={{ top, left, right, bottom }}
    />
  );
};

export default BlurCircle;
