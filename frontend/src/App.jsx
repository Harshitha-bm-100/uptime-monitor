import { useState, useEffect } from "react";

//we use useEffect to fetch the data, useState to store the data, and map() to display the data.
//App() is a JavaScript function that returns the user interface.
function App() {
  //state
  const [monitors, setMonitors] = useState([]);
  const [name, setName] = useState("");
  const [url, setUrl] = useState(""); 

  useEffect(() => {
    async function fetchMonitors() {
      const response = await fetch("/monitors");
      const data = await response.json();

      setMonitors(data);
    }

    fetchMonitors();
  }, []);


  async function addMonitor(e) {
    e.preventDefault();

    const response = await fetch("/monitors", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, url }),
    });

    if (!response.ok) {
      alert("Failed to add website");
      return;
    }

    const newMonitor = await response.json();

    setMonitors((previous) => [...previous, newMonitor]);

    setName("");
    setUrl("");
  }
//e represents the event.
//e.target represents the input element.
//e.target.value contains the text entered.
//setName() updates the React state
  return (
    <div>
      <h1>Uptime Monitor</h1>

      <form onSubmit={addMonitor}>
        <input
          type="text"
          placeholder="Website name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="url"
          placeholder="Website URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />

        <button type="submit">Add Website</button>
      </form>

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