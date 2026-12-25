const map = L.map('map', {
    minZoom: 2,
    maxBounds: [[-85, -Infinity], [85, Infinity]],
    maxBoundsViscosity: 1
}).setView([20, 0], 2);

L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 30,
    attribution: 'Tiles &copy; Esri',
    keepBuffer: 8,
}).addTo(map);

let earthquakes = [];

class DotLayer extends L.GridLayer {
    createTile(square){
        const divCanvas = document.createElement('div');

        earthquakes.forEach((earthquakeData) => {
            const latitude = earthquakeData.geometry.coordinates[1];
            const longitude = earthquakeData.geometry.coordinates[0];
            const mag = earthquakeData.properties.mag

            const spot = map.project([latitude, longitude], square.z);
            const x = spot.x - square.x * 256;
            const y = spot.y - square.y * 256;
            if(x < 0 || x >= 256 || y < 0 || y >= 256) return;
            const circle = document.createElement('div');
            circle.classList.add('earthquake-dot');
            circle.dataset.id = earthquakeData.id
            
            circle.style.position = 'absolute';
            circle.style.left = x + 'px';
            circle.style.top = y + 'px';
            circle.style.transform = 'translate(-50%, -50%)';

            circle.style.width = '11px';
            circle.style.height = '11px';

            circle.style['border-style'] = 'solid';
            circle.style['border-radius'] = '100%';

            let outlineColor;
            let insideColor;
            if(mag < 4){
                outlineColor = 	'rgb(74, 201, 126)';
                insideColor = 'rgba(74, 201, 126, 0.35)';
            }
            else if(mag >= 4 && mag < 5){
                outlineColor = 	'rgb(242, 201, 76)';
                insideColor = 'rgba(242, 201, 76, 0.35)';
            }
            else if(mag >=5 && mag < 6){
                outlineColor = 'rgb(242, 139, 60)';
                insideColor = 'rgba(242, 139, 60, 0.35)';
            }
            else{
                outlineColor = 	'rgb(235, 77, 75)';
                insideColor = 'rgba(235, 77, 75, 0.35)';
            }
            circle.style['background-color'] = `${insideColor}`;
            circle.style['border-color'] = `${outlineColor}`;
            circle.style['box-shadow'] = `0 0 8px 1px ${outlineColor}`;
            divCanvas.append(circle);
        });

        return divCanvas;
    }
}

const dotLayer = new DotLayer().addTo(map);


const mapGroup = L.layerGroup();
mapGroup.addTo(map);

function clearEarthquakePoints(){
    mapGroup.clearLayers();
}

export function renderEarthquakePoints(earthquakeCollection){
    earthquakes = earthquakeCollection.features;
    dotLayer.redraw();   
    clearEarthquakePoints();
    earthquakeCollection.features.forEach((earthquakeData, index) => {
        const latitude = earthquakeData.geometry.coordinates[1];
        const longitude = earthquakeData.geometry.coordinates[0];
    })
}