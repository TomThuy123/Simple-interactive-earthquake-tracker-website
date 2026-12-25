// Module
import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';
import relativeTime from 'https://unpkg.com/dayjs@1.11.10/esm/plugin/relativeTime/index.js';
dayjs.extend(relativeTime);
import { loadEarthquakes } from "../data/earthquake.js";
import { renderEarthquakePoints, glowCircle } from "./map.js" 

// HTML elements
const magnitudeHTML = document.querySelector('.header-info-magnitude');
const placeNameHTML = document.querySelector('.header-info-name-text');
const timeAgoHTML = document.querySelector('.js-info-stat-time');
const depthHTML = document.querySelector('.js-info-stat-depth');
const feltHTML = document.querySelector('.js-info-stat-felt');
const moreDetailsLink = document.querySelector('.header-more-details');
const listContainer = document.querySelector('.earthquake-list-container');
const timeControlButton = document.querySelector('.js-select-time');
const sortControlButton = document.querySelector('.js-select-sort');
const listTitle = document.querySelector('.earthquake-list-date-title');
const listQuantity = document.querySelector('.earthquake-list-quantity');

// Rendering earthquake list
async function renderEarthquakeList(){
    const timeOption = timeControlButton.value;
    const sortOption = sortControlButton.value;
    listContainer.innerHTML = '<div class="list-message">Loading earthquakes...</div>';
    
    let earthquakeCollection;
    try {
        earthquakeCollection = await loadEarthquakes(timeOption);
    } catch (error) {
        listContainer.innerHTML = '<div class="list-message">Couldn\'t load earthquakes. Please try again.</div>';
        return;
    }

    if(timeOption !== timeControlButton.value || sortOption !== sortControlButton.value) return;
    let newListContainerHTML = '';
    const orderCard = [];
    // Generate cards
    earthquakeCollection.features.forEach((earthquakeData, index) => {
        const magnitude = earthquakeData.properties.mag.toFixed(1);
        const placeName = earthquakeData.properties.place ?? 'Unknown location';
        const timeAgoNum = earthquakeData.properties.time;
        const timeAgo = dayjs(earthquakeData.properties.time).fromNow();
        const depth = (earthquakeData.geometry.coordinates[2]).toFixed(1);
        const earthquakeId = earthquakeData.id;
        const html = `
            <div class = "earthquake-card | js-earthquake-card" data-earthquake-id = "${earthquakeId}"> 
                <div class = "earthquake-card-left-section"> 
                    <div class = "earthquake-card-magnitude" data-mag = ${magnitude}> 
                        ${magnitude}
                    </div>
                </div>
                <div class = "earthquake-card-middle-section"> 
                    <div class="earthquake-card-name">${placeName}</div>
                    <div class="earthquake-card-date">${timeAgo} · ${depth} km</div>
                </div>
            </div>
        `
        orderCard.push([timeAgoNum, magnitude, html]);
    })
    if(sortOption === 'newest'){
        orderCard.sort((a,b) => b[0]-a[0]);
    }
    else if(sortOption === 'oldest'){
        orderCard.sort((a,b) => a[0]-b[0]);
    }
    else if(sortOption === 'strongest'){
        orderCard.sort((a,b) => b[1]-a[1]);
    }
    else if(sortOption === 'weakest'){
        orderCard.sort((a,b) => a[1]-b[1]);
    }

    // Changing title
    const magWord = (timeOption === 'month') ? '4.0' : '2.5';
    const timeWord = timeOption.charAt(0).toUpperCase() + timeOption.slice(1);
    listTitle.textContent = `USGS Magnitude ${magWord}+ Earthquakes, Past ${timeWord}`;
    listQuantity.textContent = `Showing ${orderCard.length} earthquakes`;
    
    // Adding cards
    orderCard.forEach((info) => newListContainerHTML += info[2])
    listContainer.innerHTML = newListContainerHTML;

    // Colorising magnitude
    document.querySelectorAll('.earthquake-card-magnitude').forEach((element) => {
        const magnitude = element.dataset.mag;
        if(magnitude < 4.5){
            element.style.color = 'rgb(74, 201, 126)';
        }
        else if(magnitude >= 4.5 && magnitude < 5){
            element.style.color = 'rgb(242, 201, 76)';
        }
        else if(magnitude >=5 && magnitude < 6){
            element.style.color = 'rgb(242, 139, 60)';
        }
        else{
            element.style.color = 'rgb(235, 77, 75)';
        }
    })

    // Rendering map points
    renderEarthquakePoints(earthquakeCollection, timeOption);
    assignCardFunctionality(earthquakeCollection)
}

