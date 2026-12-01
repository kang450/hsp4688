import SiteShell from '../../site-shell';

export default async function TracePage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <SiteShell initialView="trace" productId={productId} />;
}

