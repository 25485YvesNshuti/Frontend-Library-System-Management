import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function DashboardUserBarChart({ stats }) {
  const data = {
    labels: ["Admins", "Librarians", "Students"],
    datasets: [
      {
        label: "User Count",
        data: [stats.totalAdmins, stats.totalLibrarians, stats.totalStudents],
        backgroundColor: ["#4f8cff", "#a259d9", "#ffb347"],
        borderRadius: 6,
        maxBarThickness: 40
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: "User Distribution by Role",
        color: "#fff",
        font: { size: 18 }
      },
      tooltip: {
        callbacks: {
          label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y}`
        }
      }
    },
    scales: {
      x: {
        ticks: { color: "#fff", font: { weight: "bold" } },
        grid: { color: "#333" }
      },
      y: {
        beginAtZero: true,
        ticks: { color: "#fff" },
        grid: { color: "#333" }
      }
    }
  };

  return (
    <div style={{ background: "#232733", borderRadius: 12, padding: 24 }}>
      <Bar key={JSON.stringify(data)} data={data} options={options} height={260} />
    </div>
  );
}
