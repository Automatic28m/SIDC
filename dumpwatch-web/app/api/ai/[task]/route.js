import { runMock } from '@/lib/ai/mock';

// Single place where a real AI provider would be called. For now it always uses the mock.
export async function POST(request, { params }) {
  const { task } = await params;
  try {
    return Response.json(runMock(task, await request.json()));
  } catch (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }
}
