import { useState } from "react";
import "../styles/Calendar.css";

function Calendar() {
  const today = new Date();

  const [displayDate, setDisplayDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );

  const year = displayDate.getFullYear();
  const month = displayDate.getMonth();

  const currentDay = today.getDate();
  const isCurrentMonth =
    year === today.getFullYear() && month === today.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;

  const monthName = displayDate.toLocaleDateString("es-ES", {
    month: "long",
    year: "numeric",
  });

  const changeMonth = (offset) => {
    setDisplayDate(new Date(year, month + offset, 1));
  };

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button
          className="calendar-nav"
          onClick={() => changeMonth(-1)}
          aria-label="Mes anterior"
        >
          &#8249;
        </button>

        <h3>{monthName}</h3>

        <button
          className="calendar-nav"
          onClick={() => changeMonth(1)}
          aria-label="Mes siguiente"
        >
          &#8250;
        </button>
      </div>

      <div className="calendar-grid">
        {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((day) => (
          <div className="calendar-weekday" key={day}>
            {day}
          </div>
        ))}

        {Array.from({ length: firstDay }).map((_, index) => (
          <div key={`empty-${index}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = index + 1;

          return (
            <div
              key={day}
              className={`calendar-day ${
                isCurrentMonth && day === currentDay ? "today" : ""
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Calendar;
