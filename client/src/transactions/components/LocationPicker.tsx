import { useEffect, useRef } from 'react';
import { IonButton, IonIcon } from '@ionic/react';
import { locate } from 'ionicons/icons';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Geolocation } from '@capacitor/geolocation';
import '../../shared/leafletIcons';

interface LocationPickerProps {
    latitude: number | null;
    longitude: number | null;
    onChange: (latitude: number, longitude: number) => void;
}

const DEFAULT_CENTER: [number, number] = [44.4268, 26.1025]; // Bucharest

// Lets the user pick a location by clicking the map, or by centering it on
// their current device location.
const LocationPicker: React.FC<LocationPickerProps> = ({ latitude, longitude, onChange }) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);
    const markerInstance = useRef<L.Marker | null>(null);

    useEffect(() => {
        if (!mapRef.current || mapInstance.current) return;

        const center: [number, number] = latitude != null && longitude != null
            ? [latitude, longitude]
            : DEFAULT_CENTER;

        const map = L.map(mapRef.current).setView(center, 13);
        mapInstance.current = map;

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        if (latitude != null && longitude != null) {
            markerInstance.current = L.marker(center).addTo(map);
        }

        map.on('click', (event: L.LeafletMouseEvent) => {
            const { lat, lng } = event.latlng;
            if (markerInstance.current) {
                markerInstance.current.setLatLng([lat, lng]);
            } else {
                markerInstance.current = L.marker([lat, lng]).addTo(map);
            }
            onChange(lat, lng);
        });

        // The map can be mounted before its container has settled to full
        // size (e.g. during an Ionic page transition); re-measure once.
        const resizeTimeout = setTimeout(() => map.invalidateSize(), 300);

        return () => {
            clearTimeout(resizeTimeout);
            map.remove();
            mapInstance.current = null;
            markerInstance.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const useCurrentLocation = async () => {
        const position = await Geolocation.getCurrentPosition();
        const { latitude: lat, longitude: lng } = position.coords;
        onChange(lat, lng);

        const map = mapInstance.current;
        if (!map) return;

        map.setView([lat, lng], 15);
        if (markerInstance.current) {
            markerInstance.current.setLatLng([lat, lng]);
        } else {
            markerInstance.current = L.marker([lat, lng]).addTo(map);
        }
    };

    return (
        <div className="ion-padding-top">
            <IonButton onClick={useCurrentLocation} fill="outline">
                <IonIcon icon={locate} slot="start" />
                Use current location
            </IonButton>
            <p>Or tap the map to set the location.</p>
            <div ref={mapRef} style={{ height: 250 }} />
        </div>
    );
};

export default LocationPicker;
