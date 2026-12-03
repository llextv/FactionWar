import fetchAPI from "./API/API.js";

let dataset = [];
let dataset2 = [];

let fetchValue = async () => {
  try{
    let res = await fetchAPI("/statsstats");

    if(!res["messagePerDay"] || !res["commandDistribution"]) return console.error(error);
    dataset = res["messagePerDay"];
    dataset2 = res["commandDistribution"];
  }catch(error){
    console.error(error);
  }
}

await fetchValue();

const dataLenght = dataset.length;
const dataLenght2 = dataset2.length;

const labels = Array.from(
  {length: dataLenght},
  (_,i) => `Day ${i+1}`
);

const catLabels = dataset2.map(item => item.name);
const catVal = dataset2.map(item => item.percent);

const catColors = [
  "#ef4444",
  "#3b82f6",
  "#22c55e",
  "#eab308"
]

const comOpt = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top",
      labels: {
        color: "#ffffff",
        padding:15
      }
    }
  }
};

const chartConf = {
  type: "bar",
  data: {
    labels,
    datasets: [{
      label: "Command number",
      data: dataset,
      borderColor: "#ef4444",
      backgroundColor: "rgba(239,68,68,0.5)",
      borderWidth: 1,
      borderRadius: 6
    }]
  },
  options: {
    ...comOpt,
    plugins: {
      ...comOpt.plugins,
      title: {
        display: true,
        text: "Message per day",
        color: "#ffffff",
        font: {
          size: 18
        }
      },
      scales: {
        x: {
          ticks: {
            color: "#d1d5db",
          },
          grid: {
            color: "rgba(255,255,255,0.05)"
          }
        },
        y: {
          beginAtZero: true,
          ticks: {
            colors: "#d1d5db"
          },
          grid: {
            color: "rgba(255,255,255,0.1)"
          }
        }
      }
    }
  }
};

const chartConf2 = {
  type: "doughnut",
  data: {
    labels: catLabels,
    datasets: [{
      label: "Command distribution",
      data: catVal,
      backgroundColor: catColors,
      borderColor: "#1f2937",
      borderWidth: 3,
      hoverOffset: 10
    }]
  },
  options: {
    ...comOpt,
    cutout: "65%",
    plugins: {
      ...comOpt.plugins,
      title: {
        display: true,
        text: "Command distribution",
        color: "#ffffff",
        font: {
          size: 18
        }
      }
    }
  }
}

const chartConf3 = {
  type: "line",
  data: {
    labels,
    datasets: [{
      data: dataset,
      borderColor: "#3b82f6",
      backgroundColor: "rgba(59,130,246,0.2)",
      fill: true,
      tension: 0.4,
      pointRadius: 5,
      pointBackgroundColor: "#3b82f6",
      pointBorderColor: "#ffffff",
      pointBorderWidth: 2
    }]
  },
  options: {
    ...comOpt,
    plugins: {
      ...comOpt.plugins,
      title: {
        display: true,
        text: "Activity evolution",
        color: "#ffffff",
        font: {size: 18}
      }
    },
    scales: {
      x: {
        ticks: {
          color: "#d1d5db"
        },
        grid: {
          color: "rgba(255,255,255,0.05)"
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: "#d1d5db"
        },
        grid: {
          color: "rgba(255,255,255,0.05)"
        }
      }
    }
  }
}

const chartConf4 = {
  type: "bar",
  data: {
    labels: catLabels,
    datasets: [{
      label: "Commands",
      data: catVal,
      backgroundColor: catColors,
      borderRadius: 6,
      borderSkipped: false
    }]
  },
  options: {
    ...comOpt,
    indexAxis: "y",
    plugins: {
      ...comOpt.plugins,
      title: {
        display: true,
        text: "Categories comparison",
        color: "#ffffff",
        font: {
          size: 18
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        max: 100,
        ticks: {
          color: "#d1d5db",
          callback: value => value + "%"
        },
        grid: {
          color: "rgba(255,255,255,0.1)"
        }
      },
      y: {
        ticks: {
          color: "#d1d5db"
        },
        grid: {
          display: false
        }
      }
    }
  }
}

const ctx = document.getElementById('commandChart').getContext('2d');
const ctx2 = document.getElementById('commandChart-2').getContext('2d');
const ctx3 = document.getElementById('commandChart-3').getContext('2d');
const ctx4 = document.getElementById('commandChart-4').getContext('2d');

new Chart(ctx, chartConf);
new Chart(ctx2, chartConf2);
new Chart(ctx3, chartConf3);
new Chart(ctx4, chartConf4);