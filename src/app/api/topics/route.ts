import { createTopic, parseNewTopic } from "@/features/contributions/contribution-service";
import { handleContribution } from "@/features/contributions/handle-contribution";

export async function POST(request: Request) {
  return handleContribution(request, parseNewTopic, (topic, token) => createTopic(topic, token));
}
