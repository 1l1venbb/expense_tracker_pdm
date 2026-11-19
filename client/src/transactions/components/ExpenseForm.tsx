import { useRef, useState, type FormEvent } from 'react';
import {
    IonButton, IonInput, IonItem,
    IonList, IonTextarea, IonToggle
} from '@ionic/react';

import type { Transaction } from '../model/Transaction';
import PhotoCapture from './PhotoCapture';
import LocationPicker from './LocationPicker';

export interface ExpenseFormValues {
    title: string;
    amount: number;
    category: string;
    date: string;
    description: string;
    isRecurring: boolean;
    photo: string | null;
    latitude: number | null;
    longitude: number | null;
}

interface ExpenseFormProps {
    initial?: Partial<Transaction>;
    submitLabel: string;
    onSave: (values: ExpenseFormValues) => Promise<void>;
}

const today = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// Shared form used by both the "add expense" and "edit expense" pages.
const ExpenseForm: React.FC<ExpenseFormProps> = ({ initial, submitLabel, onSave }) => {
    const [title, setTitle] = useState(initial?.title ?? '');
    const [amount, setAmount] = useState(initial?.amount != null ? String(initial.amount) : '');
    const [category, setCategory] = useState(initial?.category ?? '');
    const [date, setDate] = useState(initial?.date ?? today());
    const [description, setDescription] = useState(initial?.description ?? '');
    const [isRecurring, setIsRecurring] = useState(initial?.isRecurring ?? false);
    const [photo, setPhoto] = useState<string | null>(initial?.photo ?? null);
    const [latitude, setLatitude] = useState<number | null>(initial?.latitude ?? null);
    const [longitude, setLongitude] = useState<number | null>(initial?.longitude ?? null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const submitting = useRef(false);

    const save = async (event: FormEvent) => {
        event.preventDefault();
        if (submitting.current) return;
        const numericAmount = Number(amount);
        if (!title.trim() || !category.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            !Number.isFinite(numericAmount) || numericAmount <= 0) {
            setError('Enter a title, category, date, and an amount greater than zero.');
            return;
        }

        submitting.current = true;
        setSaving(true);
        setError(null);
        try {
            await onSave({
                title: title.trim(), amount: numericAmount, category: category.trim(),
                date, description: description.trim(), isRecurring,
                photo, latitude, longitude
            });
        } catch {
            setError('Could not save the expense. Please try again.');
        } finally {
            submitting.current = false;
            setSaving(false);
        }
    };

    return (
        <form onSubmit={save} aria-label="Expense form">
            <IonList>
                <IonItem>
                    <IonInput label="Title" labelPlacement="stacked" value={title} required
                        disabled={saving} onIonInput={event => setTitle(event.detail.value ?? '')} />
                </IonItem>
                <IonItem>
                    <IonInput label="Amount (RON)" labelPlacement="stacked" type="number"
                        inputmode="decimal" min="0.01" step="0.01" value={amount} required
                        disabled={saving} onIonInput={event => setAmount(event.detail.value ?? '')} />
                </IonItem>
                <IonItem>
                    <IonInput label="Category" labelPlacement="stacked" value={category} required
                        disabled={saving} onIonInput={event => setCategory(event.detail.value ?? '')} />
                </IonItem>
                <IonItem>
                    <IonInput label="Date" labelPlacement="stacked" type="date" value={date} required
                        disabled={saving} onIonInput={event => setDate(event.detail.value ?? '')} />
                </IonItem>
                <IonItem>
                    <IonTextarea label="Description (optional)" labelPlacement="stacked" value={description}
                        disabled={saving} onIonInput={event => setDescription(event.detail.value ?? '')} />
                </IonItem>
                <IonItem>
                    <IonToggle checked={isRecurring} disabled={saving}
                        onIonChange={event => setIsRecurring(event.detail.checked)}>
                        Recurring expense
                    </IonToggle>
                </IonItem>
            </IonList>

            <PhotoCapture photo={photo} onChange={setPhoto} />
            <LocationPicker latitude={latitude} longitude={longitude}
                onChange={(lat, lng) => { setLatitude(lat); setLongitude(lng); }} />

            {error && <p role="alert">{error}</p>}
            <IonButton type="submit" expand="block" disabled={saving} className="ion-margin-top">
                {saving ? 'Saving…' : submitLabel}
            </IonButton>
        </form>
    );
};

export default ExpenseForm;
