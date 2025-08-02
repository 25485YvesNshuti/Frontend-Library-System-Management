
import React from "react";
import { Pie } from "react-chartjs-2";
import { Card } from "react-bootstrap";
import { Chart, ArcElement, Tooltip, Legend } from "chart.js";

// Register ArcElement for Pie chart
Chart.register(ArcElement, Tooltip, Legend);

export default function DashboardPieChart({ title, labels, data, colors }) {
  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: colors,
        borderWidth: 1,
      },
    ],
  };
  const options = {
    plugins: {
      legend: { display: true, position: "bottom" },
      title: { display: false },
    },
    cutout: "60%",
    responsive: true,
    maintainAspectRatio: false,
  };
  return (
    <Card className="shadow border-0 h-100">
      <Card.Body>
        <h5 className="fw-bold mb-3 text-primary">{title}</h5>
        <div style={{ height: 220 }}>
          <Pie key={JSON.stringify(chartData)} data={chartData} options={options} />
        </div>
      </Card.Body>
    </Card>
  );
}
