import { useEffect, useState } from "react";

// The time where you are, like "3:04 pm", whatever time zone the visitor is in.
function timeIn(zone) {
  return new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" })
    .format(new Date())
    .toLowerCase(); // "3:04 PM" → "3:04 pm"
}

export default function LocalTime({ zone }) {
  const [time, setTime] = useState(() => timeIn(zone));

  // Update when the minute changes: wait until the next whole minute, then every 60 seconds.
  useEffect(() => {
    let repeat;
    const first = setTimeout(() => {
      setTime(timeIn(zone));
      repeat = setInterval(() => setTime(timeIn(zone)), 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      clearTimeout(first);
      clearInterval(repeat);
    };
  }, [zone]);

  return (
    <span className="local-time">
      {" · "}
      <time>{time}</time>
    </span>
  );
}
