
// query.model.ts
export interface Query {
    id: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    createdAt: Date;
    read: boolean;
    status: 'new' | 'replied';
    // Admin response fields
    adminResponse?: string;
    respondedAt?: Date;
    respondedBy?: string;
    emailSent?: boolean;
}