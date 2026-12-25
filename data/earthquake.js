export async function loadEarthquakes(option){
    if(option !== `day` && option !== `week` && option != `month`) option = `day`;
    let mag = '2.5';
    const response = await fetch(`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/${mag}_${option}.geojson`);
    if(!response.ok) throw new Error('USGS request failed');
    const data = await response.json();

    if(option === 'month') data.features = data.features.filter((earthquake) => earthquake.properties.mag >= 4);

    return data;
}

