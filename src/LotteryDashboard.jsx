import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function LotteryDashboard() {
  const [draws, setDraws] = useState([
    [4, 8, 11, 19, 27, 33],
    [2, 7, 15, 19, 25, 30],
    [1, 5, 10, 15, 20, 25],
  ]);

  const [newDraw, setNewDraw] = useState("");

  const addDraw = () => {
    const numbers = newDraw
      .split(",")
      .map((n) => Number(n.trim()))
      .filter((n) => !isNaN(n));

    if (numbers.length !== 6) {
      alert("Please enter exactly 6 numbers separated by commas.");
      return;
    }

    setDraws([...draws, numbers]);
    setNewDraw("");
  };

  // ======================
  // FREQUENCY ANALYSIS
  // ======================

  const frequencyMap = {};

  draws.forEach((draw) => {
    draw.forEach((number) => {
      frequencyMap[number] = (frequencyMap[number] || 0) + 1;
    });
  });

  const frequencyData = Object.entries(frequencyMap)
    .map(([number, count]) => ({
      number,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  // ======================
  // HOT & COLD NUMBERS
  // ======================

  const recentDraws = draws.slice(-10);

  const recentFrequencyMap = {};

  recentDraws.forEach((draw) => {
    draw.forEach((number) => {
      recentFrequencyMap[number] =
        (recentFrequencyMap[number] || 0) + 1;
    });
  });

  const recentFrequencyData = Object.entries(
    recentFrequencyMap
  )
    .map(([number, count]) => ({
      number,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const hotNumbers = recentFrequencyData.slice(0, 5);

  const coldNumbers = [...recentFrequencyData]
    .sort((a, b) => a.count - b.count)
    .slice(0, 5);

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "Arial, sans-serif",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      <h1>🎰 Lottery Analysis Dashboard</h1>

      {/* Add Draw */}
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <h2>Add New Draw</h2>

        <input
          type="text"
          value={newDraw}
          onChange={(e) => setNewDraw(e.target.value)}
          placeholder="Example: 4,8,11,19,27,33"
          style={{
            padding: "10px",
            width: "300px",
            marginRight: "10px",
          }}
        />

        <button
          onClick={addDraw}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Add Draw
        </button>
      </div>

      {/* Stored Draws */}
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <h2>Stored Draws</h2>

        {draws.map((draw, index) => (
          <div key={index}>
            Draw {index + 1}: {draw.join(", ")}
          </div>
        ))}
      </div>

      {/* Frequency Analysis */}
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <h2>Frequency Analysis</h2>

        {frequencyData.map((item) => (
          <div key={item.number}>
            Number {item.number}: {item.count} times
          </div>
        ))}
      </div>

      {/* Hot & Cold Numbers */}
      <div
        style={{
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            flex: 1,
            minWidth: "250px",
            border: "1px solid #ddd",
            borderRadius: "10px",
            padding: "20px",
          }}
        >
          <h2>🔥 Hot Numbers</h2>

          {hotNumbers.map((item) => (
            <div key={item.number}>
              Number {item.number}: {item.count}
            </div>
          ))}
        </div>

        <div
          style={{
            flex: 1,
            minWidth: "250px",
            border: "1px solid #ddd",
            borderRadius: "10px",
            padding: "20px",
          }}
        >
          <h2>❄️ Cold Numbers</h2>

          {coldNumbers.map((item) => (
            <div key={item.number}>
              Number {item.number}: {item.count}
            </div>
          ))}
        </div>
      </div>

      {/* Frequency Chart */}
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "20px",
        }}
      >
        <h2>Frequency Chart</h2>

        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={frequencyData}>
            <XAxis dataKey="number" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default LotteryDashboard;