
"use server";

import { db } from "@/lib/firebase";
import { collection, addDoc, Timestamp, onSnapshot, QuerySnapshot, DocumentData } from "firebase/firestore";

export interface NewConsumer {
    username: string;
    meterId: string;
    phoneNumber: string;
    location: string;
    createdAt: Timestamp;
}

export const addConsumerToFirestore = async (consumer: Omit<NewConsumer, 'createdAt'>) => {
    try {
        const docRef = await addDoc(collection(db, "consumers"), {
            ...consumer,
            createdAt: Timestamp.now(),
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Error adding document: ", error);
        return { success: false, error: (error as Error).message };
    }
};
