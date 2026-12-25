export async function loadEarthquakes(option){
    if(option !== `day` && option !== `week` && option != `month`) option = `day`;
    let mag = '2.5';
    if(option == 'month') mag = '4.5';
    const response = await fetch(`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/${mag}_${option}.geojson`);
    const data = await response.json();
    console.log(data);
    return data;
}

