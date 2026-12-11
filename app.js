
// GET HTML ELEMENTS
var form = document.getElementById("weatherForm");
var cityInput = document.getElementById("cityInput");
var searchBtn = document.getElementById("searchBtn");
var statusMessage = document.getElementById("status");
var weatherContent = document.getElementById("weatherContent");


// WEATHER CODE INFORMATION
var weatherCodes = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Fog", "🌫️"],
    48: ["Rime Fog", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Moderate Drizzle", "🌦️"],
    55: ["Dense Drizzle", "🌧️"],
    61: ["Slight Rain", "🌧️"],
    63: ["Moderate Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    71: ["Light Snow", "❄️"],
    73: ["Moderate Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Moderate Showers", "🌧️"],
    82: ["Heavy Showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with Hail", "⛈️"],
    99: ["Heavy Thunderstorm", "⛈️"]
};


// GET CITY INFORMATION
async function findCity(name) {

    var url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name="
        + encodeURIComponent(name);

    var response = await fetch(url);

    if (!response.ok) {
        throw new Error("The search service is not responding.");
    }

    var data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    var city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude
    };
}


// GET WEATHER INFORMATION
async function getWeather(latitude, longitude) {

    var url =
        "https://api.open-meteo.com/v1/forecast?latitude="
        + latitude
        + "&longitude="
        + longitude
        + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m"
        + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
        + "&forecast_days=5&timezone=auto";

    var response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load weather information.");
    }

    return await response.json();
}


// GET WEATHER DESCRIPTION
function getWeatherInfo(code) {

    return weatherCodes[code] || ["Unknown Weather", "🌡️"];

}


// DISPLAY CURRENT WEATHER
function displayCurrentWeather(city, weather) {

    var current = weather.current;

    var info = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        city.name + ", " + city.country;

    document.getElementById("currentDate").textContent =
        new Date(current.time).toLocaleString();

    document.getElementById("weatherDescription").textContent =
        info[0];

    document.getElementById("weatherIcon").textContent =
        info[1];

    document.getElementById("temperature").textContent =
        current.temperature_2m + "°C";

    document.getElementById("feelsLike").textContent =
        current.apparent_temperature + "°C";

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("wind").textContent =
        current.wind_speed_10m + " km/h";

    document.getElementById("rain").textContent =
        current.precipitation + " mm";

}


// DISPLAY FIVE DAY FORECAST
function displayForecast(weather) {

    var forecastContainer =
        document.getElementById("forecast");

    forecastContainer.innerHTML = "";

    var daily = weather.daily;

    for (var i = 0; i < daily.time.length; i++) {

        var date = new Date(
            daily.time[i] + "T00:00:00"
        );

        var day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        var info = getWeatherInfo(
            daily.weather_code[i]
        );

        var card = document.createElement("div");

        card.className = "forecast-card";

        var heading = document.createElement("h3");
        heading.textContent = day;

        var icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = info[1];

        var description = document.createElement("p");
        description.textContent = info[0];

        var maximum = document.createElement("p");
        maximum.textContent =
            "Max: " + daily.temperature_2m_max[i] + "°C";

        var minimum = document.createElement("p");
        minimum.textContent =
            "Min: " + daily.temperature_2m_min[i] + "°C";

        card.appendChild(heading);
        card.appendChild(icon);
        card.appendChild(description);
        card.appendChild(maximum);
        card.appendChild(minimum);

        forecastContainer.appendChild(card);

    }

}


// MAIN SEARCH FUNCTION
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    var cityName = cityInput.value.trim();

    // CHECK EMPTY INPUT
    if (!cityName) {

        statusMessage.textContent =
            "Please enter a city name.";

        weatherContent.hidden = true;

        return;
    }

    // SHOW LOADING
    searchBtn.disabled = true;
    statusMessage.textContent = "Loading weather...";
    weatherContent.hidden = true;

    try {

        // FIND CITY
        var city = await findCity(cityName);

        // FETCH WEATHER
        var weather = await getWeather(
            city.latitude,
            city.longitude
        );

        // DISPLAY RESULTS
        displayCurrentWeather(city, weather);

        displayForecast(weather);

        // SHOW WEATHER DASHBOARD
        weatherContent.hidden = false;

        statusMessage.textContent =
            "Weather information loaded successfully!";

        // SAVE LAST SEARCHED CITY
        localStorage.setItem("lastCity", city.name);

    }

    catch(error) {

    if (error instanceof TypeError) {
        statusMessage.textContent =
            "Network problem. Please check your internet.";
    } else {
        statusMessage.textContent = error.message;
    }

    weatherContent.hidden = true;

}
    finally {

        searchBtn.disabled = false;

    }

});


// LOAD LAST SEARCHED CITY
window.addEventListener("DOMContentLoaded", function() {

    var lastCity = localStorage.getItem("lastCity");

    if (lastCity) {

        cityInput.value = lastCity;

        form.requestSubmit();

    }

});
