import React from 'react';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';

const Editor = dynamic(
  () => import('@newsfree365/ui/components/editor/Editor').then((mod) => mod.Editor),
  { ssr: false }
);

export const metadata: Metadata = {
  title: 'Photo & Design Editor | NewsFree365',
  description: 'Professional online photo editing and graphic design studio with layers, filters, and vector tools.',
};

export default function EditorPage() {
  return <Editor />;
}
