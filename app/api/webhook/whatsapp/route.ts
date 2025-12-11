import { NextRequest, NextResponse } from 'next/server';
import { agentFlow } from '@/app/genkit/agent';
import { getTenantByPhoneId, getOrCreateCustomer, getActiveConversation, saveMessage } from '@/lib/memory';

// Verify Token from Environment
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'xoli_verify_token';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    if (mode && token) {
        if (mode === 'subscribe' && token === VERIFY_TOKEN) {
            console.log('WEBHOOK_VERIFIED');
            return new NextResponse(challenge, { status: 200 });
        } else {
            return new NextResponse('Forbidden', { status: 403 });
        }
    }
    return new NextResponse('Bad Request', { status: 400 });
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        console.log('Webhook Received:', JSON.stringify(body, null, 2));

        // Check if it's a WhatsApp status update or message
        const entry = body.entry?.[0];
        const changes = entry?.changes?.[0];
        const value = changes?.value;

        if (!value) return new NextResponse('OK', { status: 200 });

        // We only care about messages
        if (!value.messages || value.messages.length === 0) {
            return new NextResponse('OK', { status: 200 });
        }

        const message = value.messages[0];
        const businessId = value.metadata?.phone_number_id;
        const senderId = message.from; // User's phone number
        const messageType = message.type;

        if (!businessId || !senderId) {
            console.error('Missing businessId or senderId');
            return new NextResponse('OK', { status: 200 });
        }

        // 1. Get Tenant
        const tenant = await getTenantByPhoneId(businessId);
        if (!tenant) {
            console.error(`Tenant not found for businessId: ${businessId}`);
            return new NextResponse('OK', { status: 200 });
        }

        // 2. Get/Create Customer
        const customerName = value.contacts?.[0]?.profile?.name;
        const customer = await getOrCreateCustomer(tenant.id, senderId, customerName);

        // 3. Get Conversation & History
        const conversation = await getActiveConversation(tenant.id, customer.id);

        // Prepare history for agent (reverse chronological from DB, need chronological for LLM)
        // DB returns desc (newest first), so we reverse it.
        const history = conversation.messages.slice().reverse().map((m: { role: string; content: string }) => ({
            role: m.role as 'user' | 'assistant' | 'system',
            content: m.content,
        }));

        // 4. Handle Message Type
        let userText = '';
        if (messageType === 'text') {
            userText = message.text.body;
        } else {
            // Handle other types or ignore
            console.log(`Unsupported message type: ${messageType}`);
            // Optionally send a "not supported" message
            return new NextResponse('OK', { status: 200 });
        }

        // Save User Message
        await saveMessage(conversation.id, 'user', userText, 'text', { whatsapp_id: message.id });

        // 5. Run Agent
        const output = await agentFlow({
            text: userText,
            userId: senderId,
            businessId: businessId,
            history: history,
            summary: conversation.summary || undefined,
            tenantInfo: {
                name: tenant.name,
                address: tenant.address,
                contactName: tenant.contactName,
                contactPhone: tenant.contactPhone,
            },
        });

        // 6. Send Response via Python Backend
        // We assume the Python backend is running on localhost:8000 or defined in env
        const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL || 'http://localhost:8000';

        // Send Text
        if (output.message_text) {
            await sendToPythonBackend(PYTHON_BACKEND_URL, {
                phone_number_id: businessId,
                to: senderId,
                text: output.message_text,
            });
            // Save Assistant Message
            await saveMessage(conversation.id, 'assistant', output.message_text, 'text');
        }

        // Send Components
        if (output.components) {
            for (const comp of output.components) {
                // Map component to Python backend format
                // The Python endpoint accepts 'buttons' etc.
                // We might need to adjust the payload structure.

                if (comp.type === 'buttons') {
                    await sendToPythonBackend(PYTHON_BACKEND_URL, {
                        phone_number_id: businessId,
                        to: senderId,
                        text: comp.payload.text || output.message_text || 'Choose an option',
                        buttons: comp.payload.buttons,
                        header: comp.payload.header,
                        footer: comp.payload.footer,
                    });
                } else if (comp.type === 'contact') {
                    // Python backend might have a specific way to send contact, 
                    // or we send a special payload. The SendMessageRequest has 'buttons', but not 'contact'.
                    // Wait, I defined SendMessageRequest in Python. It only has text/buttons.
                    // I should update the Python endpoint to support contact/location/flow if needed.
                    // Or I can just log it for now.
                    console.log('Sending contact component not fully implemented in Python bridge');
                }
                // ... handle other types
            }
        }

        return new NextResponse('OK', { status: 200 });

    } catch (error) {
        console.error('Webhook Error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

async function sendToPythonBackend(baseUrl: string, payload: Record<string, unknown>) {
    try {
        const res = await fetch(`${baseUrl}/api/whatsapp/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            const err = await res.text();
            console.error('Failed to send to Python backend:', err);
        }
    } catch (e) {
        console.error('Error calling Python backend:', e);
    }
}
