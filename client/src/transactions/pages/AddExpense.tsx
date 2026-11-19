import { useNavigate } from 'react-router-dom';
import {
    IonButton, IonButtons, IonContent, IonHeader,
    IonPage, IonTitle, IonToolbar
} from '@ionic/react';

import { useTransactions } from '../TransactionProvider';
import ExpenseForm, { type ExpenseFormValues } from '../components/ExpenseForm';

const AddExpense: React.FC = () => {
    const { addExpense } = useTransactions();
    const navigate = useNavigate();

    const save = async (values: ExpenseFormValues) => {
        const { synced } = await addExpense(values);
        navigate('/transactions', { replace: true, state: { offlineSaved: !synced } });
    };

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <IonButton onClick={() => navigate('/transactions', { replace: true })}>
                            Cancel
                        </IonButton>
                    </IonButtons>
                    <IonTitle>Add expense</IonTitle>
                </IonToolbar>
            </IonHeader>
            <IonContent className="ion-padding">
                <ExpenseForm submitLabel="Save expense" onSave={save} />
            </IonContent>
        </IonPage>
    );
};

export default AddExpense;
