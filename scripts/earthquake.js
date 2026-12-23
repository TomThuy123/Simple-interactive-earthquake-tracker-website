async function loadEarthquakes() {
    const response = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson');
    const data = await response.json();
    
    console.log('Loaded earthquake')
    console.log(data);
}

loadEarthquakes();