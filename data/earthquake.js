export async function loadEarthquakes(option){
    if(option !== `day` && option !== `week` && option != `month`) option = `day`;
    const response = await fetch(`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_${option}.geojson`);
    const data = await response.json();
    
    return data;
}