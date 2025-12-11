// Dynamic import to avoid build-time issues
let prisma: object | null = null;

const getPrisma = () => {
    if (!prisma) {
        throw new Error('Prisma client not initialized');
    }
    return prisma;
};

export const initializePrisma = async () => {
    if (!prisma) {
        try {
            const { PrismaClient } = await import('@prisma/client');
            prisma = new PrismaClient();
        } catch (error) {
            console.warn('Could not initialize Prisma client:', error);
            throw error;
        }
    }
    return prisma;
};

export async function getTenantByPhoneId(phoneNumberId: string) {
    return getPrisma().organization.findUnique({
        where: { phoneNumberId },
    });
}

export async function getOrCreateCustomer(organizationId: string, phoneNumber: string, name?: string) {
    const prismaClient = getPrisma();
    let customer = await prismaClient.customer.findUnique({
        where: {
            organizationId_phoneNumber: {
                organizationId,
                phoneNumber,
            },
        },
    });

    if (!customer) {
        customer = await prismaClient.customer.create({
            data: {
                organizationId,
                phoneNumber,
                name,
            },
        });
    }
    return customer;
}

export async function getActiveConversation(organizationId: string, customerId: string) {
    const prismaClient = getPrisma();
    // Find the most recent active conversation
    let conversation = await prismaClient.conversation.findFirst({
        where: {
            organizationId,
            customerId,
            status: 'active',
        },
        orderBy: { updatedAt: 'desc' },
        include: {
            messages: {
                orderBy: { createdAt: 'desc' },
                take: 10, // Get last 10 messages
            },
        },
    });

    if (!conversation) {
        conversation = await prismaClient.conversation.create({
            data: {
                organizationId,
                customerId,
                status: 'active',
            },
            include: { messages: true },
        });
    }

    return conversation;
}

export async function saveMessage(conversationId: string, role: string, content: string, messageType: string = 'text', metadata: Record<string, unknown> = {}) {
    return getPrisma().message.create({
        data: {
            conversationId,
            role,
            content,
            messageType,
            metadata,
        },
    });
}

export async function updateSummary(conversationId: string, summary: string) {
    return getPrisma().conversation.update({
        where: { id: conversationId },
        data: { summary },
    });
}
