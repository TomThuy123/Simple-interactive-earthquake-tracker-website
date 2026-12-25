// Modules
import { renderHeaderInfo } from './main.js'

// Map setup
const map = L.map('map', {
    minZoom: 2,
    maxBounds: [[-85, -Infinity], [85, Infinity]],
    maxBoundsViscosity: 1
}).setView([20, 0], 2);

L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16,
    attribution: 'Tiles &copy; Esri',
    keepBuffer: 8,
}).addTo(map);

// Earthquake dots
let selectedId = null;
let earthquakes = [];

class DotLayer extends L.GridLayer {
    createTile(square){
        const divCanvas = document.createElement('div');

        earthquakes.forEach((earthquakeData) => {
            // Data info
            const latitude = earthquakeData.geometry.coordinates[1];
            const longitude = earthquakeData.geometry.coordinates[0];
            const mag = earthquakeData.properties.mag

            // Position Info
            const spot = map.project([latitude, longitude], square.z);
            const x = spot.x - square.x * 256;
            const y = spot.y - square.y * 256;
            if(x < 0 || x >= 256 || y < 0 || y >= 256) return;

            // HTML Setup
            const circle = document.createElement('div');
            circle.classList.add('earthquake-dot');
            circle.dataset.id = earthquakeData.id;
            circle.dataset.lat = latitude;
            circle.dataset.long = longitude;

            // Pre-setup
            if(earthquakeData.id === selectedId) circle.classList.add('earthquake-dot-selected');
            
            // Positioning
            circle.style.position = 'absolute';
            circle.style.left = x + 'px';
            circle.style.top = y + 'px';
            circle.style.transform = 'translate(-50%, -50%)';

            circle.style['border-style'] = 'solid';
            circle.style['border-radius'] = '100%';

            // Color design
            let outlineColor;
            let insideColor;
            if(mag < 4.5){
                outlineColor = 	'rgb(74, 201, 126)';
                insideColor = 'rgba(74, 201, 126, 0.35)';
            }
            else if(mag >= 4.5 && mag < 5){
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

            // Other design
            circle.style.cursor = 'pointer';
            circle.style['pointer-events'] = 'auto';

            // Clicking
            let startX, startY;

            circle.addEventListener('mousedown', (event) => {
                startX = event.clientX;
                startY = event.clientY;
            });

            circle.addEventListener('click', (event) => {
                const moved = Math.hypot(event.clientX - startX, event.clientY - startY);
                if(moved > 5) return;
                clickCircle(circle);
            });

            // Adding visually
            divCanvas.append(circle);
        });

        return divCanvas;
    }
}

const dotLayer = new DotLayer().addTo(map);


const mapGroup = L.layerGroup();
mapGroup.addTo(map);

function clearEarthquakePoints(){
    document.querySelector('.earthquake-dot-selected')?.classList.remove('earthquake-dot-selected');
    mapGroup.clearLayers();
}

function clickCircle(circleElement){
    glowCircle(circleElement.dataset.id);
    renderHeaderInfo(earthquakes, circleElement.dataset.id);
}

export function glowCircle(earthquakeId){
    selectedId = earthquakeId;
    document.querySelectorAll('.earthquake-dot').forEach((dot) => {
        dot.classList.toggle('earthquake-dot-selected', dot.dataset.id === earthquakeId);
    })

    // Zoom into dot
    const earthquake = earthquakes.find((earthquakeData) => { return earthquakeData.id === earthquakeId });
    const [longitude, latitude] = earthquake.geometry.coordinates;
    const worldsAway = Math.round((map.getCenter().lng - longitude) / 360);
    map.flyTo([latitude, longitude + worldsAway * 360], 4);
}

export function renderEarthquakePoints(earthquakeCollection, timeOption){
    earthquakes = earthquakeCollection.features;
    selectedId = null;
    dotLayer.redraw();
    clearEarthquakePoints();
}