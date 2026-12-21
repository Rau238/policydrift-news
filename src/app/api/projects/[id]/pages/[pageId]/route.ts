import { NextRequest, NextResponse } from 'next/server';
import { deleteProjectPage } from '../../../../../../lib/projectsStore';

interface RouteContext {
  params: { id: string; pageId: string };
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  const { id, pageId } = params;
  if (!id || !pageId) {
    return NextResponse.json(
      { error: 'Invalid project id or page id' },
      { status: 400 }
    );
  }

  const { project, deleted } = deleteProjectPage(id, pageId);
  if (!deleted) {
    return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, pageId, project }, { status: 200 });
}
