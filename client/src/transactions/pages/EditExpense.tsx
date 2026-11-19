import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    IonBackButton, IonButtons, IonContent, IonHeader,
    IonPage, IonSpinner, IonTitle, IonToolbar
} from '@ionic/react';

import { useTransactions } from '../TransactionProvider';
import ExpenseForm, { type ExpenseFormValues } from '../components/ExpenseForm';
import { getTransaction } from '../services/transactionAPI';
import type { Transaction } from '../model/Transaction';

const EditExpense: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { updateExpense } = useTransactions();
    const navigate = useNavigate();

    const [transaction, setTransaction] = useState<Transaction | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getTransaction(Number(id))
            .then(setTransaction)
            .finally(() => setLoading(false));
    }, [id]);

    const save = async (values: ExpenseFormValues) => {
        if (!transaction) return;
        await updateExpense(transaction.id, { ...values, type: transaction.type });
        navigate(`/transactions/${transaction.id}`, { replace: true });
    };

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <IonBackButton defaultHref={`/transactions/${id}`} />
                    </IonButtons>
                    <IonTitle>Edit expense</IonTitle>
                </IonToolbar>
            </IonHeader>
            <IonContent className="ion-padding">
                {loading ? (
                    <IonSpinner />
                ) : transaction ? (
                    <ExpenseForm initial={transaction} submitLabel="Save changes" onSave={save} />
                ) : (
                    <p>Transaction not found.</p>
                )}
            </IonContent>
        </IonPage>
    );
};

export default EditExpense;
