import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';
import relativeTime from 'https://unpkg.com/dayjs@1.11.10/esm/plugin/relativeTime/index.js';
dayjs.extend(relativeTime);

import { loadEarthquakes } from "../data/earthquake.js";

const earthquakeCollection = await loadEarthquakes();

console.log(earthquakeCollection);

const listContainer = document.querySelector('.earthquake-list-container');

let newListContainerHTML = '';

earthquakeCollection.features.forEach((earthquakeData, index) => {
    console.log(earthquakeData.properties.mag)
    const magnitude = earthquakeData.properties.mag.toFixed(1);
    const placeName = earthquakeData.properties.place;
    const timeAgo = dayjs(earthquakeData.properties.time).fromNow();
    const depth = (earthquakeData.geometry.coordinates[2]).toFixed(2);
    const html = `
        <div class = "earthquake-card"> 
            <div class = "earthquake-card-left-section"> 
                <div class = "earthquake-card-magnitude"> 
                    ${magnitude}
                </div>
            </div>
            <div class = "earthquake-card-middle-section"> 
                <div class="earthquake-card-name">${placeName}</div>
                <div class="earthquake-card-date">${timeAgo} · ${depth} km</div>
            </div>
        </div>
    `
    newListContainerHTML += html;
})

listContainer.innerHTML = newListContainerHTML;
