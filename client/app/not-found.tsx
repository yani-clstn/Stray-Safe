import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-5xl flex-col items-center justify-center px-4 py-16 text-center">
      <Image src="/images/cat-surprised.webp" alt="" width={180} height={180} className="h-36 w-36 object-contain" />
      <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#c06204]">404 · page not found</p>
      <h1 className="mt-2 text-4xl font-black tracking-tight text-[#331b14] dark:text-white">That path wandered off.</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-stone-600 dark:text-stone-400">
        We could not find the page you were looking for. Head back to the Stray Safe home page.
      </p>
      <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#c8690a] px-5 py-3 text-sm font-bold text-white hover:bg-[#a95408]">
        <ArrowLeft className="h-4 w-4" /> Back home
      </Link>
    </main>
  );
}
