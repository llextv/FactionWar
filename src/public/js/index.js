const ctx = document.getElementById("chart-usage");

const usageChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: [
      "00:00",
      "04:00"
    ],
    datasets: [{
      label: "Usage",
      data: [12,8],
      borderColor: "#dc2626",
      backgroundColor: "rgba(220,38,38,0.1)",
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointHoverRadius: 6
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false, 
      mode: "index"
    },
    plugins: {
      legend: {
        display: true
      },
      tooltip: {
        enable: true
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Time"
        },
        grid: {
          display: false
        }
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Usage (%)"
        },
        max: 100
      }
    }
  }
})