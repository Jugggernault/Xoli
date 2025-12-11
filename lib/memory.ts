import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getTenantByPhoneId(phoneNumberId: string) {
    return prisma.organization.findUnique({
        where: { phoneNumberId },
    });
}

export async function getOrCreateCustomer(organizationId: string, phoneNumber: string, name?: string) {
    let customer = await prisma.customer.findUnique({
        where: {
            organizationId_phoneNumber: {
                organizationId,
                phoneNumber,
            },
        },
    });

    if (!customer) {
        customer = await prisma.customer.create({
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
    // Find the most recent active conversation
    let conversation = await prisma.conversation.findFirst({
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
        conversation = await prisma.conversation.create({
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

export async function saveMessage(conversationId: string, role: string, content: string, messageType: string = 'text', metadata: any = {}) {
    return prisma.message.create({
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
    return prisma.conversation.update({
        where: { id: conversationId },
        data: { summary },
    });
}
