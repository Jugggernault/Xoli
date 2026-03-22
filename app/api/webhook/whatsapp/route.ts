/**
 * DEPRECATED — This route has been removed.
 *
 * The WhatsApp webhook is now handled by the Python WABA microservice.
 * Configure Meta to send webhooks to: https://<python-service>/webhook/whatsapp
 *
 * TODO: Delete this file and the app/api/webhook/ directory.
 */

export async function GET(): Promise<Response> {
  return new Response("Gone — webhook moved to WABA microservice", {
    status: 410,
  });
}

export async function POST(): Promise<Response> {
  return new Response("Gone — webhook moved to WABA microservice", {
    status: 410,
  });
}


