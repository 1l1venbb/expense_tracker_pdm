import { useState } from 'react';
import { IonButton, IonIcon, IonImg } from '@ionic/react';
import { camera, trash } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';

interface PhotoCaptureProps {
    photo: string | null;
    onChange: (photo: string | null) => void;
}

const PhotoCapture: React.FC<PhotoCaptureProps> = ({ photo, onChange }) => {
    const [busy, setBusy] = useState(false);

    const takePhoto = async () => {
        setBusy(true);
        try {
            const taken = await Camera.getPhoto({
                resultType: CameraResultType.Base64,
                source: CameraSource.Prompt,
                quality: 60
            });

            // Save a copy on the device, as required by the assignment.
            await Filesystem.writeFile({
                path: `expense-${Date.now()}.${taken.format}`,
                data: taken.base64String ?? '',
                directory: Directory.Data
            });

            onChange(`data:image/${taken.format};base64,${taken.base64String}`);
        } catch {
            // User cancelled the camera/file prompt - nothing to do.
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="ion-padding-top">
            {photo && <IonImg src={photo} style={{ maxHeight: 200 }} />}
            <IonButton onClick={takePhoto} disabled={busy} fill="outline">
                <IonIcon icon={camera} slot="start" />
                {photo ? 'Retake photo' : 'Take photo'}
            </IonButton>
            {photo && (
                <IonButton onClick={() => onChange(null)} fill="clear" color="danger" disabled={busy}>
                    <IonIcon icon={trash} slot="start" />
                    Remove
                </IonButton>
            )}
        </div>
    );
};

export default PhotoCapture;
