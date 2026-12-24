import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';
import relativeTime from 'https://unpkg.com/dayjs@1.11.10/esm/plugin/relativeTime/index.js';
dayjs.extend(relativeTime);

import { loadEarthquakes } from "../data/earthquake.js";

const earthquakeCollection = await loadEarthquakes();

console.log(earthquakeCollection);

const listContainer = document.querySelector('.earthquake-list-container');

let newListContainerHTML = '';

earthquakeCollection.features.forEach((earthquakeData, index) => {
    const magnitude = earthquakeData.properties.mag.toFixed(1);
    const placeName = earthquakeData.properties.place;
    const timeAgo = dayjs(earthquakeData.properties.time).fromNow();
    const depth = (earthquakeData.geometry.coordinates[2]).toFixed(1);
    const earthquakeId = earthquakeData.id;
    const html = `
        <div class = "earthquake-card | js-earthquake-card" data-earthquake-id = "${earthquakeId}"> 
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

document.querySelectorAll('.js-earthquake-card').forEach((earthquakeCard, index) => {
    const earthquakeId = earthquakeCard.dataset.earthquakeId;
    earthquakeCard.addEventListener('click', (event) => {
        console.log(earthquakeId)
        // Finding matching earthquakeData
        let matchingEarthquakeData = undefined;
        earthquakeCollection.features.forEach((earthquakeData) => {
            const currEarthquakeId = earthquakeData.id;
            if(earthquakeId == currEarthquakeId)matchingEarthquakeData = earthquakeData;
        })
        console.log(matchingEarthquakeData);
        // Matching data
        const magnitude = matchingEarthquakeData.properties.mag.toFixed(1);
        const placeName = matchingEarthquakeData.properties.place;
        const timeAgo = dayjs(matchingEarthquakeData.properties.time).fromNow();
        const depth = (matchingEarthquakeData.geometry.coordinates[2]).toFixed(1);
        // Updating header info
        const magnitudeHTML = document.querySelector('.header-info-magnitude');
        const placeNameHTML = document.querySelector('.header-info-name-text');
        const timeAgoHTML = document.querySelector('.js-info-stat-time');
        const depthHTML = document.querySelector('.js-info-stat-depth');
        const feltHTML = document.querySelector('.js-info-stat-felt');
        const moreDetailsLink = document.querySelector('.header-more-details');
        magnitudeHTML.textContent = magnitude;
        placeNameHTML.textContent = placeName;
        timeAgoHTML.textContent = timeAgo;
        depthHTML.textContent = `${depth} km`; 
        feltHTML.textContent = matchingEarthquakeData.properties.felt ?? '-';
        // More detail link
        moreDetailsLink.href = matchingEarthquakeData.properties.url;
        moreDetailsLink.classList.add('header-more-details-active');
        moreDetailsLink.textContent = "More details..."
    })
})
