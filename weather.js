const apiKey = "296d67cf717748e1c93724d988c1412b";

let chart;

function toggleTheme() {
  document.body.classList.toggle("dark");
}

function showLoader(show) {
  document.getElementById("loader").classList.toggle("hidden", !show);
}

async function getWeather() {
  const city = document.getElementById("city").value;

  if (!city) {
    alert("Enter city");
    return;
  }
  if (!navigator.onLine) {
    showMessage("❌ No Internet Connection. Check your network and try again.");
    return;
  }

  fetchWeather(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`);
  document.getElementById("cityInput").value = "";
}

function getLocationWeather() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      fetchWeather(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
    }, () => {
      alert("Location denied");
    });
  }
}

async function fetchWeather(url) {
  showLoader(true);

  try {
    const res = await fetch(url);
    const data = await res.json();

    console.log(data); // debug

    if (data.cod != 200) {
      alert("Error: " + data.message);
      showLoader(false);
      return;
    }

    displayWeather(data);
    drawChart(data);

  } catch (e) {
    console.error(e);
    alert("Network error");
  }

  showLoader(false);
}

function displayWeather(data) {
  const w = data.list[0];
  const city = data.city.name;
  const icon = w.weather[0].icon;
  const condition = w.weather[0].main.toLowerCase();

  document.getElementById("weather").innerHTML = `
  <h2>${city}</h2>

  <img src="https://openweathermap.org/img/wn/${icon}@4x.png"
     style="width:120px; filter: drop-shadow(0 5px 10px rgba(0,0,0,0.3));">

  <h1>${w.main.temp}°C</h1>
  <p style="text-transform:capitalize;">${w.weather[0].description}</p>
`;

  // setAnimation(condition);
}

function drawChart(data) {
  const ctx = document.getElementById("chart");

  const dailyData = {};

  data.list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];

    if (!dailyData[date]) {
      dailyData[date] = {
        temps: []
      };
    }

    dailyData[date].temps.push(item.main.temp);
  });

  const labels = [];
  const temps = [];

  Object.keys(dailyData).slice(0, 7).forEach(date => {
    const day = new Date(date).toLocaleDateString('en-US', {
      weekday: 'short'
    });

    const avgTemp =
      dailyData[date].temps.reduce((a, b) => a + b, 0) /
      dailyData[date].temps.length;

    labels.push(day);
    temps.push(avgTemp.toFixed(1));
  });

  if (chart) chart.destroy();

chart = new Chart(ctx, {
  type: "bar",
  data: {
    labels: labels,
    datasets: [{
  label: "Avg Temp (°C)",
  data: temps,
  backgroundColor: "rgba(255,165,0,0.8)",
  borderRadius: 10
}]
  },
  options: {
  responsive: true,
  maintainAspectRatio: false,

  plugins: {
    legend: {
      labels: {
        color: "#000",
        font: {
          size: 18,   // 🔥 bigger
          weight: "bold"
        }
      }
    }
  },

  scales: {
    x: {
      ticks: {
        color: "#000",
        font: {
          size: 16,   // 🔥 bigger weekdays
          weight: "bold"
        }
      }
    },
    y: {
      ticks: {
        color: "#000",
        font: {
          size: 14
        }
      }
    }
  }
}
});
}
// function setAnimation(condition) {
//   const container = document.getElementById("animation");
//   container.innerHTML = "";

  // 🌧️ Rain
  if (condition.includes("rain")) {
    for (let i = 0; i < 50; i++) {
      const drop = document.createElement("div");
      drop.classList.add("rain");

      drop.style.left = Math.random() * 100 + "%";
      drop.style.animationDuration = (0.5 + Math.random()) + "s";

      container.appendChild(drop);
    }
  }

  // ☀️ Sun
  else if (condition.includes("clear")) {
    const sun = document.createElement("div");
    sun.classList.add("sun");
    container.appendChild(sun);
  }

  // ☁️ Clouds (optional bonus)
  else if (condition.includes("cloud")) {
    container.innerHTML = "<h3>☁️ Cloudy</h3>";
  }
  function showMessage(msg) {
  document.getElementById("weather").innerHTML = `
    <p style="
      color: #fff;
      background: rgba(255,0,0,0.2);
      padding: 10px;
      border-radius: 10px;
      text-align: center;
    ">
      ${msg}
    </p>
  `;
}