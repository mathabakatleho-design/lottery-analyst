import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function LotteryDashboard() {
  const [draws, setDraws] = useState(() => {
    const savedDraws = localStorage.getItem("lotteryDraws");

    if (savedDraws) {
      return JSON.parse(savedDraws);
    }

    return [
      [4, 8, 11, 19, 27, 33],
      [2, 7, 15, 19, 25, 30],
      [1, 5, 10, 15, 20, 25],
    ];
  });

  const [newDraw, setNewDraw] = useState("");
  const [strategy, setStrategy] = useState("most-frequent");
  const [suggestedNumbers, setSuggestedNumbers] = useState([]);

  useEffect(() => {
    localStorage.setItem(
      "lotteryDraws",
      JSON.stringify(draws)
    );
  }, [draws]);

 const addDraw = () => {
  const numbers = newDraw
    .split(",")
    .map((n) => Number(n.trim()))
    .filter((n) => !isNaN(n));

  if (numbers.length !== 6) {
    alert(
      "Please enter exactly 6 numbers separated by commas."
    );
    return;
  }

  const uniqueNumbers = [...new Set(numbers)];

  if (uniqueNumbers.length !== 6) {
    alert(
      "Duplicate numbers are not allowed."
    );
    return;
  }

  const invalidNumber = numbers.find(
    (n) => n < 1 || n > 49
  );

  if (invalidNumber !== undefined) {
    alert(
      "Numbers must be between 1 and 49."
    );
    return;
  }

  const sortedNumbers = [...numbers].sort(
    (a, b) => a - b
  );

  setDraws([...draws, sortedNumbers]);

  setNewDraw("");
};
  const clearData = () => {
    const confirmed = window.confirm(
      "Delete all saved lottery draws?"
    );

    if (!confirmed) return;

    localStorage.removeItem("lotteryDraws");

    setDraws([
      [4, 8, 11, 19, 27, 33],
      [2, 7, 15, 19, 25, 30],
      [1, 5, 10, 15, 20, 25],
    ]);

    setSuggestedNumbers([]);
  };

  // ======================
  // FREQUENCY ANALYSIS
  // ======================

  const frequencyMap = {};

  draws.forEach((draw) => {
    draw.forEach((number) => {
      frequencyMap[number] =
        (frequencyMap[number] || 0) + 1;
    });
  });

  const frequencyData = Object.entries(
    frequencyMap
  )
    .map(([number, count]) => ({
      number: Number(number),
      count,
    }))
    .sort((a, b) => b.count - a.count);

  // ======================
  // HOT & COLD ANALYSIS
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
      number: Number(number),
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const hotNumbers =
    recentFrequencyData.slice(0, 5);

  const coldNumbers = [...recentFrequencyData]
    .sort((a, b) => a.count - b.count)
    .slice(0, 5);

  // ======================
  // NUMBER SUGGESTIONS
  // ======================

  const generateSuggestion = () => {
    let suggestions = [];

    if (strategy === "most-frequent") {
      suggestions = frequencyData
        .slice(0, 6)
        .map((item) => item.number);
    }

    if (strategy === "least-frequent") {
      suggestions = [...frequencyData]
        .sort((a, b) => a.count - b.count)
        .slice(0, 6)
        .map((item) => item.number);
    }

    if (strategy === "balanced") {
      const hot = hotNumbers
        .slice(0, 3)
        .map((item) => item.number);

      const cold = coldNumbers
        .slice(0, 3)
        .map((item) => item.number);

      suggestions = [
        ...new Set([...hot, ...cold]),
      ];

      while (
        suggestions.length < 6 &&
        frequencyData.length >
          suggestions.length
      ) {
        const candidate =
          frequencyData[
            Math.floor(
              Math.random() *
                frequencyData.length
            )
          ].number;

        if (
          !suggestions.includes(candidate)
        ) {
          suggestions.push(candidate);
        }
      }
    }

    setSuggestedNumbers(
      suggestions.sort((a, b) => a - b)
    );
  };

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "Arial, sans-serif",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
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
          onChange={(e) =>
            setNewDraw(e.target.value)
          }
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
            marginRight: "10px",
            cursor: "pointer",
          }}
        >
          Add Draw
        </button>

        <button
          onClick={clearData}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Clear Data
        </button>
      </div>

      {/* Suggestions */}

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <h2>🎲 Number Suggestions</h2>

        <select
          value={strategy}
          onChange={(e) =>
            setStrategy(e.target.value)
          }
          style={{
            padding: "10px",
            marginRight: "10px",
          }}
        >
          <option value="most-frequent">
            Most Frequent
          </option>

          <option value="least-frequent">
            Least Frequent (Overdue)
          </option>

          <option value="balanced">
            Balanced Mix
          </option>
        </select>

        <button
          onClick={generateSuggestion}
          style={{
            padding: "10px 20px",
          }}
        >
          Generate Numbers
        </button>

        {suggestedNumbers.length > 0 && (
          <div
            style={{
              marginTop: "20px",
              fontSize: "20px",
              fontWeight: "bold",
            }}
          >
            {suggestedNumbers.join(" - ")}
          </div>
        )}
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
        <h2>
          Stored Draws ({draws.length})
        </h2>

        {draws.map((draw, index) => (
          <div key={index}>
            Draw {index + 1}:{" "}
            {draw.join(", ")}
          </div>
        ))}
      </div>

      {/* Frequency */}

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
            Number {item.number}:{" "}
            {item.count} times
          </div>
        ))}
      </div>

      {/* Hot & Cold */}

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
              Number {item.number}:{" "}
              {item.count}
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
              Number {item.number}:{" "}
              {item.count}
            </div>
          ))}
        </div>
      </div>

      {/* Chart */}

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "20px",
        }}
      >
        <h2>Frequency Chart</h2>

        <ResponsiveContainer
          width="100%"
          height={400}
        >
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