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

  // Frequency Analysis
  const frequencyMap = {};

  draws.forEach((draw) => {
    draw.forEach((number) => {
      frequencyMap[number] =
        (frequencyMap[number] || 0) + 1;
    });
  });

  const frequencyData = Object.entries(frequencyMap)
    .map(([number, count]) => ({
      number,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "Arial, sans-serif",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      <h2>🎰 Lottery Analysis Dashboard</h2>

      {/* Add Draw Section */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "20px",
          borderRadius: "10px",
          marginBottom: "20px",
        }}
      >
        <h3>Add New Draw</h3>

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
          padding: "20px",
          borderRadius: "10px",
          marginBottom: "20px",
        }}
      >
        <h3>Stored Draws</h3>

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
          padding: "20px",
          borderRadius: "10px",
          marginBottom: "20px",
        }}
      >
        <h3>Frequency Analysis</h3>

        {frequencyData.map((item) => (
          <div key={item.number}>
            Number {item.number}: {item.count} times
          </div>
        ))}
      </div>

      {/* Frequency Chart */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "20px",
          borderRadius: "10px",
        }}
      >
        <h3>Frequency Chart</h3>

        <ResponsiveContainer width="100%" height={350}>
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