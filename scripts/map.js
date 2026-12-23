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