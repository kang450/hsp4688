import SiteShell from '../../site-shell';

export default async function ProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <SiteShell initialView="product" productId={productId} />;
}