// Assigning earthquake card functionality
function assignCardFunctionality(earthquakeCollection){
    document.querySelectorAll('.js-earthquake-card').forEach((earthquakeCard, index) => {
        const earthquakeId = earthquakeCard.dataset.earthquakeId;
        earthquakeCard.addEventListener('click', (event) => {
            renderHeaderInfo(earthquakeCollection.features, earthquakeId)
            glowCircle(earthquakeId);
        })
    })
}

renderEarthquakeList();

// Header functions

export function renderHeaderInfo(earthquakes, earthquakeId){
    // Finding matching earthquakeData
    let matchingEarthquakeData = undefined;
    earthquakes.forEach((earthquakeData) => {
        const currEarthquakeId = earthquakeData.id;
        if(earthquakeId == currEarthquakeId)matchingEarthquakeData = earthquakeData;
    })
    // Matching data
    const magnitude = matchingEarthquakeData.properties.mag.toFixed(1);
    const placeName = matchingEarthquakeData.properties.place ?? 'Unknown location';
    const timeAgo = dayjs(matchingEarthquakeData.properties.time).fromNow();
    const depth = (matchingEarthquakeData.geometry.coordinates[2]).toFixed(1);
    // Updating header info
    if(magnitude < 4.5){
        magnitudeHTML.style.color = 'rgb(74, 201, 126)';
    }
    else if(magnitude >= 4.5 && magnitude < 5){
        magnitudeHTML.style.color = 'rgb(242, 201, 76)';
    }
    else if(magnitude >=5 && magnitude < 6){
        magnitudeHTML.style.color = 'rgb(242, 139, 60)';
    }
    else{
        magnitudeHTML.style.color = 'rgb(235, 77, 75)';
    }
    magnitudeHTML.classList.add('header-info-magnitude-selected');
    magnitudeHTML.textContent = magnitude;
    placeNameHTML.textContent = placeName;
    timeAgoHTML.textContent = timeAgo;
    depthHTML.textContent = `${depth} km`; 
    feltHTML.textContent = matchingEarthquakeData.properties.felt ?? '-';
    // More detail link
    moreDetailsLink.href = matchingEarthquakeData.properties.url;
    moreDetailsLink.classList.add('header-more-details-active');
    moreDetailsLink.textContent = "More details..."

    document.querySelectorAll('.js-earthquake-card').forEach((card) => {
        card.classList.toggle('earthquake-card-selected', card.dataset.earthquakeId === earthquakeId);
    })
    document.querySelector('.earthquake-card-selected')?.scrollIntoView({behavior: 'smooth', block: 'center'});
}

function resetHeader(){
    renderEarthquakeList();
    magnitudeHTML.classList.remove('header-info-magnitude-selected');
    magnitudeHTML.style.color = 'rgb(255, 255, 255)';
    magnitudeHTML.textContent = '-';
    placeNameHTML.textContent = 'Please select an earthquake';
    timeAgoHTML.textContent = '-';
    depthHTML.textContent = '-'; 
    feltHTML.textContent = '-';
    moreDetailsLink.href = "";
    moreDetailsLink.classList.remove('header-more-details-active');
    moreDetailsLink.textContent = ""
}

// Control buttons
timeControlButton.addEventListener('change', (event) => {
    resetHeader();
})

sortControlButton.addEventListener('change', (event) => {
    resetHeader();
})

