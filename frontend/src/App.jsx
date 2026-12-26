import { useState, useEffect } from "react";

//we use useEffect to fetch the data, useState to store the data, and map() to display the data.
//App() is a JavaScript function that returns the user interface.
function App() {
  const [monitors, setMonitors] = useState([]);

  useEffect(() => {
    async function fetchMonitors() {
      const response = await fetch("/monitors");
      const data = await response.json();

      setMonitors(data);
    }

    fetchMonitors();
  }, []);

  return (
    <div>
      <h1>Uptime Monitor</h1>

      {monitors.map((monitor) => (
        <div key={monitor.id}>
          <h3>{monitor.name}</h3>
          <p>{monitor.url}</p>
        </div>
      ))}
    </div>
  );
}

export default App;