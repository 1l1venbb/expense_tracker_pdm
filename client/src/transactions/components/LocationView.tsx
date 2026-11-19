import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../../shared/leafletIcons';

interface LocationViewProps {
    latitude: number;
    longitude: number;
}

// A small read-only map pinning where the resource is located.
const LocationView: React.FC<LocationViewProps> = ({ latitude, longitude }) => {
    const mapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mapRef.current) return;

        const map = L.map(mapRef.current).setView([latitude, longitude], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);
        L.marker([latitude, longitude]).addTo(map);

        const resizeTimeout = setTimeout(() => map.invalidateSize(), 300);

        return () => {
            clearTimeout(resizeTimeout);
            map.remove();
        };
    }, [latitude, longitude]);

    return <div ref={mapRef} style={{ height: 200 }} />;
};

export default LocationView;
