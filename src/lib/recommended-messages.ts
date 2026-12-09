import type { PublicChurchSettings, ServiceTimeItem } from "@/lib/church-data";

export interface RecommendedMessage {
  id: string;
  title: string;
  hint: string;
  body: string;
}

export function buildRecommendedMessages({
  firstName,
  settings,
  nextService,
  siteUrl,
}: {
  firstName: string;
  settings: PublicChurchSettings;
  nextService: ServiceTimeItem | null;
  siteUrl: string;
}): RecommendedMessage[] {
  const serviceLine = nextService
    ? `${nextService.name} · ${nextService.day}, ${nextService.time}`
    : "Sunday Celebration Service · Sundays, 9:00 AM";

  return [
    {
      id: "welcome",
      title: "Your welcome note",
      hint: "Keep this as a reminder of today",
      body: `Hi ${firstName},\n\nWelcome to ${settings.ministryName}. We are glad you connected with us today. Our pastoral family has received your details and will reach out with a warm hello.\n\n${serviceLine}\n${settings.addressLine}\n\nWith love,\n${settings.ministryName}`,
    },
    {
      id: "invite",
      title: "Invite a friend",
      hint: "Copy, share, or send on WhatsApp",
      body: `I'm connecting with ${settings.ministryName} and I'd love you to come with me. Scan the GLM Connect QR at the entrance or open ${siteUrl} to register in under a minute.`,
    },
    {
      id: "service",
      title: "Next service reminder",
      hint: "Save this to your notes",
      body: `Next gathering at ${settings.ministryName}:\n${serviceLine}\n${settings.addressLine}\n\n${settings.directionsNote}`,
    },
    {
      id: "pastor",
      title: "Message the welcome team",
      hint: "Paste this into WhatsApp",
      body: `Hello ${settings.ministryName}! My name is ${firstName} and I just registered through GLM Connect. I'd love to stay connected.`,
    },
  ];
}

export function formatMessagesForDownload(
  messages: RecommendedMessage[],
  ministryName: string
): string {
  const header = `${ministryName} — GLM Connect\nRecommended messages\n${"=".repeat(36)}\n`;
  return (
    header +
    messages
      .map((item) => `\n${item.title}\n${"-".repeat(item.title.length)}\n${item.body}\n`)
      .join("")
  );
}
