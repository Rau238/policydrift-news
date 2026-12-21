import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateProject, saveProjectPages } from '../../../../lib/projectsStore';
import type { Page } from '../../../../store/useEditorStore';

interface RouteContext {
  params: { id: string };
}

export async function GET(_req: NextRequest, { params }: RouteContext) {
  const { id } = params;
  if (!id || typeof id !== 'string') {
    return NextResponse.json({ error: 'Invalid project id' }, { status: 400 });
  }

  const project = getOrCreateProject(id);
  return NextResponse.json(project, { status: 200 });
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  const { id } = params;
  if (!id || typeof id !== 'string') {
    return NextResponse.json({ error: 'Invalid project id' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const payload = body as { pages?: unknown; name?: string };
  if (!Array.isArray(payload?.pages)) {
    return NextResponse.json(
      { error: 'Request body must include a pages array' },
      { status: 400 }
    );
  }

  const updated = saveProjectPages(id, payload.pages as Page[], payload.name);
  return NextResponse.json(updated, { status: 200 });
}
