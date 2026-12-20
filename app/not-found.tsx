import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-28 text-center">
      <h1 className="text-5xl md:text-7xl">This page isn’t here</h1>
      <p className="my-6 text-lg text-muted">The product may have sold out, or the link has changed.</p>
      <Link href="/shop" className="inline-flex min-h-12 items-center rounded-full bg-pink px-7 font-semibold text-burgundy">Shop all</Link>
    </div>
  );
}
