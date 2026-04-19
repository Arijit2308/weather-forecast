const BASE_URL = "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/";
const API_KEY = "3V38JENFH3LM8LEA2WWQ8WHXZ";

async function getWeatherCity(city){
	try{
		document.getElementById("cityName").innerHTML = "Loading...";
		
		const response = await fetch(`${BASE_URL}${city}?unitGroup=metric&key=${API_KEY}`);
		
		const data = await response.json();
		
		if (!response.ok) {
			throw new Error(`error! Status: ${response.status}`);
		}
		localStorage.setItem("weatherData", JSON.stringify(data));
		localStorage.setItem("city", city);
		
		document.getElementById("cityName").innerHTML = data.resolvedAddress;
		updateElements(data.currentConditions);
		document.querySelector(".desc").innerHTML = data.currentConditions.conditions;
		
        const current = data.currentConditions;		
        const forecast = data.days.slice(1, 8);
		
		updateDays(data.days);
		updateHours(data.days[0].hours);
		updateMap(data.latitude,data.longitude);
		updateSunCard(data.currentConditions); 
	}
	catch(err){
		window.alert("city not found")
		console.log(err);
	}
}

function search(){
	let city = document.getElementById("input").value.trim();
	if(!city){
		window.alert("Please Enter City Name");
		return;
	}
	getWeatherCity(city);
	
	document.getElementById("input").value = "";
}

function updateElements(current){
	let Temp = document.getElementById("temperature");
	let Feel = document.getElementById("feeling");
	let Wind = document.getElementById("wind");
	let Humidity = document.getElementById("humidity");
	let Visibility = document.getElementById("visible");
	let Pressure = document.getElementById("pressure");
	let UV = document.getElementById("uv");
	let DewPoint = document.getElementById("dew");
	
	Temp.innerHTML = `${Math.round(current.temp)}°C`;
	Feel.innerHTML = `Feels like ${Math.round(current.feelslike)}°C`;
	Wind.innerHTML = `${current.windspeed} m/s`;
	Humidity.innerHTML = `${current.humidity} %`;
	Visibility.innerHTML = `${current.visibility} km`;
	Pressure.innerHTML = `${current.pressure} hPa`;
	UV.innerHTML = `${current.uvindex}`;
	DewPoint.innerHTML = `${current.dew} °C`;
	
}

function updateDays(days) {
  const container = document.querySelector(".days");
  container.innerHTML = "";

  for(let i = 0; i < 7; i++){
    let day = days[i];
	let name;
	if(i == 0) {
		name = "Today";
	}
	else {
		const date = new Date(day.datetime);
		const daysOfWeek = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
		name = daysOfWeek[date.getDay()];
	}
    let div = document.createElement("div");
    div.className = "day";
    if (i == 0){ 
		div.classList.add("active");
	}

    div.innerHTML = name + " " + Math.round(day.temp) + "°";
	
    div.onclick = function() {
      document.querySelectorAll(".day").forEach(function(d) {d.classList.remove("active")});
      div.classList.add("active");
	  
	  updateHours(days[i].hours);
    };

    container.appendChild(div);
  }
}

function updateHours(hours){
	let contHour = document.querySelector(".hours");
	contHour.innerHTML = "";
	
	let currentHours = new Date().getHours();
	let slicedHours;

	if (currentHours + 9 <= hours.length) {
		slicedHours = hours.slice(currentHours, currentHours + 9);
	} else {
		slicedHours = hours.slice(0, 9);
	}

	slicedHours.forEach(function(hour){
	let time = hour.datetime.slice(0,2);
	let hournum = parseInt(time);
		
	let leb;
	
	if(hournum == 0){
		leb = "12a";
	}
	else if(hournum < 12){
		leb = hournum + "a";
	}
	else if(hournum == 12){
		leb = "12p";
	}
	else{
		leb = (hournum - 12) + "p";
	}
	
	let div = document.createElement("div");
	div.className = "hour";
	
	div.innerHTML = `<div class="h">${leb}<br>${Math.round(hour.temp)}°</div>`;
	
	contHour.appendChild(div);
	});
	const temps = slicedHours.map(hour => hour.temp);
	let graph = document.querySelector(".line");
	graph.style.clipPath = generatePath(temps);
}

function generatePath(temps){
	const max = Math.max(...temps);
	const min = Math.min(...temps);
	
	const step = 100 / (temps.length - 1);
	
	const points = temps.map(function (temp,i){
		let x = i * step;
		let y = 80 - ((temp - min) / (max - min)) * 60;
		
		if(max == min){
			return "polygon(0% 50%,100% 50%,100% 100%,0% 100%)";
		}
		
		return `${x}%${y}%`;
	});
	return `polygon(0% 100%,${points.join(",")},100% 100%)`;
}

function updateMap(lat,lon){
	const map = document.getElementById("mapFrame");
	map.src = `https://maps.google.com/maps?q=${lat},${lon}&z=10&output=embed`;
}

function updateSunCard(current) {
	const sunrise = current.sunrise;
	const sunset = current.sunset;

	document.querySelector(".sun-mt").innerHTML = 
		`<div>
		<span>Sunrise</span>
		<strong>${sunrise}</strong>
		</div>
		<div>
		<span>Sunset</span>
		<strong>${sunset}</strong>
		</div>
	`;

	const dayLength = calculateDayLength(sunrise, sunset);
	document.querySelector(".sun-end").innerText = `Day length: ${dayLength}`;

}

function calculateDayLength(sunrise, sunset) {
	const rise = new Date(`1970-01-01T${sunrise}`);
	const set = new Date(`1970-01-01T${sunset}`);

	const diff = set - rise;

	const hours = Math.floor(diff / (1000 * 60 * 60));
	const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

	return `${hours}h ${mins}m`;
}

const toggle = document.querySelector(".theme-switch");

toggle.addEventListener("change",function(){
	document.body.classList.toggle("dark");
	if (document.body.classList.contains("dark")) {
		localStorage.setItem("theme", "dark");
	} 
	else {
		localStorage.setItem("theme", "light");
	}
})

function updateTime(){
	let now = new Date();

	let hours = now.getHours();
	let minutes = now.getMinutes();
	let ampm = "AM";

    if(hours >= 12) {
		ampm = "PM";
	} 
	else {
		ampm = "AM";
	}

	if(hours > 12) {
		hours = hours - 12;
	}
	
	if(hours === 0) {
		hours = 12;
	}
	
	if(minutes < 10) {
		minutes = "0" + minutes;
	}

	document.getElementById("timeInt").innerHTML = hours + ":" + minutes + " " + ampm;
}

setInterval(updateTime, 1000);
updateTime();

window.addEventListener("load", function(){

	let savedData = JSON.parse(localStorage.getItem("weatherData"));
	let savedCity = localStorage.getItem("city");
	let savedTheme = localStorage.getItem("theme");

	if(savedTheme === "dark"){
		document.body.classList.add("dark");
		document.querySelector(".theme-switch input").checked = true;
	}

	if(savedData){
		document.getElementById("cityName").innerHTML = savedData.resolvedAddress;

		updateElements(savedData.currentConditions);
		updateDays(savedData.days);
		updateHours(savedData.days[0].hours);
		updateMap(savedData.latitude, savedData.longitude);
		updateSunCard(savedData.currentConditions);
	}

	if(savedCity){
		getWeatherCity(savedCity);
	}
});

document.getElementById("inp-btn").addEventListener("click", search);

