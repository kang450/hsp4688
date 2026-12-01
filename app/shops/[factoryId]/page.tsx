import SiteShell from '../../site-shell';

export default async function ShopPage({ params }: { params: Promise<{ factoryId: string }> }) {
  const { factoryId } = await params;
  return <SiteShell initialView="shop" productId={factoryId} />;
}

