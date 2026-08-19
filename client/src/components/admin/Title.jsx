const Title = ({ text1, text2 }) => {
  return (
    <h1 className='text-2xl font-black text-slate-900 tracking-tight'>
      {text1} <span className="text-indigo-600">{text2}</span>
    </h1>
  );
};

export default Title;
