import React from 'react';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';

const Editor = dynamic(
  () => import('@newsfree365/ui/components/editor/Editor').then((mod) => mod.Editor),
  { ssr: false }
);

interface EditorProjectPageProps {
  params: {
    projectId: string;
  };
}

export const metadata: Metadata = {
  title: 'Edit Project | Photo Editor',
  description: 'Edit your saved project in the studio photo editor.',
};

export default function EditorProjectPage({ params }: EditorProjectPageProps) {
  return (
    <div className="dark min-h-screen bg-background text-foreground">
      <Editor initialProjectId={params.projectId} />
    </div>
  );
}
