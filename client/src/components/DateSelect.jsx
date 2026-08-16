import { Calendar } from 'lucide-react';

const DateSelect = ({ dateTime = {}, selectedDate, onSelectDate }) => {
  const dates = Object.keys(dateTime || {});

  return (
    <div id="dateSelect" className="pt-12">
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-xs">
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" /> Choose Date
          </p>
          {selectedDate && (
            <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric"
              })}
            </span>
          )}
        </div>

        {dates.length > 0 ? (
          <div className="flex items-center gap-4 text-sm mt-5 overflow-x-auto pb-2 no-scrollbar">
            <div className="flex flex-nowrap gap-3">
              {dates.map((date) => {
                const dateObj = new Date(date + "T00:00:00");
                const isSelected = selectedDate === date;

                return (
                  <button
                    type="button"
                    onClick={() => onSelectDate && onSelectDate(date)}
                    key={date}
                    className={`flex flex-col items-center justify-center h-16 w-16 aspect-square rounded-2xl cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 font-bold scale-105"
                        : "bg-white border border-slate-200 text-slate-700 hover:border-indigo-400 hover:bg-indigo-50/50"
                    }`}
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
                      {dateObj.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                    <span className="text-lg font-extrabold leading-tight">
                      {dateObj.getDate()}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
                      {dateObj.toLocaleDateString("en-US", { month: "short" })}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-400 mt-4">
            No upcoming shows currently scheduled for this movie.
          </p>
        )}
      </div>
    </div>
  );
};

export default DateSelect;
