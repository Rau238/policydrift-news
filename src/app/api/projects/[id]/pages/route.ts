import { NextRequest, NextResponse } from 'next/server';
import { addProjectPage } from '../../../../../lib/projectsStore';
import type { Page } from '../../../../../store/useEditorStore';

interface RouteContext {
  params: { id: string };
}

export async function POST(req: NextRequest, { params }: RouteContext) {
  const { id } = params;
  if (!id || typeof id !== 'string') {
    return NextResponse.json({ error: 'Invalid project id' }, { status: 400 });
  }

  let body: Partial<Page> = {};
  try {
    body = (await req.json()) as Partial<Page>;
  } catch {
    // Allow empty body to create a default page
  }

  const page: Page = {
    id:
      typeof body.id === 'string' && body.id.trim()
        ? body.id
        : `page_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    width: typeof body.width === 'number' ? body.width : 800,
    height: typeof body.height === 'number' ? body.height : 1100,
    backgroundColor:
      typeof body.backgroundColor === 'string' ? body.backgroundColor : '#ffffff',
    elements: Array.isArray(body.elements) ? body.elements : [],
  };

  const project = addProjectPage(id, page);
  return NextResponse.json({ page, project }, { status: 201 });
}
