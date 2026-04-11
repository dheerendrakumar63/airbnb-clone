
    mapboxgl.accessToken = mapToken;

    const map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/standard', // Use the standard style for the map
        // projection: 'globe', // display the map as a globe
        center: listing.geometry.coordinates ,// center the map on this longitude and latitude
        zoom: 9 ,// initial zoom level, 0 is the world view, higher values zoom in
       
    });

// Map Marker and Popup
     const marker = new mapboxgl.Marker({ color : "red"})
        .setLngLat(listing.geometry.coordinates) // Listing.geometry.coordinates
        .setPopup(new mapboxgl.Popup({offset: 25}).setHTML(
         `<h1>${listing.title}</h1><p>Exact Location will be provided after booking</p>`
        )
    )
        .addTo(map);


