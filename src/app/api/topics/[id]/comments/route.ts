import { createComment, parseNewComment } from "@/features/contributions/contribution-service";
import { handleContribution } from "@/features/contributions/handle-contribution";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const topicId = Number((await params).id);
  if (!Number.isSafeInteger(topicId) || topicId < 1) {
    return Response.json({ message: "Cette discussion est introuvable." }, { status: 404 });
  }
  return handleContribution(request, parseNewComment, (comment, token) => createComment(topicId, comment, token));
}
