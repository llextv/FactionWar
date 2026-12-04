import fetchAPI from "./API/API.js";
import modal from "./utils/modal.js";

let labels = [];
let data = [];

const ctx = document.getElementById("chart-usage");

const initChart = () => {
  const usageChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Usage",
        data,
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
}

const fetchIndex = async () => {
  try{
    let res = await fetchAPI("/statsindex");
    if(!res) return console.error("Usage not found");

    res.forEach(element => {
      labels.push(element.hour);
      data.push(element.stat);
    });
  }catch(error){
    console.error(error);
    modal.toggleModal(error);
  }
};

await fetchIndex();
initChart();
